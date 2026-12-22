import { gradeForMood } from './terrain-grade.mjs';

const RADIANS = Math.PI / 180;
// Modern NOAA ETOPO 2022 elevation and bathymetry, shaded with Natural
// Earth 1:50m relief worldwide and ETOPO slopes regionally. Shorelines
// use Natural Earth 1:50m worldwide and 1:10m in the regional crop.
const smallScreen = globalThis.matchMedia?.('(max-width: 52rem)').matches;
const COMPACT_TEXTURE_URL = new URL('./assets/globe-physical-world-compact.webp', import.meta.url).href;
const TEXTURE_URL = new URL('./assets/globe-physical-world.webp', import.meta.url).href;
const REGIONAL_TEXTURE_URL = new URL(`./assets/globe-physical-etopo${smallScreen ? '-compact' : ''}.webp?v=story-mode`, import.meta.url).href;
// West, south, east, north. This is the crop in scripts/build-globe-physical.py.
const REGIONAL_BOUNDS = [16, 25, 62, 50];
const DETAIL_MIN_RADIUS = 340;
const DETAIL_FULL_RADIUS = 740;
const DETAIL_BLEND_DEGREES = 2.2;
const HALO_RATIO = .1;
const HALO_PIXELS = 44;
const RELIEF_MIDTONE = .56;
const SNOW_LATITUDES = [36.2 * RADIANS, 38 * RADIANS];
const INCIDENT_LIGHT = [-.48, .46, .745];
const SHADE = {
  atmosphere: [39, 86, 103],
  atmosphereLight: [90, 104, 98],
  ocean: [17, 42, 57],
  land: [159, 148, 123],
};

const shaderColor = values => `vec3(${values.map(channel => (channel / 255).toFixed(6)).join(', ')})`;

function projectPoint([longitude, latitude], lon, sinCenter, cosCenter, x, y, radius) {
  const lat = latitude * RADIANS;
  const lonDelta = (longitude - lon) * RADIANS;
  const sinLat = Math.sin(lat);
  const cosLat = Math.cos(lat);
  const meridian = cosLat * Math.cos(lonDelta);
  const depth = sinCenter * sinLat + cosCenter * meridian;

  return {
    x: x + radius * cosLat * Math.sin(lonDelta),
    y: y - radius * (cosCenter * sinLat - sinCenter * meridian),
    visible: depth > 0,
    depth,
  };
}

export function project(point, { lon, lat, x, y, radius }) {
  const center = lat * RADIANS;
  return projectPoint(point, lon, Math.sin(center), Math.cos(center), x, y, radius);
}

export function createProjector({ lon, lat, x, y, radius }) {
  const center = lat * RADIANS;
  const sinCenter = Math.sin(center);
  const cosCenter = Math.cos(center);
  return point => projectPoint(point, lon, sinCenter, cosCenter, x, y, radius);
}

// Keep the real projected stop clear of the reader, even if a pan or zoom
// would put it under the panel or beyond the visible hemisphere.
export function keepPointInFrame(coords, view) {
  const { left, right, top, bottom } = view.labelBounds;
  const insetX = Math.min(40, (right - left) / 4);
  const insetY = Math.min(32, (bottom - top) / 4);
  const fits = point => point.visible && point.x >= left + insetX && point.x <= right - insetX
    && point.y >= top + insetY && point.y <= bottom - insetY;
  if (fits(project(coords, view))) return null;

  const [lon, lat] = coords;
  const dx = ((view.lon - lon + 540) % 360) - 180;
  const dy = view.lat - lat;
  const cameraAt = t => ({ lon: ((lon + dx * t + 540) % 360) - 180, lat: lat + dy * t });
  let inside = 0;
  let outside = 1;
  for (let i = 0; i < 12; i++) {
    const t = (inside + outside) / 2;
    if (fits(project(coords, { ...view, ...cameraAt(t) }))) inside = t;
    else outside = t;
  }
  return cameraAt(inside);
}

