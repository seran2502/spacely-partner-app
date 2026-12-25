import css from './theme.css?inline'

// Spatial: dark glass windows that hang at different depths in a room, above a map that lies down like a table.
export default {
  id: '35', slug: '35-spatial', css,
  fonts: [['Instrument Sans', 'instrument-sans']],
  art: { icons: 'line', ill: 'flat', stroke: 1.8, pal: { k1: '#1d1a18', k2: '#7c6f66', k3: '#b5a99f', k4: '#dcd4cd', k5: '#f2ede9', k6: '#ffffff', a1: '#ffcf8f', a2: '#e0a457', a3: '#ffe9cc', r1: '#ff8a6e', r2: '#d9654a', r3: '#ffd3c8' } },
  parts: { card: 'over', nav: 'dock', detail: 'sheet', auth: 'plain', dash: 'focus', welcome: 'photo', sect: 'box' },
  home: u => `<div class="rm0" aria-hidden="true" style="background-image:${u.photo('amb')}"></div>
    <div class="pad win"><div class="hbar">${u.place(20, 'Chennai')}${u.bell()}</div>${u.search()}</div>
    <div class="tbl"><div class="pl0">${u.map(330, [])}</div>${[['red', 23, 14], ['mad', 70, 22], ['amb', 30, 50], ['gui', 74, 66]].map(([k, x, y], i) => { const s = u.space(k); return `<div class="pn3" data-go="${s.go}" style="left:${x}%;top:${y}%"><b>${u.t(s.r, 15, { h: 1 })}${u.t(s.ar, 13)}</b><i></i></div>` }).join('')}</div>
    <div class="pad flo"><div class="wn1" data-go="S-027"><div class="pic" style="background-image:${u.space('amb').photo}">${u.save('amb')}</div><div class="col">${u.t('Ambattur Warehouse', 20, { h: 1 })}${u.t('2,000 sq.&nbsp;ft. • 1.2&nbsp;km away • Free now', 14, { c: 'c2' })}</div></div>
      ${u.vis()}
      <div class="orn">${u.kinds.map(([t, i, go]) => `<div data-go="${go}">${u.ic(i, 26)}${u.t(t, 14, { w: 6 })}</div>`).join('')}</div>
      ${u.head('Near you', 'See all', 'S-022', 20)}<div class="hm-ls">${u.near({}, ['red', 'gui', 'mad'])}</div></div>`,
}
