// Builds the style sheet of the app: fonts, the shared rules, then the design.
import kit from './kit.css?inline'
import base from './base.css?inline'
import app from './app.css?inline'
import flow from '../flow/flow.css?inline'
import design from '../design/index.js'

const face = (family, src, x = '') => `@font-face{font-family:"${family}";src:url(${src}.woff2) format("woff2");font-weight:300 900;font-display:swap${x}}`

export const styleSheet = assets => {
  const at = `${assets}fonts/`
  // the rupee sign has a file of its own
  const fonts = [face('Rupee', at + 'figtree-rupee', ';unicode-range:U+20B9'), face('Manrope', at + 'manrope'), face('Manrope', at + 'manrope-rupee', ';unicode-range:U+20B9')]
  return [...fonts, kit, base, design.css, app, flow].join('\n')
}
