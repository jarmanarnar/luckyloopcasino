"""Rebuild the committed catalog thumbnails from the reviewed local originals.

Run with Python, Pillow (WebP and AVIF support) and Node on PATH:
    python scripts/optimize-game-thumbnails.py
Ordinary builds just copy the resulting static files.
"""

from concurrent.futures import ThreadPoolExecutor
import json
import os
from pathlib import Path
import subprocess

from PIL import Image


PUBLIC = Path(__file__).resolve().parents[1] / "public"
DESTINATION = PUBLIC / "assets" / "game-thumbnails"
WIDTHS = (160, 320)


def resize(entry):
    game_id, artwork = entry
    with Image.open(PUBLIC / artwork["src"]) as source:
        if source.size != (artwork["width"], artwork["height"]):
            raise ValueError(f"Reviewed dimensions differ for {game_id}")
        for width in WIDTHS:
            pixel_width = min(width, source.width)
            pixel_height = max(1, round(source.height * pixel_width / source.width))
            image = source.resize((pixel_width, pixel_height), Image.Resampling.LANCZOS)
            target = DESTINATION / str(width) / f"{game_id}.webp"
            image.save(target, format="WEBP", quality=78, method=4)


def main():
    manifest = subprocess.check_output([
        "node", "--input-type=module", "-e",
        "import {GAME_ARTWORK} from './game-artwork.js'; console.log(JSON.stringify(GAME_ARTWORK));",
    ], cwd=PUBLIC)
    artwork = json.loads(manifest)
    for width in WIDTHS:
        (DESTINATION / str(width)).mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=min(8, os.cpu_count() or 1)) as workers:
        for _ in workers.map(resize, artwork.items()):
            pass
    print(f"Generated {len(artwork) * len(WIDTHS)} catalog thumbnails.")


if __name__ == "__main__":
    main()
