import sys, json, time, urllib.request, urllib.parse
q = sys.argv[1]; name = sys.argv[2]; n = int(sys.argv[3]) if len(sys.argv) > 3 else 15
url = "https://api.openverse.org/v1/audio/?" + urllib.parse.urlencode({"q": q, "license": "cc0,by,pdm", "source": "freesound,jamendo", "page_size": str(n)})
for k in range(2):
    try:
        d = json.load(urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "gajelu-sfx/1.0"}), timeout=40)); break
    except Exception as e:
        print('ERR', e); d = None; time.sleep(3)
if d:
    json.dump(d, open(f"search/{name}.json", "w"))
    for r in d["results"]:
        print(f'{r["id"][:8]} {r["license"]:4} {round((r.get("duration") or 0)/1000,1):6}s {r["creator"][:18]:18} {r["title"][:60]}')
