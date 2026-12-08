#!/bin/bash
# One-time setup (Ubuntu / Termux-PRoot / Claude Code cloud). Idempotent.
set -e
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
command -v ffmpeg >/dev/null || apt-get install -y ffmpeg
command -v blender >/dev/null || apt-get install -y blender || echo "WARN: blender not installed (only needed to rebuild assets)"
dpkg -s libgl1-mesa-dri >/dev/null 2>&1 || apt-get install -y libgl1-mesa-dri libegl1 libgles2 || true
command -v node >/dev/null || apt-get install -y nodejs npm
cd "$ROOT"
[ -f package.json ] || echo '{"name":"gajelu","private":true}' > package.json
npm install --no-audit --no-fund three@0.186.0
# Playwright: reuse a preinstalled one (Claude Code cloud ships playwright + chromium), else install
GP="$(npm root -g)/playwright"
if [ -d "$GP" ]; then mkdir -p node_modules && ln -sfn "$(readlink -f "$GP")" node_modules/playwright
else npm install --no-audit --no-fund playwright@1.64.1 && npx playwright install chromium; fi
ln -sfn ../node_modules web/node_modules
[ -e web/audio ] || ln -sfn ../audio web/audio
# heavy models are NOT in git: web/lo (karakter) + web/tripo_env (lingkungan) come from PROYEK_GAJELU_SKILL.zip
for d in lo tripo_env; do [ -d web/$d ] || echo "WARN: web/$d hilang -> ekstrak dari PROYEK_GAJELU_SKILL.zip (gajelu/web/$d)"; done
[ -d web/tripo_env ] && { ln -sfn tripo_env web/ENV; ls web/tripo_env | node -e 'const l=require("fs").readFileSync(0,"utf8").trim().split("\n");require("fs").writeFileSync("web/ENV_list.json",JSON.stringify(l))'; }
echo "setup ok -> next: scripts/serve.sh && node scripts/still.js latar.html out.jpg 'w=540&h=960&loc=A'"
