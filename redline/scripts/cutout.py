# Black & white cut-out: remove background (rembg) + grayscale + contrast, trimmed to content. usage: cutout.py in.jpg out.png [model] [crop x0,y0,x1,y1 (fractions)]
import sys
from PIL import Image, ImageEnhance, ImageOps
from rembg import new_session, remove
src, dst = sys.argv[1], sys.argv[2]
model = sys.argv[3] if len(sys.argv) > 3 else "isnet-general-use"
im = Image.open(src).convert("RGB")
if len(sys.argv) > 4:
    x0, y0, x1, y1 = [float(v) for v in sys.argv[4].split(",")]
    W, H = im.size
    im = im.crop((int(x0 * W), int(y0 * H), int(x1 * W), int(y1 * H)))
cut = remove(im, session=new_session(model), alpha_matting=False)
r, g, b, a = cut.split()
gray = ImageOps.grayscale(Image.merge("RGB", (r, g, b)))
gray = ImageEnhance.Contrast(gray).enhance(1.25)
out = Image.merge("RGBA", (gray, gray, gray, a))
bbox = a.point(lambda v: 255 if v > 20 else 0).getbbox()
if bbox:
    out = out.crop(bbox)
out.save(dst)
print(dst, out.size)
