"""Rebuild the web header from the approved grayscale JPEG (requires Pillow)."""
from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent.parent
source = Image.open(root / "assets/identity-signature.jpg").convert("L")
if source.size != (2048, 348):
    raise ValueError("Unexpected approved signature dimensions")
coverage = source.point([max(0, min(63, round((230-i)*63/108))) for i in range(256)])
mask = Image.new("L", (2096, 380), 0)
mask.paste(coverage, (24, 16))
out = Image.frombytes("P", mask.size, mask.tobytes())
out.putpalette([36, 52, 86] * 256)
out.save(root / "assets/identity-signature.png", format="PNG", bits=8, optimize=True, transparency=bytes(round(i*255/63) for i in range(64)))
