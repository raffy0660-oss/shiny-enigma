#!/bin/bash
# "Bang Jagang Bang" 20 s (adegan 1-3): head (renderer + Tripo world + soft sore grade) + shared cast/helpers + 20 s scene -> web/bjb20.html
cd "$(dirname "$0")/../web" && cat _head5.js _main20_a.js _main20_b.js > bjb20.html && echo "web/bjb20.html built"
