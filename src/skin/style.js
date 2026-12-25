// Builds the style sheet of one version: its fonts, the shared rules, then its own theme.css.
import kit from './kit.css?inline'
import base from './base.css?inline'
import more from './more.css?inline'
import app from './app.css?inline'

// Fonts that have no rupee sign borrow it from Figtree through the "Rupee" family.
const NO_RUPEE = new Set(['catamaran', 'hanken-grotesk', 'onest', 'outfit', 'sofia-sans', 'marcellus-400', 'urbanist', 'fredoka', 'sora', 'jost', 'red-hat-display', 'instrument-sans', 'oxanium', 'spline-sans-mono', 'spline-sans', 'rethink-sans', 'golos-text', 'karla', 'abril-fatface-400', 'righteous-400', 'lilita-one-400', 'young-serif-400'])
const face = (family, src, weight, x = '') => `@font-face{font-family:"${family}";src:url(${src}.woff2) format("woff2");font-weight:${weight};font-display:swap${x}}`

/** v.fonts is a list of [family, file, weight range]. */
export const fontFaces = (v, assets) => {
  const at = `${assets}versions/fonts/`
  return [
    face('Rupee', at + 'figtree-rupee', '300 900', ';unicode-range:U+20B9'),
    ...v.fonts.flatMap(([family, file, weight = '300 900']) => [
      face(family, at + file, weight),
      ...(NO_RUPEE.has(file) ? [] : [face(family, `${at + file}-rupee`, weight, ';unicode-range:U+20B9')]),
    ]),
  ].join('\n')
}

const drawingColours = v => `.th${v.id}{${Object.entries(v.art.pal).map(([k, c]) => `--${k}:${c}`).join(';')}}`

export const styleSheet = (v, assets) => [fontFaces(v, assets), kit, base, more, drawingColours(v), v.css, app].join('\n')
