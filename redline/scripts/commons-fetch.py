# usage: commons-fetch.py "File:..." outname [width]
import json, sys, time, re, urllib.request, urllib.parse, os
UA = {"User-Agent": "remotion-montage/1.0 (video project)"}
def get(url, binary=False):
    for i in range(6):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60)
            return r.read() if binary else json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 429: time.sleep(20 * (i + 1)); continue
            raise
    raise SystemExit("rate limited")
title, out = sys.argv[1], sys.argv[2]
width = int(sys.argv[3]) if len(sys.argv) > 3 else 1400
api = "https://en.wikipedia.org/w/api.php?" + urllib.parse.urlencode({"action":"query","titles":title,"prop":"imageinfo","iiprop":"url|extmetadata","iiurlwidth":width,"format":"json"})
p = next(iter(get(api)["query"]["pages"].values()))
ii = p["imageinfo"][0]; m = ii["extmetadata"]
strip = lambda s: re.sub("<[^>]+>", "", s or "").strip()
os.makedirs("public/img", exist_ok=True)
data = get(ii["thumburl"], True)  # download first: never leave an empty file behind
open(f"public/img/{out}.jpg", "wb").write(data)
cred = {"file": out + ".jpg", "title": title, "author": strip(m.get("Artist", {}).get("value")), "license": m.get("LicenseShortName", {}).get("value"), "source": ii["descriptionurl"]}
creds = json.load(open("public/img/credits.json")) if os.path.exists("public/img/credits.json") else []
creds = [c for c in creds if c["file"] != cred["file"]] + [cred]
json.dump(creds, open("public/img/credits.json", "w"), ensure_ascii=False, indent=1)
print(cred)
