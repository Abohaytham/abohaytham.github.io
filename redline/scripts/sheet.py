# contact sheet: sheet.py out.jpg cols w img1 img2 ...
import sys
from PIL import Image, ImageDraw
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ims = [Image.open(p).convert("RGB") for p in sys.argv[4:]]
h = int(ims[0].height * w / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sheet = Image.new("RGB", (cols * w, rows * h), (40, 40, 40))
for k, (p, im) in enumerate(zip(sys.argv[4:], ims)):
    im = im.resize((w, h))
    ImageDraw.Draw(im).text((6, 6), p.split("-")[-1].split(".")[0], fill=(0, 255, 0))
    sheet.paste(im, ((k % cols) * w, (k // cols) * h))
sheet.save(out, quality=88)
