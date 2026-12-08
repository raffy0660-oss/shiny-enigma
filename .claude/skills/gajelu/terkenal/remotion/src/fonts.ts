import {staticFile, continueRender, delayRender} from 'remotion';
import {loadFont} from '@remotion/fonts';

let started = false;
export const ensureFonts = () => {
  if (started) return;
  started = true;
  const h = delayRender('fonts');
  loadFont({family: 'Oswald', url: staticFile('fonts/Oswald.ttf'), weight: '200 700'})
    .then(() => continueRender(h))
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
};
