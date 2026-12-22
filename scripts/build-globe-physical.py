# /// script
# requires-python = ">=3.11"
# dependencies = ["numpy>=1.25,<3", "pillow>=10,<14"]
# ///
"""Build the atlas's elevation and bathymetry textures from NOAA ETOPO 2022."""

import argparse
from pathlib import Path
from struct import unpack_from
from urllib.request import urlopen

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"
# These pixel edges match the Natural Earth shoreline and REGIONAL_BOUNDS in globe.mjs.
WEST, SOUTH, EAST, NORTH = 16, 25, 62, 50
PIXELS_PER_DEGREE = 120
STEP = 1 / PIXELS_PER_DEGREE
HALF_STEP = STEP / 2
WIDTH = (EAST - WEST) * PIXELS_PER_DEGREE
HEIGHT = (NORTH - SOUTH) * PIXELS_PER_DEGREE
ETOPO = "https://oceanwatch.pifsc.noaa.gov/erddap/griddap/ETOPO_2022_v1_30s.dods"
REGION_QUERY = (
    f"?z[({SOUTH + HALF_STEP:.10f}):1:({NORTH - HALF_STEP:.10f})]"
    f"[({WEST + HALF_STEP:.10f}):1:({EAST - HALF_STEP:.10f})]"
)

WORLD_STRIDE = 12
WORLD_START = 6
WORLD_STEP = WORLD_STRIDE * STEP
WORLD_QUERY = f"?z[{WORLD_START}:{WORLD_STRIDE}:21599][{WORLD_START}:{WORLD_STRIDE}:43199]"

ELEVATIONS = [0, 80, 250, 650, 1250, 2000, 3200, 4900]
LAND_COLORS = [
    (150, 159, 122), (159, 165, 124), (174, 165, 119), (183, 156, 112),
    (170, 142, 105), (165, 139, 115), (178, 161, 140), (218, 208, 190),
]
DEPTHS = [0, 35, 180, 550, 1400, 2800, 5000]
WATER_COLORS = [
    (53, 104, 115), (46, 94, 109), (35, 77, 97), (26, 61, 83),
    (21, 49, 71), (17, 40, 61), (14, 34, 52),
]


def read_opendap_grid(document, expected_lat, expected_lon):
    """Read the DAP2 XDR data array followed by its two coordinate axes."""
    _, separator, data = document.partition(b"\nData:\n")
    if not separator:
        raise ValueError("ETOPO response has no DAP2 data section")

    def read_array(offset, count, dtype):
        if unpack_from(">II", data, offset) != (count, count):
            raise ValueError("Unexpected ETOPO grid dimensions")
        values = np.frombuffer(data, dtype=dtype, offset=offset + 8, count=count)
        return values, offset + 8 + values.nbytes

    height, width = len(expected_lat), len(expected_lon)
    meters, end = read_array(0, width * height, ">f4")
    latitude, end = read_array(end, height, ">f8")
    longitude, end = read_array(end, width, ">f8")
    if not (np.allclose(latitude, expected_lat, rtol=0, atol=1e-8)
            and np.allclose(longitude, expected_lon, rtol=0, atol=1e-8)):
        raise ValueError("ETOPO pixel centers do not match the atlas shoreline")
    if end != len(data) or not np.isfinite(meters).all():
        raise ValueError("Unexpected ETOPO grid payload")

    return meters.reshape(height, width)[::-1].astype(np.float32)


def hillshade(elevation, latitude):
    """Combine three sun azimuths so both cross-valley slopes remain legible."""
    cell_y = 111_195 * STEP
    cell_x = (np.cos(np.deg2rad(latitude)) * cell_y).astype(np.float32)
    dz_dy = np.gradient(elevation, axis=0) / -cell_y
    dz_dx = np.gradient(elevation, axis=1) / cell_x[:, None]
    normal_length = np.sqrt(1 + dz_dx ** 2 + dz_dy ** 2)
    sun_height = np.deg2rad(42)
    zenith = np.sin(sun_height)
    horizontal = np.cos(sun_height)
    light = np.zeros_like(elevation)
    for azimuth, weight in ((315, .58), (255, .28), (40, .14)):
        angle = np.deg2rad(azimuth)
        lit = (zenith - horizontal * (dz_dx * np.sin(angle) + dz_dy * np.cos(angle))) / normal_length
        light += weight * np.maximum(0, lit)
    return np.clip(1 + .82 * (light - zenith), .64, 1.22)


