import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Night shift: warm black, one orange, photos do the talking.
export default {
  id: '03', slug: '03-night', css,
  fonts: [['Sofia Sans', 'sofia-sans']],
  art: { icons: 'line', ill: 'flat', stroke: 1.8, pal: { k1: '#0c0a08', k2: '#5a4c3f', k3: '#9a8976', k4: '#cfc2b2', k5: '#e9dfd2', k6: '#fff8ee', a1: '#ffa43a', a2: '#e0801a', a3: '#ffd9a6', r1: '#f0603a', r2: '#c2431f', r3: '#f7c5b4' } },
  parts: { card: 'over', nav: 'pill', detail: 'sheet', auth: 'art', dash: 'chart', welcome: 'photo' },
  home: u => `<div class="pad">
    <div class="hbar">${u.place(20)}${u.bell()}</div>
    ${u.search()}
    <div class="slide rail">${u.kinds.map(([t, i, go]) => `<span class="ch" data-go="${go}">${u.ic(i, 20)}${u.t(t, 15, { w: 5 })}</span>`).join('')}</div>
    <div class="slide big">${u.near()}</div>
    ${u.vis()}
    ${u.head('More near you', 'Map', 'S-087')}<div class="slide mids">${['mad', 'bay', 'ora'].map(k => u.mid(k)).join('')}</div>
  </div>`,
}
