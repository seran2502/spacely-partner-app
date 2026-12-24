import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Paper: black on white, thin rules and a plain list instead of tiles.
export default {
  id: '01', slug: '01-paper', css,
  fonts: [['Hanken Grotesk', 'hanken-grotesk']],
  art: { icons: 'line', ill: 'line', stroke: 1.5, pal: mono('#111111') },
  parts: { card: 'row', nav: 'text', detail: 'inset', auth: 'plain', dash: 'ledger', welcome: 'type' },
  home: u => `<div class="pad">
    <div class="hbar">${u.place(16)}${u.bell()}</div>
    ${u.t('Find your space', 30, { h: 1, w: 7, cls: 'ttl' })}
    ${u.search()}
    <div class="idx">${u.kinds.map(([t, , go]) => `<div data-go="${go}">${u.t(t, 20, { h: 1 })}${u.ic('right', 18)}</div>`).join('')}</div>
    ${u.vis()}
    ${u.head('Near you', 'Map', 'S-087')}${u.near()}
  </div>`,
}
