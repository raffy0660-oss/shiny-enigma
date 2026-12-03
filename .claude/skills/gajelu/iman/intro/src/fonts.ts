import {staticFile, continueRender, delayRender} from 'remotion';
import {loadFont} from '@remotion/fonts';

const defs: {family: string; file: string; weight: string}[] = [
  {family: 'Archivo', file: 'archivo-latin-700-normal.woff2', weight: '700'},
  {family: 'Archivo', file: 'archivo-latin-800-normal.woff2', weight: '800'},
  {family: 'Archivo Narrow', file: 'archivo-narrow-latin-700-normal.woff2', weight: '700'},
  {family: 'Cinzel', file: 'cinzel-latin-500-normal.woff2', weight: '500'},
  {family: 'Cinzel', file: 'cinzel-latin-600-normal.woff2', weight: '600'},
  {family: 'Montserrat', file: 'montserrat-latin-300-normal.woff2', weight: '300'},
  {family: 'Montserrat', file: 'montserrat-latin-400-normal.woff2', weight: '400'},
  {family: 'Montserrat', file: 'montserrat-latin-500-normal.woff2', weight: '500'},
];

let started = false;
export const ensureFonts = () => {
  if (started) return;
  started = true;
  const h = delayRender('fonts');
  Promise.all(
    defs.map((d) =>
      loadFont({family: d.family, url: staticFile(`fonts/${d.file}`), weight: d.weight}),
    ),
  )
    .then(() => continueRender(h))
    .catch((e) => {
      console.error(e);
      continueRender(h);
    });
};