const [WEST, SOUTH, EAST, NORTH] = REGIONAL_BOUNDS;
const regionCenter = { lon: (WEST + EAST) / 2, lat: (SOUTH + NORTH) / 2 };
const regionProject = createProjector({ ...regionCenter, x: 0, y: 0, radius: 1 });
const regionAngularRadius = Math.max(...[
  [WEST, SOUTH], [WEST, NORTH], [EAST, SOUTH], [EAST, NORTH],
].map(point => Math.acos(regionProject(point).depth)));

function needsRegionalTexture(camera) {
  // Fetch ahead of the detail transition while zooming. A globe fully inside
  // the viewport and a close view on the other side of Earth use the base map.
  const scale = Math.min(globalThis.devicePixelRatio || 1, 2);
  if (camera.radius * scale < DETAIL_MIN_RADIUS * .72
      || camera.radius <= Math.min(camera.width, camera.height) * .55) return false;
  const maxOffsetX = Math.max(Math.abs(camera.x), Math.abs(camera.width - camera.x));
  const maxOffsetY = Math.max(Math.abs(camera.y), Math.abs(camera.height - camera.y));
  const viewingAngle = Math.asin(Math.min(1, Math.hypot(maxOffsetX, maxOffsetY) / camera.radius));
  const cropCenter = project([regionCenter.lon, regionCenter.lat], camera);
  return cropCenter.depth >= Math.cos(viewingAngle + regionAngularRadius);
}

function basis({ lon, lat }) {
  const longitude = lon * RADIANS;
  const latitude = lat * RADIANS;
  const cosLon = Math.cos(longitude);
  const sinLon = Math.sin(longitude);
  const cosLat = Math.cos(latitude);
  const sinLat = Math.sin(latitude);
  return {
    east: [-sinLon, 0, cosLon],
    north: [-sinLat * cosLon, cosLat, -sinLat * sinLon],
    center: [cosLat * cosLon, sinLat, cosLat * sinLon],
  };
}

const vertexShaderSource = `
attribute vec2 position;
void main() {
  gl_Position = vec4(position, 0.0, 1.0);
}`;

