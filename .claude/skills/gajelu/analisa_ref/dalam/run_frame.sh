#!/bin/bash
# jalankan ukur_dalam_frame.py untuk semua video di _daftar.txt, maks 2 proses, nice 19
cd /root/gajelu/analisa_ref/dalam
while IFS='|' read -r f id; do
  [ -f frame/$id.json ] && continue
  echo "$f|$id"
done < _daftar.txt | xargs -P2 -I{} bash -c 'f="${1%|*}"; id="${1##*|}"; pgrep -f render_range >/dev/null && sleep 0; nice -n 19 python3 -I /root/gajelu/scripts/ukur_dalam_frame.py "$f" "$id"' _ {}
