// Headless Chromium that can draw WebGL without a GPU (works on Termux/PRoot ARM64 and normal Linux).
// Routes WebGL through Mesa llvmpipe via ANGLE's EGL backend, surfaceless.
const path = require('path');
const { chromium } = require(path.join(__dirname, '..', 'node_modules', 'playwright'));
const GL_ARGS = ['--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist', '--disable-gpu-sandbox'];
function launch(opts = {}) {
  return chromium.launch({ ...opts, env: { ...process.env, EGL_PLATFORM: 'surfaceless', ...(opts.env || {}) }, args: [...GL_ARGS, ...(opts.args || [])] });
}
module.exports = { launch, GL_ARGS, chromium };
