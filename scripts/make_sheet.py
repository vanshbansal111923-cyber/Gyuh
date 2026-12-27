import glob
import os
from PIL import Image, ImageDraw

OUT_DIR = "out/stills"
SHEET_PATH = "out/qa-contact-sheet.png"

def main():
    files = sorted(glob.glob(os.path.join(OUT_DIR, "frame_*.png")))
    if not files:
        raise RuntimeError("No rendered stills found in out/stills")

    cell_w, cell_h = 432, 768
    pad = 16
    header = 34
    cols = 4
    rows = (len(files) + cols - 1) // cols

    sheet_w = cols * (cell_w + pad) + pad
    sheet_h = rows * (cell_h + header + pad) + pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (12, 14, 20))
    draw = ImageDraw.Draw(sheet)

    for idx, fp in enumerate(files):
        im = Image.open(fp).convert("RGB").resize((cell_w, cell_h), Image.Resampling.LANCZOS)
        r = idx // cols
        c = idx % cols
        x = pad + c * (cell_w + pad)
        y = pad + r * (cell_h + header + pad)
        label = os.path.basename(fp).replace(".png", "").replace("_", " ").upper()
        draw.text((x + 6, y + 8), label, fill=(226, 232, 240))
        sheet.paste(im, (x, y + header))

    os.makedirs(os.path.dirname(SHEET_PATH), exist_ok=True)
    sheet.save(SHEET_PATH, "PNG")
    print(f"Saved 8-frame QA sheet: {SHEET_PATH} ({sheet_w}x{sheet_h})")

if __name__ == "__main__":
    main()