def make_texture(elevation, lit, shoreline):
    alpha = np.asarray(shoreline.getchannel("A") if shoreline.mode == "RGBA" else shoreline.convert("L"))
    if alpha.shape != elevation.shape:
        raise ValueError("The Natural Earth shoreline needs the same grid as ETOPO")

    depth = -elevation
    terrain = np.empty((*alpha.shape, 4), dtype=np.uint8)
    coverage = alpha.astype(np.float32) / 255
    for channel in range(3):
        land = np.interp(elevation, ELEVATIONS, [color[channel] for color in LAND_COLORS])
        water = np.interp(depth, DEPTHS, [color[channel] for color in WATER_COLORS])
        terrain[..., channel] = np.clip(np.rint(water + (land * lit - water) * coverage), 0, 255)

    # Reserve 128–255 for shoreline coverage. Keeping water channels opaque
    # enough to survive browser premultiplication preserves the depth colors.
    terrain[..., 3] = 128 + (alpha // 2)
    return Image.fromarray(terrain, "RGBA")


def save_compact(texture, size, name):
    compact = texture.resize(size, Image.Resampling.LANCZOS)
    # Keep Lanczos edge ringing inside the packed shoreline range.
    compact.putalpha(compact.getchannel("A").point(lambda value: max(128, value)))
    compact.save(ASSETS / name, quality=82, method=6)


def save_region(document):
    latitude = SOUTH + HALF_STEP + np.arange(HEIGHT) * STEP
    longitude = WEST + HALF_STEP + np.arange(WIDTH) * STEP
    elevation = read_opendap_grid(document, latitude, longitude)
    with Image.open(ASSETS / "globe-shoreline.webp") as shoreline:
        texture = make_texture(elevation, hillshade(elevation, latitude[::-1]), shoreline)
    texture.save(ASSETS / "globe-physical-etopo.webp", quality=84, method=6)
    save_compact(texture, (WIDTH * 2 // 3, HEIGHT * 2 // 3), "globe-physical-etopo-compact.webp")


def resample_world(elevation, latitude, longitude, size):
    # Bicubic interpolation needs neighbours beyond the antimeridian and the
    # polar edges. Only longitude wraps.
    horizontal = np.pad(elevation, ((0, 0), (2, 2)), mode="wrap")
    source = Image.fromarray(np.pad(horizontal, ((2, 2), (0, 0)), mode="edge"))
    left = longitude[0] - 2.5 * WORLD_STEP
    top = latitude[-1] + 2.5 * WORLD_STEP
    width, height = size
    transform = (360 / width / WORLD_STEP, 0, (-180 - left) / WORLD_STEP,
                 0, 180 / height / WORLD_STEP, (top - 90) / WORLD_STEP)
    return np.asarray(source.transform(size, Image.Transform.AFFINE, transform, Image.Resampling.BICUBIC))


def save_world(document):
    latitude = -90 + (np.arange(WORLD_START, 21600, WORLD_STRIDE) + .5) * STEP
    longitude = (np.arange(WORLD_START, 43200, WORLD_STRIDE) + .5) * STEP
    elevation = read_opendap_grid(document, latitude, longitude)
    # ERDDAP indexes from Greenwich. Atlas textures begin at the antimeridian.
    elevation = np.roll(elevation, len(longitude) // 2, axis=1)
    longitude -= 180
    with Image.open(ASSETS / "globe-relief.webp") as shoreline:
        terrain = resample_world(elevation, latitude, longitude, shoreline.size)
        relief = np.asarray(shoreline.getchannel("R"), dtype=np.float32) / 255
        lit = np.clip(1 + 1.35 * (relief - .8), .65, 1.28)
        texture = make_texture(terrain, lit, shoreline)
    texture.save(ASSETS / "globe-physical-world.webp", quality=86, method=6)
    save_compact(texture, (2048, 1024), "globe-physical-world-compact.webp")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--world", action="store_true", help="Build both world textures")
    parser.add_argument("--subset", type=Path, help="Read a cached NOAA DAP2 response")
    args = parser.parse_args()
    if args.subset:
        document = args.subset.read_bytes()
    else:
        query = WORLD_QUERY if args.world else REGION_QUERY
        with urlopen(ETOPO + query, timeout=90) as response:
            document = response.read()
    if args.world:
        save_world(document)
    else:
        save_region(document)
