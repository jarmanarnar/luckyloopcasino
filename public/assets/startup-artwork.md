# Compact COP COIN delivery artwork

The `.webp` files below are resized delivery derivatives of the existing PNG
artwork. The PNG originals remain unchanged. No composition, colors, subject,
transparent margins, or artwork placement was redesigned.

Run `python scripts/optimize-startup-artwork.py` to rebuild them with Pillow's
WebP support. The script uses Lanczos resizing, WebP quality 80–92 and method 6,
then checks dimensions and verifies that the decoded alpha channel is exactly
the alpha channel of the resized image. Color compression is lossy; these are
not pixel-identical copies of the full-resolution originals.

| Asset (relative to this folder) | Delivery size | PNG bytes | WebP bytes |
| --- | --- | ---: | ---: |
| `brand/cop-coin-beacons.webp` | 320 x 213 | 1,867,087 | 16,338 |
| `brand/cop-coin-wordmark.webp` | 448 x 149 | 1,298,054 | 18,118 |
| `brand/cop-coin-cc.webp` | 216 x 144 | 1,359,073 | 5,854 |
| `coins/gold-coin-front.webp` | 144 x 144 | 1,295,291 | 6,460 |
| `coins/super-coin-front.webp` | 144 x 144 | 1,193,338 | 6,058 |
| `coins/gold-coin-front-large.webp` | 512 x 512 | 1,295,291 | 35,904 |
| `coins/super-coin-front-large.webp` | 512 x 512 | 1,193,338 | 33,582 |
| `hero/cop-coin-wheel-v1.webp` | 624 x 624 | 2,124,651 | 119,390 |
| `hero/cop-coin-nolimit-v2.webp` | 624 x 655 | 1,891,787 | 128,700 |

The three brand images and two small coin images total 52,828 bytes. Wallet
and store icons use the 144px coins. Opening How to Play or showing a wheel
prize requests the 512px coins for the larger illustrations.
