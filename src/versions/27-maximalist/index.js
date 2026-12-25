import css from './theme.css?inline'

// Maximalist: a crowded, happy shop window. Patterns, framed photos and uneven columns.
const size = { amb: 210, red: 150, gui: 176, mad: 220, bay: 170, ora: 190 }
const frame = (u, k, i) => {
  const s = u.space(k)
  return `<div class="fr0 fm${i}" data-go="${s.go}"><div class="pic" style="height:${size[k]}px;background-image:${s.photo}">${u.save(k, 19)}</div>${u.t(s.r, 24, { h: 1, w: 7 })}${u.t(s.n, 15, { w: 6 })}${u.t(`${s.size} sq.&nbsp;ft. • ${s.near}`, 13, { c: 'c2' })}</div>`
}
export default {
  id: '27', slug: '27-maximalist', css,
  fonts: [['Abril Fatface', 'abril-fatface-400', '300 900'], ['Karla', 'karla']],
  art: { icons: 'line', ill: 'flat', stroke: 2.2, pal: { k1: '#1f1147', k2: '#0c5a43', k3: '#4fa587', k4: '#bfe3d3', k5: '#fff0d6', k6: '#ffffff', a1: '#ffb400', a2: '#e08a00', a3: '#ffe39c', r1: '#ff4f81', r2: '#cc2358', r3: '#ffc9d8' } },
  parts: { card: 'box', nav: 'drawer', detail: 'inset', auth: 'art', dash: 'mosaic', welcome: 'wall' },
  home: u => `<div class="TP shp"><div class="pad"><div class="hbar">${u.place(16)}${u.bell()}</div>${u.t('Room for everything', 30, { h: 1, w: 7, cls: 'ttl' })}${u.search()}</div></div>
    <div class="kds">${u.kinds.map(([t, i, go], n) => `<div class="k${n}" data-go="${go}">${u.ill(i, 74, 58)}${u.t(t, 16, { h: 1 })}</div>`).join('')}</div>
    <div class="pad">${u.vis()}${u.head('Near you', 'Map', 'S-087', 30)}
      <div class="mas"><div class="col">${['amb', 'gui', 'bay'].map((k, i) => frame(u, k, i)).join('')}</div><div class="col">${['red', 'mad', 'ora'].map((k, i) => frame(u, k, i + 3)).join('')}</div></div></div>`,
}
