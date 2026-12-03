"""Rebuild compact delivery copies without changing the original artwork.

Requires Pillow with WebP support. Run from any working directory:
    python scripts/optimize-startup-artwork.py
"""

from pathlib import Path
import base64
import json
import re

from PIL import Image, features


ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "public" / "assets"
# Source, displayed delivery width, WebP quality and filename suffix.
DELIVERIES = [
    ("brand/cop-coin-beacons.png", 320, 80, ""),
    ("brand/cop-coin-wordmark.png", 448, 82, ""),
    ("brand/cop-coin-cc.png", 216, 82, ""),
    ("coins/gold-coin-front.png", 144, 82, ""),
    ("coins/super-coin-front.png", 144, 82, ""),
    ("coins/gold-coin-front.png", 512, 92, "-large"),
    ("coins/super-coin-front.png", 512, 92, "-large"),
    ("hero/cop-coin-wheel-v1.png", 624, 92, ""),
    ("hero/cop-coin-nolimit-v2.png", 624, 92, ""),
]


def main():
    if not features.check("webp"):
        raise SystemExit("Pillow must have WebP support to rebuild delivery artwork.")

    results = []
    for relative, max_width, quality, suffix in DELIVERIES:
        original = ASSETS / relative
        output = original.with_name(original.stem + suffix + ".webp")
        with Image.open(original) as source:
            rgba = source.convert("RGBA")
            width = min(max_width, rgba.width)
            height = round(rgba.height * width / rgba.width)
            resized = rgba.resize((width, height), Image.Resampling.LANCZOS)
            resized.save(output, "WEBP", quality=quality, method=6, exact=True)
            with Image.open(output) as decoded:
                # WebP alpha is lossless even though its color plane is compressed.
                if decoded.convert("RGBA").getchannel("A").tobytes() != resized.getchannel("A").tobytes():
                    raise RuntimeError(f"Alpha changed during encoding: {relative}")
                if decoded.size != resized.size:
                    raise RuntimeError(f"Unexpected delivery dimensions: {relative}")
            results.append({
                "source": relative,
                "delivery": output.relative_to(ASSETS).as_posix(),
                "source_dimensions": list(source.size),
                "delivery_dimensions": [width, height],
                "source_bytes": original.stat().st_size,
                "delivery_bytes": output.stat().st_size,
                "alpha_preserved": True,
            })

    # The splash needs its image in the first HTML response, even on a slow connection.
    index = ROOT / "public" / "index.html"
    html = index.read_bytes()
    wordmark = base64.b64encode((ASSETS / "brand/cop-coin-wordmark.webp").read_bytes())
    updated, count = re.subn(
        rb'(<img class="app-loader__image" src="data:image/webp;base64,)[^"]+',
        lambda match: match[1] + wordmark,
        html,
    )
    if count != 1:
        raise RuntimeError("Expected one embedded startup image in index.html")
    if updated != html:
        index.write_bytes(updated)
    print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
