import css from './theme.css?inline'

// 3D: a container yard seen from above. Every type of space is a block you can press.
const box = (x, y, w, d, h, [t, l, r]) => {
  const p = (a, b, c) => `${(196 + (a - b) * 0.866).toFixed(1)} ${(66 + (a + b) * 0.5 - c).toFixed(1)}`
  const X = x + w, Y = y + d, ribs = n => Array.from({ length: n - 1 }, (_, i) => (i + 1) / n)
  return `<path fill="${t}" d="M${p(x, y, h)}L${p(X, y, h)}L${p(X, Y, h)}L${p(x, Y, h)}Z"/><path fill="${l}" d="M${p(x, Y, h)}L${p(X, Y, h)}L${p(X, Y, 0)}L${p(x, Y, 0)}Z"/><path fill="${r}" d="M${p(X, y, h)}L${p(X, Y, h)}L${p(X, Y, 0)}L${p(X, y, 0)}Z"/><path stroke="rgba(0,0,0,.16)" stroke-width="1.5" d="${ribs(6).map(k => `M${p(x + w * k, Y, h - 3)}L${p(x + w * k, Y, 3)}`).join('')}${ribs(4).map(k => `M${p(X, y + d * k, h - 3)}L${p(X, y + d * k, 3)}`).join('')}"/>`
}
const C = { o: ['#ff9a5c', '#ef6c25', '#c94f10'], b: ['#6fa3f2', '#2f6bd0', '#1e4c9c'], y: ['#ffd96b', '#f2b51f', '#c98f06'], t: ['#7fd6c9', '#2ea795', '#1b7b6d'], w: ['#ffffff', '#dbe4f0', '#b7c5d9'], g: ['#c9d5e6', '#c9d5e6', '#c9d5e6'] }
const yard = `<svg class="yrd" viewBox="0 0 393 270" width="100%" aria-hidden="true"><path d="M196 34 392 147 196 262 0 147Z" fill="#d3deec"/>${[[14, 8, 90, 38, 40, 'b'], [14, 8, 90, 38, 0, 'g'], [118, 8, 90, 38, 40, 'o'], [14, 62, 90, 38, 40, 'y'], [118, 62, 90, 38, 78, 'w'], [14, 118, 90, 38, 78, 'o'], [118, 118, 90, 38, 40, 't'], [14, 172, 90, 32, 40, 'b'], [118, 172, 90, 32, 40, 'y']].filter(b => b[4]).map(([x, y, w, d, h, c]) => box(x, y, w, d, h, C[c])).join('')}</svg>`
export default {
  id: '33', slug: '33-3d', css,
  fonts: [['Red Hat Display', 'red-hat-display']],
  art: { icons: 'line', ill: 'flat', stroke: 2.2, pal: { k1: '#14284a', k2: '#2f6bd0', k3: '#8fb2e8', k4: '#cbdaf0', k5: '#e8eff9', k6: '#ffffff', a1: '#ffb01f', a2: '#dd8d00', a3: '#ffe5b0', r1: '#ef6c25', r2: '#c94f10', r3: '#ffd3bb' } },
  parts: { card: 'half', nav: 'block', detail: 'inset', auth: 'art', dash: 'bento', welcome: 'art', sect: 'box', grid: true },
  welcome: () => `<div class="yw0">${yard}</div>`,
  home: u => `<div class="hd3"><div class="pad"><div class="hbar">${u.place(20, 'Spaces near you')}${u.bell()}</div></div>${yard}<div class="pad sr3">${u.search()}</div></div>
    <div class="pad"><div class="blk3">${u.kinds.map(([t, i, go], n) => `<div class="b${n}" data-go="${go}">${u.ic(i, 30)}${u.t(t, 15, { w: 6 })}</div>`).join('')}</div>
      ${u.vis()}${u.head('Near you', 'Map', 'S-087', 20)}<div class="grid0">${u.near({}, ['amb', 'red', 'gui', 'mad'])}</div></div>`,
}
