// Bento's own small icons. Drawn for small sizes: one ink outline, a white body and one flat colour each.
// MARKS (48 grid) take the place of the big drawings wherever those would be shrunk to an icon.
// FILL (24 grid) is the soft colour inside the line icons that stand beside text.

const C = { i: '#1d2433', w: '#fff', b: '#6aa9e6', p: '#a690e8', y: '#f6c64f', g: '#69c08d', r: '#ee7565', o: '#f4a271', s: '#c6d0de' }
const f = (c, d) => `<path fill="${C[c]}" d="${d}"/>`
const l = d => `<path d="${d}"/>`
const dots = (...p) => `<path stroke-width="4" d="${p.map(([x, y]) => `M${x} ${y}h0`).join('')}"/>`
const ring = (c, x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C[c]}"/>`
const box = (c, x, y, w, h, r = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${C[c]}"/>`

// State shown on the lower right corner of a mark, always with a shape as well as a colour.
const STATE = {
  ok: ['g', 'm32.500 36.500 2.600 2.600 4.800-5.200'],
  wait: ['y', 'M36 31.800v4.700l3 1.800'],
  bad: ['r', 'm33 33.500 6 6M39 33.500l-6 6'],
  pause: ['s', 'M34 33.500v6M38 33.500v6'],
}
const state = k => ring(STATE[k][0], 36, 36.500, 8.500) + l(STATE[k][1])

const cal = box('w', 5, 9, 36, 32, 6) + f('o', 'M5 19v-4a6 6 0 0 1 6-6h24a6 6 0 0 1 6 6v4z') + l('M14.500 5v8M31.500 5v8')
const house = f('w', 'M7 41V21L24 8l17 13v20z') + box('o', 14.500, 25, 19, 16, 1.500) + l('M14.500 30.500h19M14.500 36h19')
const clip = box('w', 8, 8, 30, 35, 5) + box('b', 16, 4, 14, 8.500, 3) + l('M15 20h16M15 27h11')
const page = f('w', 'M12 4h16l11 11v24a5 5 0 0 1-5 5H12a5 5 0 0 1-5-5V9a5 5 0 0 1 5-5z') + f('p', 'M28 4v8a3 3 0 0 0 3 3h8z') + l('M15 23h15M15 30h11')

const MARKS = {
  warehouse: f('w', 'M4 41V19L24 7l20 12v22z') + box('o', 13, 23, 22, 18, 1.500) + l('M13 29h22M13 35h22'),
  cold: box('b', 5, 5, 38, 38, 10) + '<path stroke="#fff" stroke-width="3" d="M24 12v24M13.600 18l20.800 12M34.400 18 13.600 30M20.500 13.500l3.500 3.500 3.500-3.500M20.500 34.500l3.500-3.500 3.500 3.500"/>',
  office: box('p', 26, 18, 16, 24, 2) + box('w', 8, 5, 20, 37, 3) + dots([15, 13], [21, 13], [15, 20.500], [21, 20.500], [15, 28], [21, 28], [35, 26], [35, 33]) + l('M4 42h40M18 42v-6'),
  parking: box('y', 5, 5, 38, 38, 10) + '<path stroke-width="4.200" d="M19 35V14h7a6.500 6.500 0 0 1 0 13h-7"/>',
  shed: f('g', 'M5 42V25l10-8v8l10-8v8h5l1.500-18h6L43 42z') + box('w', 12, 31, 7, 5.500, 1) + box('w', 24, 31, 7, 5.500, 1) + l('M3.500 42h41'),
  shop: box('w', 8, 18, 32, 24, 2) + f('r', 'M10 6h28l5 12a5 5 0 0 1-9.600 1.500 5 5 0 0 1-9.400 0 5 5 0 0 1-9.400 0A5 5 0 0 1 5 18z') + box('y', 26, 29, 8, 13, 1) + box('b', 13, 29, 8, 7, 1),
  pallet: box('o', 14, 5, 20, 15, 2) + box('o', 5, 20, 18.500, 15, 2) + box('o', 24.500, 20, 18.500, 15, 2) + l('M24 5v5M14.500 20v5M33.500 20v5M4 41h40'),
  calendar: cal + dots([14.500, 27], [23, 27], [31.500, 27], [14.500, 34], [23, 34]),
  calok: cal + state('ok'), calwait: cal + state('wait'), calbad: cal + state('bad'),
  w_ok: house + state('ok'), w_wait: house + state('wait'), w_bad: house + state('bad'), w_pause: house + state('pause'),
  clipok: clip + state('ok'), clipwait: clip + state('wait'), clipbad: clip + state('bad'),
  doc: page, docbad: page + state('bad'),
  coins: ring('o', 17, 29, 13) + ring('y', 29, 19, 14) + '<path stroke-width="2.800" d="M24 12.500h10.500M24 18h10.500M25 12.500h2.500a5 5 0 0 1 0 10.500H25l7 5"/>',
  enquiry: f('b', 'M43 5 4.500 19.500 20 27.500 28.500 43z') + l('M43 5 20 27.500'),
  chat: f('p', 'M16 20h21a6 6 0 0 1 6 6v8a6 6 0 0 1-5 5.900V45l-6-5H22a6 6 0 0 1-6-6z') + f('w', 'M11 5h19a6 6 0 0 1 6 6v10a6 6 0 0 1-6 6H17l-7 6v-6.100A6 6 0 0 1 5 21V11a6 6 0 0 1 6-6z') + dots([14, 16], [20.500, 16], [27, 16]),
  photos: box('p', 12, 5, 31, 28, 5) + box('w', 5, 12, 32, 30, 5) + ring('y', 15, 21, 3.200) + l('m6 37 8-7 6 5 7-8 9.500 9'),
  camera: f('p', 'M8 13h6l4-6h12l4 6h6a4 4 0 0 1 4 4v20a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V17a4 4 0 0 1 4-4z') + ring('w', 24, 26, 8) + dots([37.500, 19.500]),
  ruler: f('y', 'M4 33.500 33.500 4 44 14.500 14.500 44z') + l('m12 25.500 4.500 4.500M19 18.500l6 6M26 11.500l4.500 4.500'),
  key: l('m22 26 19-19M33 15l6 6M39.500 8.500l3 3') + ring('y', 15.500, 32.500, 10.500) + ring('w', 15.500, 32.500, 3),
  tag: f('g', 'M25 5h14a4 4 0 0 1 4 4v14L23.500 42.500a4 4 0 0 1-5.700 0L5.500 30.200a4 4 0 0 1 0-5.700z') + ring('w', 34.500, 13.500, 3)+ l('m17 25 9 9'),
  otp: box('w', 11, 4, 26, 40, 6) + box('b', 11, 11, 26, 24, 0) + '<path stroke="#fff" stroke-width="4.500" d="M18 23h0M24 23h0M30 23h0"/>' + l('M22 39.500h4'),
  boost: f('y', 'M27.500 4 8 27.500h13.500L19 44l21-24.500H26z'),
  shield: f('g', 'M24 4 41 10.500v12C41 33 34 40.500 24 44 14 40.500 7 33 7 22.500v-12z') + '<path stroke="#fff" stroke-width="3.600" d="m16.500 23.500 5.500 5.500 10-11"/>',
  b_verified: f('g', 'M24 3.500l5.500 4.200 6.900-.6 2 6.600 5.900 3.600-2.300 6.500 2.300 6.500-5.900 3.600-2 6.600-6.900-.6L24 44.500l-5.500-4.600-6.900.6-2-6.600-5.900-3.600L6 23.800l-2.300-6.500 5.900-3.600 2-6.600 6.900.6z') + '<path stroke="#fff" stroke-width="3.600" d="m16.500 24.500 5.500 5.500 10-11"/>',
  door: box('w', 6, 5, 25, 38, 3) + f('o', 'M6 5l15 6v36L6 43z') + dots([16, 27]) + l('M29 24h15M38.500 18.500 44 24l-5.500 5.500'),
  trash: f('r', 'M10 14h28l-2.500 26a4 4 0 0 1-4 3.500h-15a4 4 0 0 1-4-3.500z') + l('M5 14h38M17 14V6.500h14V14') + '<path stroke="#fff" stroke-width="3" d="M20 22v13M28 22v13"/>',
  profile: f('b', 'M6 43c0-10 7.500-15.500 18-15.500S42 33 42 43z') + ring('w', 24, 14.500, 9.500),
  warning: f('y', 'M20.500 7a4 4 0 0 1 7 0l16 29a4 4 0 0 1-3.500 6H8a4 4 0 0 1-3.500-6z') + '<path stroke-width="3.600" d="M24 18v10M24 35h0"/>',
  pin: f('r', 'M24 45S8 31.500 8 19.500a16 16 0 0 1 32 0C40 31.500 24 45 24 45z') + ring('w', 24, 19.500, 6),
}

const FILL = {
  shield: 'M12 3 4.500 6v5.500c0 4.600 3.200 8.400 7.500 9.500 4.300-1.100 7.500-4.900 7.500-9.500V6z',
  cal: 'M3.500 10h17V7a2 2 0 0 0-2-2h-13a2 2 0 0 0-2 2z', pin: 'M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z',
  zap: 'M13 2 4 14h7l-1 8 9-12h-7z', mail: 'M3.500 6 12 13l8.500-7-1.500-1H5z', cctv: 'M4.500 6.500h9a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z',
  water: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z', fire: 'M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-1.500-2-1.500-3C7 10 6 12.500 6 15a6 6 0 0 0 6 6z',
  dock: 'M7 13h10v8H7z', truck: 'M2 6h11v10H2z', car: 'M5 11h14v5H5z', eye: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', doc: 'M14 3v5h5zM5 11h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z',
  building: 'M5.500 3h13A1.500 1.500 0 0 1 20 4.500V21H4V4.500A1.500 1.500 0 0 1 5.500 3z', edit: 'M4 20h4l9.500-9.500-4-4L4 16z', area: 'M7 7h10v10H7z',
  wa: 'M3.500 20.500 5 16a8.500 8.500 0 1 1 3 3z', globe: 'M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z', help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', history: 'M12 6.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11z',
  img: 'm21 16-5-5-9 9h12a2 2 0 0 0 2-2z', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', bell: 'M6 9a6 6 0 1 1 12 0c0 6 2.500 7.500 2.500 7.500h-17S6 15 6 9z', lock: 'M4.500 10.500h15V19a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z',
  logout: 'M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4z', trash: 'M6 7l1 13h10l1-13z', msg: 'M4 5h16v11H8l-4 4z', chat: 'M20 11.500a8 8 0 0 1-11.600 7.100L4 20l1.400-4.200A8 8 0 1 1 20 11.500z',
  checkc: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', camera: 'M12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', wallet: 'M3 10h18v7.500a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 17.500z',
  thumb: 'M7 10v11H4V10z', hourglass: 'M7 21c0-3.500 5-5 5-7 0 2 5 3.500 5 7zM7.500 5.500h9C15.500 8 12 9 12 10.500 12 9 8.500 8 7.500 5.500z', briefcase: 'M3 13h18v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2z',
  target: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', copy: 'M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z', share: 'M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6z',
  ruler: 'M3 16.500 16.500 3 21 7.500 7.500 21z', calcheck: 'M3.500 10h17V7a2 2 0 0 0-2-2h-13a2 2 0 0 0-2 2z', phone: 'M5 4h3.500l1.500 4.500-2 1.500a11 11 0 0 0 6 6l1.500-2 4.500 1.500V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
}
// Drawn again for this version: the first shapes were too thin or too busy at 24 px.
const LINE = {
  stats: '<path d="M3 21h18"/><rect x="4.500" y="12" width="4" height="9" rx="1"/><rect x="10" y="4" width="4" height="17" rx="1"/><rect x="15.500" y="8.500" width="4" height="12.500" rx="1"/>',
  area: '<rect x="7" y="7" width="10" height="10" rx="1.500"/><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>',
  car: '<path d="m5 11 1.700-4.600A2 2 0 0 1 8.600 5h6.800a2 2 0 0 1 1.900 1.400L19 11"/><path d="M5 11h14a2 2 0 0 1 2 2v4H3v-4a2 2 0 0 1 2-2zM5 17v2.500M19 17v2.500M7 14h1M16 14h1"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7.500 3v3.500L12 12l4.500-5.500V3M7.500 21v-3.500L12 12l4.500 5.500V21"/>',
  building: '<path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M2.500 21h19M10 21v-4h4v4"/><path d="M8.500 7.500h1M14.500 7.500h1M8.500 12h1M14.500 12h1"/>',
}
FILL.stats = 'M10 4h4v17h-4z'
FILL.car = 'M5 11h14a2 2 0 0 1 2 2v4H3v-4a2 2 0 0 1 2-2z'
FILL.hourglass = 'M7.500 21v-3.500L12 12l4.500 5.500V21z'

// The few icons whose colour helps to tell them apart.
const TINT = { water: '#b5d6f5', fire: '#f8b4aa', zap: '#fbdf8c', shield: '#bfe3cb', checkc: '#bfe3cb', trash: '#f8b4aa', ban: '#f8b4aa', wa: '#bfe3cb' }

export const mark = (n, s) => `<svg class="mk" width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" stroke="${C.i}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MARKS[n]}</svg>`

const node = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild }

export function dress(root, u) {
  // big drawings that were shrunk to the size of an icon
  root.querySelectorAll('img[data-ill]').forEach(e => {
    const b = e.parentElement, W = parseFloat(b.style.width), H = parseFloat(b.style.height), n = e.dataset.ill
    if (!MARKS[n] || !(W <= 90 && H <= 90)) return
    const s = Math.round(Math.min(56, Math.max(32, Math.min(W, H) * 1.08)))
    const m = node(mark(n, s))
    m.style.cssText = `position:absolute;left:${(W - s) / 2}px;top:${(H - s) / 2}px`
    e.replaceWith(m)
  })
  root.querySelectorAll('.pict[data-p]').forEach(e => { if (MARKS[e.dataset.p] && parseFloat(e.style.width) <= 90) e.outerHTML = mark(e.dataset.p, 52) })
  // two row icons came as pictures with the colour moved off the outline
  root.querySelectorAll('svg>g[fill="var(--acc)"]').forEach(g => {
    const n = g.innerHTML.includes('<rect') ? 'calcheck' : 'ruler'
    g.parentElement.outerHTML = u.ic(n, 24).replace('<svg class=""', `<svg data-i="${n}" class="ic17"`)
  })
  root.querySelectorAll('svg[data-i]').forEach(e => {
    const n = e.dataset.i
    if (LINE[n]) e.innerHTML = LINE[n]
    const s = +e.getAttribute('width')
    if (s < 22 && e.closest('.ib,.ib18,.sq,.rd') && !e.closest('.btn')) { e.setAttribute('width', 22); e.setAttribute('height', 22) }
    const none = e.parentElement.textContent.includes('Not available')
    if (FILL[n] && !none && !e.closest('.btn,.off')) e.insertAdjacentHTML('afterbegin', `<path class="i2"${TINT[n] ? ` style="--i2:${TINT[n]}"` : ''} d="${FILL[n]}"/>`)
  })
}