const fragmentShaderSource = `
precision highp float;
uniform sampler2D earth;
uniform sampler2D regionalEarth;
uniform bool regionalLoaded;
uniform bool terrainEnabled;
uniform vec4 regionalBounds;
uniform float height;
uniform vec2 origin;
uniform vec2 radius;
uniform vec3 east;
uniform vec3 north;
uniform vec3 center;
uniform vec3 landGrade;
uniform vec3 seaGrade;
uniform vec3 skyGrade;
uniform float reliefGrade;
uniform float snowGrade;

const float PI = 3.141592653589793;
const vec3 atmosphere = ${shaderColor(SHADE.atmosphere)};
const vec3 atmosphereLight = ${shaderColor(SHADE.atmosphereLight)};
const vec3 incidentLight = vec3(${INCIDENT_LIGHT.join(', ')});

vec3 terrainColor(vec4 sampleColor, float latitude) {
  if (sampleColor.a == 0.0) return ${shaderColor(SHADE.ocean)} * seaGrade;
  float land = smoothstep(0.28, 0.72, (sampleColor.a * 255.0 - 128.0) / 127.0);
  vec3 grade = mix(seaGrade, landGrade, land);
  if (terrainEnabled) {
    vec3 color = sampleColor.rgb / sampleColor.a;
    float tone = dot(color, vec3(0.299, 0.587, 0.114));
    float contrast = 1.0 + (reliefGrade - 1.0) * land;
    vec3 lit = max(color + (tone - ${RELIEF_MIDTONE}) * (contrast - 1.0), 0.0) * grade;
    // Land above roughly 600 m loses its green cast in the ETOPO ramp.
    float high = smoothstep(0.02, 0.21, 1.0 - color.g / max(color.r, 0.01));
    float snow = snowGrade * land * high * smoothstep(${SNOW_LATITUDES[0].toFixed(4)}, ${SNOW_LATITUDES[1].toFixed(4)}, latitude);
    return mix(lit, vec3(0.90, 0.94, 0.99) * clamp(0.42 + tone * 0.92, 0.0, 1.06), snow);
  }
  return grade * mix(${shaderColor(SHADE.ocean)}, ${shaderColor(SHADE.land)}, land);
}

void main() {
  vec2 point = (vec2(gl_FragCoord.x, height - gl_FragCoord.y) - origin) / radius;
  point.y *= -1.0;
  float edge = length(point);
  float softness = 1.3 / min(radius.x, radius.y);
  float skyLight = clamp(dot(point, incidentLight.xy), 0.0, 1.0);
  vec3 sky = (atmosphere + skyLight * atmosphereLight) * skyGrade;

  if (edge > 1.0) {
    float haloWidth = min(${HALO_RATIO}, ${HALO_PIXELS}.0 / min(radius.x, radius.y));
    if (edge > 1.0 + haloWidth) {
      gl_FragColor = vec4(0.0);
    } else {
      float alpha = 0.37 * exp(-4.8 * (edge - 1.0) / haloWidth);
      gl_FragColor = vec4(sky * alpha, alpha);
    }
    return;
  }

  float z = sqrt(max(0.0, 1.0 - dot(point, point)));
  vec3 normal = vec3(point, z);
  vec3 world = east * point.x + north * point.y + center * z;
  float longitude = atan(world.z, world.x);
  float latitude = asin(clamp(world.y, -1.0, 1.0));
  vec2 uv = vec2(0.5 + longitude / (2.0 * PI), 0.5 - latitude / PI);
#ifdef EXPLICIT_GRADIENT
  vec2 dx = dFdx(uv);
  vec2 dy = dFdy(uv);
  // Longitude wraps at the antimeridian. Unwrap local derivatives before
  // choosing a mip level so adjacent fragments don't sample the entire globe.
  dx.x -= floor(dx.x + 0.5);
  dy.x -= floor(dy.x + 0.5);
  vec4 sampleColor = texture2DGradEXT(earth, uv, dx, dy);
#else
  vec4 sampleColor = texture2D(earth, uv);
#endif
  vec3 surface = terrainColor(sampleColor, latitude);
  float detailZoom = smoothstep(${DETAIL_MIN_RADIUS}.0, ${DETAIL_FULL_RADIUS}.0, min(radius.x, radius.y));
  if (regionalLoaded && detailZoom > 0.0) {
    vec2 geographic = vec2(longitude, latitude) * (180.0 / PI);
    vec2 local = geographic - regionalBounds.xy;
    vec2 span = regionalBounds.zw - regionalBounds.xy;
    vec2 toEdge = min(local, span - local);
    float detailBlend = detailZoom * smoothstep(0.0, ${DETAIL_BLEND_DEGREES}, min(toEdge.x, toEdge.y));
    if (detailBlend > 0.0) {
      vec2 texel = local / span;
      vec4 detail = texture2D(regionalEarth, vec2(texel.x, 1.0 - texel.y));
      surface = mix(surface, terrainColor(detail, latitude), detailBlend);
    }
  }
  float illumination = max(0.0, dot(normal, incidentLight));
  surface *= 0.71 + 0.33 * illumination;

  vec3 color = mix(surface, sky, 0.34 * pow(1.0 - z, 3.4));
  float coverage = 1.0 - 0.70 * smoothstep(1.0 - softness, 1.0, edge);
  gl_FragColor = vec4(color * coverage, coverage);
}`;

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
  gl.deleteShader(shader);
  return null;
}

