# /// script
# requires-python = ">=3.11"
# dependencies = ["pillow>=11,<14", "shapely>=2.1,<3"]
# ///
"""Build the public-domain regional shoreline mask with `uv run scripts/build-globe-detail.py`."""

import argparse
import json
from pathlib import Path
from shutil import copyfileobj
from tempfile import TemporaryDirectory
from urllib.request import urlopen

from PIL import Image, ImageDraw
from shapely import make_valid
from shapely.geometry import box, shape


ROOT = Path(__file__).resolve().parents[1]
# These geographic bounds match the regional texture in globe.mjs.
WEST, SOUTH, EAST, NORTH = 16, 25, 62, 50
REGION = box(WEST, SOUTH, EAST, NORTH)
COAST_PIXELS_PER_DEGREE = 120
VECTOR_URL = "https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson"
SOURCES = {
    "ne_10m_land.geojson": f"{VECTOR_URL}/ne_10m_land.geojson",
    "ne_10m_lakes.geojson": f"{VECTOR_URL}/ne_10m_lakes.geojson",
}


def polygon_parts(geometry):
    if geometry.is_empty:
        return
    if geometry.geom_type == "Polygon":
        yield geometry
    elif hasattr(geometry, "geoms"):
        for part in geometry.geoms:
            yield from polygon_parts(part)


def regional_polygons(path, *, lakes=False):
    features = json.loads(path.read_text(encoding="utf-8"))["features"]
    for feature in features:
        if lakes and feature["properties"]["featurecla"] == "Reservoir":
            continue
        geometry = shape(feature["geometry"])
        if geometry.intersects(REGION):
            yield from polygon_parts(make_valid(geometry).intersection(REGION))


def land_mask(source, size):
    # Render the shore oversampled for clean partial coverage of small islands
    # and narrow straits before filtering down to the shipped texture size.
    supersample = COAST_PIXELS_PER_DEGREE * 2
    mask = Image.new("L", (size[0] * 2, size[1] * 2))
    draw = ImageDraw.Draw(mask)

    def pixels(ring):
        return [((x - WEST) * supersample - .5, (NORTH - y) * supersample - .5) for x, y in ring.coords]

    for layer, fill in (("land", 255), ("lakes", 0)):
        polygons = regional_polygons(source / f"ne_10m_{layer}.geojson", lakes=layer == "lakes")
        for polygon in sorted(polygons, key=lambda item: item.area, reverse=True):
            draw.polygon(pixels(polygon.exterior), fill=fill)
            for hole in polygon.interiors:
                draw.polygon(pixels(hole), fill=255 - fill)

    return mask.resize(size, Image.Resampling.LANCZOS)


def download_sources(destination):
    for filename, url in SOURCES.items():
        with urlopen(url, timeout=90) as response, (destination / filename).open("wb") as file:
            copyfileobj(response, file)


def build(source):
    size = ((EAST - WEST) * COAST_PIXELS_PER_DEGREE, (NORTH - SOUTH) * COAST_PIXELS_PER_DEGREE)
    land_mask(source, size).save(ROOT / "assets/globe-shoreline.webp", lossless=True, method=6)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--sources", type=Path, help="Read previously downloaded source files from this directory")
    args = parser.parse_args()
    with TemporaryDirectory() as folder:
        temporary = Path(folder)
        source = args.sources or temporary
        if not args.sources:
            download_sources(source)
        build(source)
