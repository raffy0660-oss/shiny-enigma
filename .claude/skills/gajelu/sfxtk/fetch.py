import sys, json, glob, os, urllib.request, shutil
# usage: fetch.py <id8> <name>   (looks the id up in search/*.json; saves gen/<name>.<ext>; prints the attribution line)
i8, name = sys.argv[1], sys.argv[2]
for f in glob.glob('search/*.json'):
    for r in json.load(open(f))['results']:
        if r['id'].startswith(i8):
            ext = os.path.splitext(r['url'].split('?')[0])[1] or '.mp3'; dest = f'gen/{name}{ext}'
            with urllib.request.urlopen(urllib.request.Request(r['url'], headers={'User-Agent': 'gajelu-sfx/1.0'}), timeout=60) as resp, open(dest, 'wb') as o: shutil.copyfileobj(resp, o)
            line = f"{name}{ext}: {r['attribution']} [{r['license']}; {r['foreign_landing_url']}]"
            open('credits_new.txt', 'a').write(line + '\n'); print(dest, os.path.getsize(dest), '|', line); sys.exit()
sys.exit('not found ' + i8)