function drawGlobePixels(gl, width, height, x, y, radiusX, radiusY) {
  const halo = 1 + Math.min(HALO_RATIO, HALO_PIXELS / Math.min(radiusX, radiusY));
  const left = Math.max(0, Math.floor(x - radiusX * halo));
  const right = Math.min(width, Math.ceil(x + radiusX * halo));
  const bottom = Math.max(0, Math.floor(height - y - radiusY * halo));
  const top = Math.min(height, Math.ceil(height - y + radiusY * halo));
  if (left === 0 && right === width && bottom === 0 && top === height) {
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return;
  }

  // At globe scale the rest of the viewport is entirely transparent. Skip it
  // rather than running the relief shader and writing all four channels there.
  gl.clear(gl.COLOR_BUFFER_BIT);
  if (right <= left || top <= bottom) return;
  gl.enable(gl.SCISSOR_TEST);
  gl.scissor(left, bottom, right - left, top - bottom);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  gl.disable(gl.SCISSOR_TEST);
}

function globeClip({ width, height, x, y, radius }, scale) {
  const farX = Math.max(Math.abs(x), Math.abs(width - x));
  const farY = Math.max(Math.abs(y), Math.abs(height - y));
  if (radius >= Math.hypot(farX, farY)) return 'none';

  // The page's clip is independent of the canvas alpha channel. It prevents a
  // compositor from exposing the rectangular framebuffer around the globe.
  const extent = radius + Math.min(radius * HALO_RATIO, HALO_PIXELS / scale) + 1 / scale;
  return `circle(${extent.toFixed(2)}px at ${x.toFixed(2)}px ${y.toFixed(2)}px)`;
}

function createWebGLRenderer(canvas) {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    antialias: false,
    depth: false,
    premultipliedAlpha: true,
  });
  const attributes = gl?.getContextAttributes();
  if (!(attributes?.alpha && attributes.premultipliedAlpha)) return null;

  const explicitGradient = gl.getExtension('OES_standard_derivatives') && gl.getExtension('EXT_shader_texture_lod');
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
    || gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic')
    || gl.getExtension('MOZ_EXT_texture_filter_anisotropic');
  const maxAniso = aniso ? Math.min(16, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)) : 0;
  const extensions = explicitGradient ? `#extension GL_OES_standard_derivatives : enable
#extension GL_EXT_shader_texture_lod : enable
#define EXPLICIT_GRADIENT 1
` : '';
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexShaderSource);
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, extensions + fragmentShaderSource);
  if (!vertex || !fragment) {
    if (vertex) gl.deleteShader(vertex);
    if (fragment) gl.deleteShader(fragment);
    return null;
  }
  const program = gl.createProgram();
  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  gl.useProgram(program);
  gl.clearColor(0, 0, 0, 0);

  const uniforms = Object.fromEntries(
    ['height', 'origin', 'radius', 'east', 'north', 'center',
      'regionalLoaded', 'terrainEnabled', 'regionalBounds',
      'landGrade', 'seaGrade', 'skyGrade', 'reliefGrade', 'snowGrade']
      .map(name => [name, gl.getUniformLocation(program, name)]),
  );
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const earth = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, earth);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.uniform1i(gl.getUniformLocation(program, 'earth'), 0);

  const regionalEarth = gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D, regionalEarth);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  gl.uniform1i(gl.getUniformLocation(program, 'regionalEarth'), 1);
  gl.uniform4fv(uniforms.regionalBounds, REGIONAL_BOUNDS);

  gl.activeTexture(gl.TEXTURE0);
  const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  let clip;

  return {
    setImage(image) {
      if (gl.isContextLost()) return;
      const source = fitImage(image, maxTextureSize);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      if (explicitGradient) {
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      }
      if (aniso && maxAniso > 1) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
    },
    setRegionalImage(image) {
      if (gl.isContextLost()) return;
      gl.activeTexture(gl.TEXTURE1);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, fitImage(image, maxTextureSize));
      if (aniso && maxAniso > 1) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(uniforms.regionalLoaded, 1);
    },
    draw(camera) {
      if (gl.isContextLost()) return false;
      const scale = Math.min(globalThis.devicePixelRatio || 1, 2);
      resize(canvas, Math.max(1, Math.round(camera.width * scale)), Math.max(1, Math.round(camera.height * scale)));
      const { drawingBufferWidth: width, drawingBufferHeight: height } = gl;
      if (!width || !height) return false;

      const xScale = width / camera.width;
      const yScale = height / camera.height;
      const x = camera.x * xScale;
      const y = camera.y * yScale;
      const radiusX = camera.radius * xScale;
      const radiusY = camera.radius * yScale;
      const nextClip = globeClip(camera, Math.min(xScale, yScale));
      if (nextClip !== clip) {
        clip = nextClip;
        canvas.style.clipPath = clip;
      }
      const { east, north, center } = basis(camera);
      gl.viewport(0, 0, width, height);
      gl.uniform1f(uniforms.height, height);
      gl.uniform2f(uniforms.origin, x, y);
      gl.uniform2f(uniforms.radius, radiusX, radiusY);
      gl.uniform3fv(uniforms.east, east);
      gl.uniform3fv(uniforms.north, north);
      gl.uniform3fv(uniforms.center, center);
      const grade = camera.grade ?? gradeForMood();
      gl.uniform3fv(uniforms.landGrade, grade.land);
      gl.uniform3fv(uniforms.seaGrade, grade.sea);
      gl.uniform3fv(uniforms.skyGrade, grade.sky);
      gl.uniform1f(uniforms.reliefGrade, grade.relief);
      gl.uniform1f(uniforms.snowGrade, grade.snow);
      gl.uniform1i(uniforms.terrainEnabled, camera.terrain !== false ? 1 : 0);
      drawGlobePixels(gl, width, height, x, y, radiusX, radiusY);
      return true;
    },
  };
}

