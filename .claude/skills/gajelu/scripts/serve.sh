#!/bin/bash
# Serve the web/ folder (three.js pages + models). Usage: scripts/serve.sh [port]
cd "$(dirname "$0")/../web" && (setsid nohup python3 -m http.server "${1:-8770}" >/dev/null 2>&1 &) && sleep 1 && echo "serving web/ on ${1:-8770}"
