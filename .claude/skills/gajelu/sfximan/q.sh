#!/bin/bash
# q.sh "query" minms maxms name  -> prints shortlist
S=/home/user/shiny-enigma/.claude/skills/openverse-sfx/scripts/sfx_search.py
cd /root/gajelu/sfximan/search
python3 $S --query "$1" --max-results 10 ${2:+--min-ms $2} ${3:+--max-ms $3} > "$4.json" 2>"$4.err"
python3 - "$4.json" <<'P'
import json,sys
d=json.load(open(sys.argv[1]))
for i,r in enumerate(d['results']): print(i,r.get('id','')[:8],(r.get('title') or '')[:45],'|',r.get("duration_s"),'|',r.get('license'),r.get('source'),'|',r.get('creator'))
P
