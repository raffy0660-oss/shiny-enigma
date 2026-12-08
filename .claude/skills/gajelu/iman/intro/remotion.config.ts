import {Config} from '@remotion/cli/config';

// Sesi cloud: pakai Chromium Playwright yang sudah ada (tanpa download).
Config.setBrowserExecutable('/opt/pw-browsers/chromium');
Config.setChromiumOpenGlRenderer('swangle');
Config.setConcurrency(2);
Config.setVideoImageFormat('png');
Config.setChromiumDisableWebSecurity(false);
