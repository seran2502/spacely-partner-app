import css from './theme.css?inline'

// Card stack: every space is a bank card in a wallet. The front card is the closest.
export default {
  id: '44', slug: '44-card-stack', css,
  fonts: [['Golos Text', 'golos-text']],
  art: { icons: 'line', ill: 'flat', stroke: 1.9, pal: { k1: '#0d2b26', k2: '#1c5a4d', k3: '#8ab3a6', k4: '#cfe0d9', k5: '#eef4f1', k6: '#ffffff', a1: '#d8c4f5', a2: '#a98bd8', a3: '#efe7fb', r1: '#f28b66', r2: '#cc5f38', r3: '#fbd8ca' } },
  parts: { card: 'box', nav: 'bar', detail: 'inset', auth: 'plain', dash: 'stack', welcome: 'type', sect: 'box' },
  home: u => `<div class="pad"><div class="hbar">${u.place(20, 'Chennai')}${u.bell()}</div>
      <div class="wlt">${['ora', 'gui', 'red', 'amb'].map((k, i) => { const s = u.space(k); return `<div class="cc wc${i}" data-go="${s.go}"><div class="row sp">${u.t(s.n, 16, { h: 1 })}${i < 3 ? u.t(s.r, 16, { h: 1 }) : u.logo(18)}</div>${i < 3 ? '' : `<div class="bal">${u.t('Rent each month', 14)}${u.t(s.r, 30, { h: 1, w: 7 })}</div><div class="row sp">${u.t(`${s.size} sq.&nbsp;ft. • ${s.away}`, 14)}${u.t(s.free, 14, { w: 6 })}</div>`}</div>` }).join('')}</div>
      <div class="act4">${[['Search', 'search', 'S-020'], ['Map', 'map', 'S-087'], [u.guest ? 'Log in' : 'Saved', u.guest ? 'user' : 'heart', u.guest ? 'S-003' : 'S-053'], ['All', 'list', 'S-022']].map(([t, i, go]) => `<div class="kn0" data-go="${go}"><i>${u.ic(i, 24)}</i>${u.t(t, 14, { w: 6 })}</div>`).join('')}</div>
      ${u.vis()}
      ${u.head('Types', '', '', 20)}<div class="ty2">${u.kinds.map(([t, i, go]) => `<div data-go="${go}">${u.ill(i, 50, 42)}${u.t(t, 15, { w: 6 })}</div>`).join('')}</div>
      ${u.head('Near you', 'See all', 'S-022', 20)}<div class="hm-ls">${u.near()}</div></div>`,
}
