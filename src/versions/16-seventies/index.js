import css from './theme.css?inline'

// Seventies: warm bands of colour that are also the menu.
export default {
  id: '16', slug: '16-seventies', css,
  fonts: [['Shrikhand', 'shrikhand-400', '300 900'], ['Rubik', 'rubik']],
  art: { icons: 'line', ill: 'flat', stroke: 2.1, pal: { k1: '#4a2618', k2: '#7d4128', k3: '#c08b62', k4: '#e8cfa9', k5: '#f7e8cd', k6: '#fffaf0', a1: '#f0b13b', a2: '#cf8c1a', a3: '#f9dea5', r1: '#e2692a', r2: '#b84a17', r3: '#f6cba9' } },
  parts: { card: 'box', nav: 'pill', detail: 'photo', auth: 'art', dash: 'bento', welcome: 'art' },
  home: u => `<div class="sun"><div class="pad"><div class="hbar">${u.place(16)}${u.bell()}</div>${u.t('Find your<br>space', 30, { h: 1, w: 7, cls: 'ttl' })}${u.search()}</div></div>
    <div class="bnd">${u.kinds.map(([t, i, go], n) => `<div class="b${n}" data-go="${go}">${u.t(t, 20, { h: 1 })}${u.ill(i, 60, 46)}</div>`).join('')}</div>
    <div class="pad">${u.vis()}${u.head('Near you', 'Map', 'S-087', 24)}<div class="hm-ls">${u.near()}</div></div>`,
}
