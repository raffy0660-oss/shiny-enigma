#!/bin/bash
# Sampel 5 detik (dunia Tripo + 8 tokoh): head (renderer + dunia Tripo + post) + main5 -> web/sampel5.html
cd "$(dirname "$0")/../web" && cat _head5.js _main5.js > sampel5.html && echo "web/sampel5.html built"
