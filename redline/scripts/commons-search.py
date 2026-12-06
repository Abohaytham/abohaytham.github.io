import json, sys, urllib.request, urllib.parse
UA = {"User-Agent": "remotion-montage/1.0 (video project)"}
def q(params):
    url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(params)
    return json.load(urllib.request.urlopen(urllib.request.Request(url, headers=UA)))
term = sys.argv[1]
r = q({"action":"query","generator":"search","gsrsearch":term+" filetype:bitmap","gsrnamespace":6,"gsrlimit":12,
       "prop":"imageinfo","iiprop":"url|size|extmetadata","iiurlwidth":400,"format":"json"})
for p in sorted(r.get("query",{}).get("pages",{}).values(), key=lambda p:p["index"]):
    ii = p["imageinfo"][0]; m = ii.get("extmetadata",{})
    lic = m.get("LicenseShortName",{}).get("value","?")
    print(f'{p["title"]} | {ii["width"]}x{ii["height"]} | {lic} | {ii["thumburl"]}')
