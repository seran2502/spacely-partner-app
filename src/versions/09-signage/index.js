import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Signage: road signs outside, a departure board inside.
export default {
  id: '09', slug: '09-signage', css,
  fonts: [['Overpass', 'overpass']],
  art: { icons: 'line', ill: 'line', stroke: 2.4, pal: mono('#141414') },
  parts: { card: 'spec', nav: 'line', detail: 'photo', auth: 'plain', dash: 'agenda', welcome: 'icons' },
  home: u => `<div class="TP sgn pad"><div class="hbar">${u.place(24)}${u.bell()}</div>${u.search()}
      <div class="pcs">${u.kinds.map(([t, i, go]) => `<div class="kn0" data-go="${go}"><i>${u.ic(i, 34)}</i>${u.t(t, 13, { w: 6 })}</div>`).join('')}</div></div>
    <div class="brd"><div class="bh">${['Space', 'Free', 'Rent'].map(t => u.t(t, 13, { w: 5 })).join('')}</div>${['amb', 'red', 'gui', 'mad'].map(k => { const s = u.space(k); return `<div class="br0" data-go="${s.go}"><span class="col">${u.t(s.ar, 20, { h: 1 })}${u.t(`${s.ty}, ${s.size} sq.&nbsp;ft.`, 13)}</span>${u.t(s.free.replace('Free from ', '').replace('Free now', 'Now'), 17, { h: 1 })}${u.t(s.r, 17, { h: 1 })}</div>` }).join('')}<div class="bf0" data-go="S-087">${u.t('See all on the map', 16, { w: 6 })}${u.ic('right', 20)}</div></div>
    <div class="pad">${u.vis()}${u.head('Look inside', 'See all', 'S-022', 20)}<div class="hm-ls">${u.near({}, ['amb', 'red'])}</div></div>`,
}
