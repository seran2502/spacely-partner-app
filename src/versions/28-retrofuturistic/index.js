import css from './theme.css?inline'

// Retro-futuristic: the year 2000 as drawn in 1958. Starbursts, screen-shaped photos and rows to flick through.
const star = '<svg class="str" viewBox="0 0 200 200" aria-hidden="true"><g stroke="currentColor" stroke-width="3" stroke-linecap="round">' + Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8, r = i % 2 ? 62 : 92; return `<path d="M${(100 + 16 * Math.cos(a)).toFixed(1)} ${(100 + 16 * Math.sin(a)).toFixed(1)}L${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}"/>` }).join('') + '</g><circle cx="100" cy="100" r="15" fill="#f5b83d"/></svg>'
const screen = (u, k) => { const s = u.space(k); return `<div class="tv0" data-go="${s.go}"><div class="pic" style="background-image:${s.photo}">${u.save(k, 20)}</div>${u.t(s.n, 17, { w: 6 })}${u.t(`${s.size} sq.&nbsp;ft., ${s.free.toLowerCase().replace('jan', 'Jan')}`, 14, { c: 'c2' })}${u.t(s.r + ' / month', 16, { h: 1 })}</div>` }
export default {
  id: '28', slug: '28-retrofuturistic', css,
  fonts: [['Righteous', 'righteous-400', '300 900'], ['Lexend', 'lexend']],
  art: { icons: 'line', ill: 'flat', stroke: 2, pal: { k1: '#12363a', k2: '#127177', k3: '#6fb3b0', k4: '#c5e0d8', k5: '#f3ecd8', k6: '#fffaf0', a1: '#f5b83d', a2: '#d59318', a3: '#fbe2a8', r1: '#e4572e', r2: '#b93d18', r3: '#f7c9b9' } },
  parts: { card: 'photo', nav: 'tabs', detail: 'inset', auth: 'art', dash: 'gauge', welcome: 'art' },
  home: u => `<div class="TP orb">${star}<div class="pad"><div class="hbar">${u.place(16)}${u.bell()}</div>${u.t('Space, ready when you are', 30, { h: 1, w: 7, cls: 'ttl' })}${u.search()}</div></div>
    <div class="pad">${u.head('Free now', 'See all', 'S-022', 24)}</div><div class="slide">${['amb', 'red', 'bay'].map(k => screen(u, k)).join('')}</div>
    <div class="pad">${u.head('Choose a type', '', '', 24)}</div><div class="slide atm">${u.kinds.map(([t, i, go]) => `<div class="kn0" data-go="${go}"><i>${u.ill(i, 72, 58)}</i>${u.t(t, 15, { w: 6 })}</div>`).join('')}</div>
    <div class="pad">${u.vis()}${u.head('Free in January', 'Map', 'S-087', 24)}</div><div class="slide">${['gui', 'mad'].map(k => screen(u, k)).join('')}</div>`,
}
