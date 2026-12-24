import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Lilac: almost nothing on the page. Search is one sentence you can change.
export default {
  id: '15', slug: '15-lilac', css,
  fonts: [['Outfit', 'outfit']],
  art: { icons: 'line', ill: 'line', stroke: 1.4, pal: mono('#4b2e6f') },
  parts: { card: 'photo', nav: 'text', detail: 'tall', auth: 'plain', dash: 'focus', welcome: 'type' },
  home: u => `<div class="pad">
    <div class="hbar">${u.logo(22)}${u.bell()}</div>
    <div class="snt">I need a <u data-go="S-023">warehouse</u> of <u data-go="S-076">any size</u> near <u data-go="S-019">Ambattur</u></div>
    <div class="row g12"><span class="btn pri f1 tx z16 fb W6" data-go="S-022">Show spaces</span><span class="btn sec tx z16 fb W6" data-go="S-020">${u.ic('search', 20)}Search</span></div>
    ${u.vis()}
    ${u.head('Near you', 'Map', 'S-087')}<div class="hm-ls">${u.near()}</div>
    ${u.head('Other types')}<div class="oth">${u.kinds.slice(1).map(([t, , go]) => u.t(t, 17, { h: 1, go })).join('')}</div>
  </div>`,
}