function resize(canvas, width, height) {
  if (canvas.width === width && canvas.height === height) return;
  canvas.width = width;
  canvas.height = height;
}

function fitImage(image, maxDimension) {
  const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
  if (scale === 1) return image;
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  const context = canvas.getContext('2d');
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function imagePixels(image, maxWidth) {
  const source = fitImage(image, maxWidth);
  const canvas = document.createElement('canvas');
  canvas.width = source.width;
  canvas.height = source.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  context.drawImage(source, 0, 0);
  const { data, width, height } = context.getImageData(0, 0, source.width, source.height);
  // Match GPU premultiplication when filtering the color-mapped shore.
  for (let pixel = 0; pixel < data.length; pixel += 4) {
    const opacity = data[pixel + 3] / 255;
    data[pixel] *= opacity;
    data[pixel + 1] *= opacity;
    data[pixel + 2] *= opacity;
  }
  return { samples: data, width, height };
}

function blendChannel(samples, a, b, c, d, x, y) {
  const top = samples[a] + (samples[b] - samples[a]) * x;
  const bottom = samples[c] + (samples[d] - samples[c]) * x;
  return Math.round(top + (bottom - top) * y);
}

function sampleTexture({ samples, width, height }, u, v, wrapLongitude, terrainEnabled) {
  const x = u * width - 0.5;
  const y = v * height - 0.5;
  const column = Math.floor(x);
  const row = Math.floor(y);
  const left = column < 0 ? (wrapLongitude ? width - 1 : 0) : column;
  const right = column + 1 >= width ? (wrapLongitude ? 0 : width - 1) : column + 1;
  const top = Math.max(0, row) * width;
  const bottom = Math.min(height - 1, row + 1) * width;
  const a = (top + left) * 4;
  const b = (top + right) * 4;
  const c = (bottom + left) * 4;
  const d = (bottom + right) * 4;
  const xMix = x - column;
  const yMix = y - row;
  const alpha = blendChannel(samples, a + 3, b + 3, c + 3, d + 3, xMix, yMix);
  if (!terrainEnabled) return alpha;
  const red = blendChannel(samples, a, b, c, d, xMix, yMix);
  const green = blendChannel(samples, a + 1, b + 1, c + 1, d + 1, xMix, yMix);
  const blue = blendChannel(samples, a + 2, b + 2, c + 2, d + 2, xMix, yMix);
  return (red << 24) | (green << 16) | (blue << 8) | alpha;
}

function smoothstep(progress) {
  const p = Math.min(1, Math.max(0, progress));
  return p * p * (3 - 2 * p);
}

function createSoftwareRenderer(canvas, output) {
  let terrain;
  let regionalTerrain;
  let frame;
  const [lightX, lightY, lightZ] = INCIDENT_LIGHT;
  const [oceanR, oceanG, oceanB] = SHADE.ocean;
  const [landR, landG, landB] = SHADE.land;
  const terrainCoverage = sample => smoothstep((((sample & 255) - 128) / 127 - .28) / .44);

  return {
    setImage(image) {
      terrain = imagePixels(image, 2048);
    },
    setRegionalImage(image) {
      regionalTerrain = imagePixels(image, 1920);
    },
    draw(camera) {
      const scale = Math.min(1, 800 / Math.max(camera.width, camera.height));
      const width = Math.max(1, Math.round(camera.width * scale));
      const height = Math.max(1, Math.round(camera.height * scale));
      resize(canvas, width, height);
      if (!frame || frame.width !== width || frame.height !== height) frame = output.createImageData(width, height);

      const grade = camera.grade ?? gradeForMood();
      const [skyR, skyG, skyB] = SHADE.atmosphere.map((value, i) => value * grade.sky[i]);
      const [litSkyR, litSkyG, litSkyB] = SHADE.atmosphereLight.map((value, i) => value * grade.sky[i]);
      const { east, north, center } = basis(camera);
      const xScale = width / camera.width;
      const yScale = height / camera.height;
      const pixelRadius = Math.min(xScale, yScale) * camera.radius;
      const halo = Math.min(HALO_RATIO, HALO_PIXELS / pixelRadius);
      const haloDistance = (1 + halo) ** 2;
      const limbWidth = 1.3 / pixelRadius;
      const opaqueDisk = Math.max(0, 1 - limbWidth) ** 2;
      const detailZoom = regionalTerrain
        ? smoothstep((pixelRadius - DETAIL_MIN_RADIUS) / (DETAIL_FULL_RADIUS - DETAIL_MIN_RADIUS)) : 0;
      const terrainEnabled = camera.terrain !== false;
      const [west, south, eastEdge, northEdge] = REGIONAL_BOUNDS;
      const pixels = frame.data;
      pixels.fill(0);

      for (let row = 0; row < height; row++) {
        const y = (camera.y - (row + 0.5) / yScale) / camera.radius;
        const ySquared = y * y;
        if (ySquared > haloDistance) continue;
        const span = Math.sqrt(haloDistance - ySquared) * camera.radius;
        const left = Math.max(0, Math.ceil((camera.x - span) * xScale - .5));
        const right = Math.min(width - 1, Math.floor((camera.x + span) * xScale - .5));
        for (let column = left; column <= right; column++) {
          const x = ((column + 0.5) / xScale - camera.x) / camera.radius;
          const distance = x * x + ySquared;
          const i = (row * width + column) * 4;
          const direction = lightX * x + lightY * y;
          const skyLight = Math.max(0, direction);
          const hazeR = skyR + litSkyR * skyLight;
          const hazeG = skyG + litSkyG * skyLight;
          const hazeB = skyB + litSkyB * skyLight;
          if (distance > 1) {
            const intensity = Math.exp(-4.8 * (Math.sqrt(distance) - 1) / halo);
            pixels[i] = hazeR;
            pixels[i + 1] = hazeG;
            pixels[i + 2] = hazeB;
            pixels[i + 3] = 255 * .37 * intensity;
            continue;
          }

          const z = Math.sqrt(1 - distance);
          let base = 0;
          let detailWeight = 0;
          let detail = 0;
          if (terrain || detailZoom > 0) {
            const wx = east[0] * x + north[0] * y + center[0] * z;
            const wy = north[1] * y + center[1] * z;
            const wz = east[2] * x + north[2] * y + center[2] * z;
            const u = 0.5 + Math.atan2(wz, wx) / (2 * Math.PI);
            const v = 0.5 - Math.asin(Math.max(-1, Math.min(1, wy))) / Math.PI;
            if (terrain) base = sampleTexture(terrain, u, v, true, terrainEnabled);
            if (detailZoom > 0) {
              const lon = (u - 0.5) * 360;
              const lat = (0.5 - v) * 180;
              const edge = Math.min(lon - west, eastEdge - lon, lat - south, northEdge - lat);
              detailWeight = detailZoom * smoothstep(edge / DETAIL_BLEND_DEGREES);
              if (detailWeight > 0) {
                const uLocal = (lon - west) / (eastEdge - west);
                const vLocal = (northEdge - lat) / (northEdge - south);
                detail = sampleTexture(regionalTerrain, uLocal, vLocal, false, terrainEnabled);
              }
            }
          }

          let red = oceanR;
          let green = oceanG;
          let blue = oceanB;
          let land = terrain ? terrainCoverage(base) : 0;
          let snow = 0;
          let snowTone = 0;
          if (detailWeight > 0) land += (terrainCoverage(detail) - land) * detailWeight;
          if (terrainEnabled) {
            if (base & 255) {
              const unpremultiply = 255 / (base & 255);
              red = (base >>> 24) * unpremultiply;
              green = ((base >>> 16) & 255) * unpremultiply;
              blue = ((base >>> 8) & 255) * unpremultiply;
            }
            if (detailWeight > 0) {
              const unpremultiply = 255 / (detail & 255);
              red += ((detail >>> 24) * unpremultiply - red) * detailWeight;
              green += (((detail >>> 16) & 255) * unpremultiply - green) * detailWeight;
              blue += (((detail >>> 8) & 255) * unpremultiply - blue) * detailWeight;
            }
            const tone = .299 * red + .587 * green + .114 * blue;
            const contrast = (tone - RELIEF_MIDTONE * 255) * (grade.relief - 1) * land;
            const high = smoothstep((1 - green / Math.max(red, 1) - .02) / .19);
            red += contrast;
            green += contrast;
            blue += contrast;
            snow = grade.snow * land * high;
            snowTone = Math.min(1.06, .42 + tone / 255 * .92);
          } else {
            red += (landR - red) * land;
            green += (landG - green) * land;
            blue += (landB - blue) * land;
          }
          red *= grade.sea[0] + (grade.land[0] - grade.sea[0]) * land;
          green *= grade.sea[1] + (grade.land[1] - grade.sea[1]) * land;
          blue *= grade.sea[2] + (grade.land[2] - grade.sea[2]) * land;
          if (snow > 0) {
            const latitude = Math.asin(Math.max(-1, Math.min(1, north[1] * y + center[1] * z)));
            snow *= smoothstep((latitude - SNOW_LATITUDES[0]) / (SNOW_LATITUDES[1] - SNOW_LATITUDES[0]));
            red += (.90 * 255 * snowTone - red) * snow;
            green += (.94 * 255 * snowTone - green) * snow;
            blue += (.99 * 255 * snowTone - blue) * snow;
          }
          const illumination = Math.max(0, direction + lightZ * z);
          const rim = 0.34 * (1 - z) ** 3.4;
          const surfaceLight = (1 - rim) * (0.71 + 0.33 * illumination);
          pixels[i] = surfaceLight * red + rim * hazeR;
          pixels[i + 1] = surfaceLight * green + rim * hazeG;
          pixels[i + 2] = surfaceLight * blue + rim * hazeB;
          pixels[i + 3] = distance < opaqueDisk
            ? 255 : 255 * (1 - .70 * smoothstep((Math.sqrt(distance) - 1 + limbWidth) / limbWidth));
        }
      }

      output.putImageData(frame, 0, 0);
    },
  };
}

// Bitmaps decode off the main thread, so a texture can arrive during a camera move.
async function loadTexture(url, priority) {
  const response = await fetch(url, { priority });
  if (!response.ok) throw new Error(`${response.status} for ${url}`);
  const blob = await response.blob();
  try {
    return await createImageBitmap(blob, { colorSpaceConversion: 'none', premultiplyAlpha: 'premultiply' });
  } catch {
    const image = new Image();
    image.src = URL.createObjectURL(blob);
    await image.decode();
    URL.revokeObjectURL(image.src);
    return image;
  }
}

export function createGlobe(canvas) {
  let latest;
  let terrain;
  let regionalTerrain;
  let regionalRequested = false;
  let hardware = createWebGLRenderer(canvas);
  let software;
  let fallback;
  const originalVisibility = canvas.style.visibility;

  function softwareRenderer() {
    if (software) return software;
    // A canvas that was bound to WebGL cannot be reused for Canvas 2D.
    // If WebGL was unavailable from the start, reuse the original element.
    let target = canvas;
    let output = canvas.getContext('2d');
    if (!output) {
      fallback = document.createElement('canvas');
      fallback.className = 'globe-fallback';
      fallback.setAttribute('aria-hidden', 'true');
      Object.assign(fallback.style, {
        position: 'absolute', inset: '0', width: '100%', height: '100%', pointerEvents: 'none',
      });
      target = fallback;
      output = fallback.getContext('2d');
      if (!output) return null;
      canvas.after(fallback);
      canvas.style.visibility = 'hidden';
    }
    software = createSoftwareRenderer(target, output);
    if (terrain) software.setImage(terrain);
    if (regionalTerrain) software.setRegionalImage(regionalTerrain);
    return software;
  }

  function requestRegionalTexture() {
    if (regionalRequested) return;
    regionalRequested = true;
    loadTexture(REGIONAL_TEXTURE_URL, 'low').then(image => {
      regionalTerrain = image;
      hardware?.setRegionalImage(image);
      software?.setRegionalImage(image);
      if (latest) draw(latest);
    }).catch(error => console.error('Regional terrain could not load', error));
  }

  function draw(camera) {
    if (!(camera.radius > 0 && camera.width > 0 && camera.height > 0)) return;
    latest = { ...camera };
    if (needsRegionalTexture(camera)) requestRegionalTexture();
    if (!hardware?.draw(camera)) {
      softwareRenderer()?.draw(camera);
      return;
    }
    if (fallback) {
      fallback.remove();
      fallback = undefined;
      software = undefined;
      canvas.style.visibility = originalVisibility;
    }
  }

  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    hardware = null;
    if (latest) draw(latest);
  });

  canvas.addEventListener('webglcontextrestored', () => {
    hardware = createWebGLRenderer(canvas);
    if (!hardware) return;
    if (terrain) hardware.setImage(terrain);
    if (regionalTerrain) hardware.setRegionalImage(regionalTerrain);
    if (latest) draw(latest);
  });

  const ready = new Promise(resolve => {
    const image = new Image();
    image.fetchPriority = 'high';
    image.onload = () => {
      terrain = image;
      hardware?.setImage(image);
      software?.setImage(image);
      if (latest) draw(latest);
      resolve(true);
    };
    image.onerror = () => resolve(false);
    image.src = smallScreen ? COMPACT_TEXTURE_URL : TEXTURE_URL;
  });

  return { draw, project, ready, preloadDetail: requestRegionalTexture };
}
