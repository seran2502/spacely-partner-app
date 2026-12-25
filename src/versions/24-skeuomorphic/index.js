import css from './theme.css?inline'
import { dial } from '../../skin/parts.js'
import { mono } from '../palettes.js'

// Skeuomorphic: a truck dashboard with real dials, keys and screws.
export default {
  id: '24', slug: '24-skeuomorphic', css,
  fonts: [['Saira', 'saira']],
  art: { icons: 'line', ill: 'line', stroke: 2, pal: mono('#2a2622') },
  parts: { card: 'ticket', nav: 'hub', detail: 'inset', auth: 'plain', dash: 'gauge', welcome: 'photo', sect: 'box' },
  home: u => `<div class="dsh pad"><div class="hbar">${u.place(20)}${u.bell()}</div>
      <div class="clu">${['amb', 'red', 'gui'].map((k, i) => { const s = u.space(k); return `<div class="${i ? '' : 'big'}" data-go="${s.go}">${dial(u, parseFloat(s.near), 20, i ? 104 : 196, ' km')}${u.t(s.ar, 14, { w: 6 })}</div>` }).join('')}</div>
      ${u.search()}</div>
    <div class="pad"><div class="kys">${u.kinds.map(([t, i, go]) => `<div data-go="${go}">${u.ic(i, 28)}${u.t(t, 14, { w: 6 })}</div>`).join('')}</div>
      ${u.vis()}${u.head('Near you', 'Map', 'S-087', 20)}<div class="hm-ls">${u.near()}</div></div>`,
}
