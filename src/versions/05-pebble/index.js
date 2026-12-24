import css from './theme.css?inline'

// Pebble: big soft corners, lavender and peach, cards you swipe.
export default {
  id: '05', slug: '05-pebble', css,
  fonts: [['Nunito', 'nunito']],
  art: { icons: 'line', ill: 'flat', stroke: 2.2, pal: { k1: '#3a2d7d', k2: '#6a59c4', k3: '#a99be8', k4: '#d9d1fa', k5: '#efeafd', k6: '#ffffff', a1: '#ffc79f', a2: '#f3a26d', a3: '#ffe6d5', r1: '#f27a7a', r2: '#d45a62', r3: '#fbd3d6' } },
  parts: { card: 'photo', nav: 'pill', detail: 'sheet', auth: 'art', dash: 'focus', welcome: 'art', sect: 'box' },
  home: u => `<div class="pad">
    <div class="hbar">${u.place(20, 'Industrial Estate, Chennai')}${u.bell()}</div>
    ${u.vis()}
    ${u.search()}
    <div class="slide peb">${u.kinds.map(([t, i, go]) => `<div class="kn0" data-go="${go}"><i>${u.ill(i, 66, 54)}</i>${u.t(t, 14, { w: 6 })}</div>`).join('')}</div>
    ${u.head('Near you', 'Map', 'S-087', 20)}<div class="slide">${u.near()}</div>
    ${u.head('Free later', 'See all', 'S-022', 20)}<div class="slide">${['mad', 'gui', 'ora'].map(k => u.mid(k)).join('')}</div>
  </div>`,
}
