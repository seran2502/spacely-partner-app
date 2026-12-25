import css from './theme.css?inline'

// Organic: leaf and stone shapes, one calm column, and rings that fill up like a day of training.
const ring = (u, n, of, l, c) => `<div class="rg0"><svg viewBox="0 0 80 80" width="84" height="84" aria-hidden="true"><circle cx="40" cy="40" r="33" fill="none" stroke="#dfe4cf" stroke-width="9"/><circle cx="40" cy="40" r="33" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${((207 * n) / of).toFixed(0)} 300" transform="rotate(-90 40 40)"/></svg>${u.t(n, 24, { h: 1 })}${u.t(l, 14, { w: 6 })}</div>`
export default {
  id: '31', slug: '31-organic', css,
  fonts: [['Young Serif', 'young-serif-400', '300 900'], ['Karla', 'karla']],
  art: { icons: 'line', ill: 'flat', stroke: 1.9, pal: { k1: '#2c3420', k2: '#5a6b38', k3: '#a3b07d', k4: '#d6dcc0', k5: '#eef0e2', k6: '#fbfbf4', a1: '#eba25f', a2: '#c97b36', a3: '#f7dcbf', r1: '#cf6a4c', r2: '#a84c31', r3: '#f0cbbd' } },
  parts: { card: 'photo', nav: 'pill', detail: 'tall', auth: 'art', dash: 'focus', welcome: 'art' },
  home: u => `<div class="pad"><div class="hbar">${u.place(18, 'Chennai')}${u.bell()}</div></div>
    <div class="lf0" data-go="S-027"><div class="blb" style="background-image:${u.photo('amb')}"></div><div class="lt0">${u.t('Free now, 1.2&nbsp;km away', 14, { w: 6 })}${u.t('Ambattur Warehouse', 30, { h: 1, w: 7 })}${u.t('₹20,000 / month', 16, { w: 6 })}</div></div>
    <div class="pad">${u.search()}
      ${u.guest ? '' : `<div class="rgs">${ring(u, 3, 6, 'Saved', '#5a6b38')}${ring(u, 2, 6, 'Free now', '#c97b36')}${ring(u, 1, 6, 'Visit', '#a84c31')}</div>`}
      ${u.vis()}
      ${u.head('What will you keep here?', '', '', 24)}<div class="pbl">${u.kinds.map(([t, i, go]) => `<div class="kn0" data-go="${go}"><i>${u.ill(i, 74, 58)}</i>${u.t(t, 15, { w: 6 })}</div>`).join('')}</div>
      ${u.head('Near you', 'Map', 'S-087', 24)}<div class="hm-ls">${u.near()}</div></div>`,
}
