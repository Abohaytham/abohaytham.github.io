# Fetch a Commons file without the (rate-limited) API: image via Special:FilePath, author/license from the raw wikitext.
# usage: commons-raw.py "Name.jpg" outname [width]      (run from the project root)
import json, os, re, sys, urllib.parse, urllib.request, tempfile, shutil
UA = {"User-Agent": "remotion-montage/1.0 (video project)"}
name, out = sys.argv[1].removeprefix("File:"), sys.argv[2]
width = int(sys.argv[3]) if len(sys.argv) > 3 else 1280
q = urllib.parse.quote(name.replace(" ", "_"))
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
raw = get(f"https://commons.wikimedia.org/w/index.php?title=File:{q}&action=raw").decode("utf-8", "replace")
data = get(f"https://commons.wikimedia.org/wiki/Special:FilePath/{q}?width={width}")
stage = tempfile.mkdtemp()  # downloaded bytes are untrusted: validate before they enter the project
tmp = os.path.join(stage, "x.img")
open(tmp, "wb").write(data)
from PIL import Image
im = Image.open(tmp); im.load(); im = im.convert("RGB")
os.makedirs("public/img", exist_ok=True)
im.save(f"public/img/{out}.jpg", quality=92)
shutil.rmtree(stage)

def clean(s):
    s = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", s)          # [[link|text]]
    s = re.sub(r"\[https?://\S+\s+([^\]]+)\]", r"\1", s)               # [url text]
    s = re.sub(r"\{\{\s*(?:creator|user)\s*:\s*([^}|]+)[^}]*\}\}", r"\1", s, flags=re.I)
    s = re.sub(r"\{\{[^}]*\}\}", "", s)
    return re.sub(r"<[^>]+>|'''?", "", s).strip(" ,.")
m = re.search(r"^\s*\|\s*author\s*=\s*(.+)$", raw, re.I | re.M)
author = clean(m.group(1)) if m else "unknown"
lic = None
for t in re.findall(r"\{\{\s*(?:self\s*\|\s*)?([^}|]+)", raw):
    t = t.strip()
    if re.match(r"cc-(by|zero)", t, re.I):
        lic = re.sub(r"^CC-(.*)-([0-9.]+)$", r"CC \1 \2", t.upper()).replace("ZERO", "0")  # cc-by-sa-4.0 → CC BY-SA 4.0
        break
    if re.match(r"pd-", t, re.I):
        lic = "Public domain"; break
    if t.upper().startswith("GFDL"):
        lic = "GFDL"; break
cred = {"file": f"{out}.jpg", "title": f"File:{name}", "author": author, "license": lic or "CHECK", "source": f"https://commons.wikimedia.org/wiki/File:{q}"}
creds = json.load(open("public/img/credits.json")) if os.path.exists("public/img/credits.json") else []
creds = [c for c in creds if c["file"] != cred["file"]] + [cred]
json.dump(creds, open("public/img/credits.json", "w"), ensure_ascii=False, indent=1)
print(cred, im.size)
lh = raw.find("license-header")
print("  LICENSE SECTION:", re.sub(r"\s+", " ", raw[lh:lh + 300]) if lh >= 0 else re.sub(r"\s+", " ", raw[:300]))
