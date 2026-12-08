#!/bin/bash
# Episode 1 full (81.3 s): head (renderer + Tripo world + warm grade + flashback) + shared cast/helpers + full episode -> web/ep1.html
cd "$(dirname "$0")/../web" && cat _head5.js _main20_a.js _mainFull_b.js > ep1.html && echo "web/ep1.html built"
