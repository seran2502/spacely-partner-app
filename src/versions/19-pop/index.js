import css from './theme.css?inline'

// Pop: the energy of a food-delivery app, for warehouses.
export default {
  id: '19', slug: '19-pop', css,
  fonts: [['Baloo 2', 'baloo-2']],
  art: { icons: 'line', ill: 'flat', stroke: 2.4, pal: { k1: '#5a0d3a', k2: '#a81468', k3: '#ea8fbf', k4: '#f9cfe3', k5: '#fdeaf3', k6: '#ffffff', a1: '#ffb35c', a2: '#f28a1c', a3: '#ffe3c2', r1: '#ff5a7a', r2: '#d93358', r3: '#ffd0da' } },
  parts: { card: 'photo', nav: 'm3', detail: 'sheet', auth: 'art', dash: 'chart', welcome: 'icons', sect: 'box' },
  home: u => `<div class="TP pp pad"><div class="hbar">${u.place(20, 'Industrial Estate, Chennai')}${u.bell()}</div>${u.search()}
      <div class="slide cir">${u.kinds.map(([t, i, go]) => `<div class="kn0" data-go="${go}"><i>${u.ill(i, 62, 50)}</i>${u.t(t, 14, { w: 6 })}</div>`).join('')}</div></div>
    <div class="pad">${u.vis()}
    ${u.head('Free right now', 'See all', 'S-022', 20)}<div class="slide">${['amb', 'red', 'bay'].map(k => u.mid(k)).join('')}</div>
    ${u.head('Closest to you', 'Map', 'S-087', 20)}<div class="hm-ls">${u.near()}</div>
    ${u.head('Free next month', '', '', 20)}<div class="slide">${['gui', 'mad'].map(k => u.mid(k)).join('')}</div></div>`,
}
