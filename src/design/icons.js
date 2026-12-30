// The icons and drawings of the design, taken from the Figma file.
//   mark      small coloured icon (48 grid)
//   drawing   larger picture for result pages, headings and scenes
//   TINT      soft colour inside the line icons that stand beside text
//   SIGN      the sign inside the round part of a badge
import ART from './drawings.json'

// the kinds of space have one picture for every size
const KINDS = new Set(['warehouse', 'cold', 'office', 'parking', 'shed', 'shop', 'pallet'])

const uri = new Map()
function source(key, w, h, svg) {
  if (!uri.has(key)) uri.set(key, 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none">${svg}</svg>`))
  return uri.get(key)
}
const picture = (key, [w, h, svg], W, H, cls = 'mk') => `<img class="${cls}" alt="" draggable="false" src="${source(key, w, h, svg)}" style="width:${W}px;height:${H}px">`

export const hasMark = n => n in ART.mark
export const mark = (n, s) => picture('m-' + n, [48, 48, ART.mark[n]], s, s)
export const logo = w => picture('logo', ART.logo, w, Math.round((w * ART.logo[1]) / ART.logo[0]), 'lg0')
/** A drawing fitted into a box, standing on its lower edge. */
export function drawing(n, W, H = W) {
  const [w, h] = ART.drawing[n], k = Math.min(W / w, H / h)
  return picture('d-' + n, ART.drawing[n], +(w * k).toFixed(1), +(h * k).toFixed(1), 'dr')
}

const FILL = {
  shield: 'M12 3 4.500 6v5.500c0 4.600 3.200 8.400 7.500 9.500 4.300-1.100 7.500-4.900 7.500-9.500V6z',
  cal: 'M3.500 10h17V7a2 2 0 0 0-2-2h-13a2 2 0 0 0-2 2z', pin: 'M12 21s-7-6.200-7-11.500a7 7 0 0 1 14 0C19 14.800 12 21 12 21z',
  zap: 'M13 2 4 14h7l-1 8 9-12h-7z', mail: 'M3.500 6 12 13l8.500-7-1.500-1H5z', cctv: 'M4.500 6.500h9a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2z',
  water: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z', fire: 'M12 21a6 6 0 0 0 6-6c0-4-3-6-4-10-2 2-3 4-3 6-1-1-1.500-2-1.500-3C7 10 6 12.500 6 15a6 6 0 0 0 6 6z',
  dock: 'M7 13h10v8H7z', truck: 'M2 6h11v10H2z', eye: 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', doc: 'M14 3v5h5zM5 11h14v8a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2z',
  building: 'M5.500 3h13A1.500 1.500 0 0 1 20 4.500V21H4V4.500A1.500 1.500 0 0 1 5.500 3z', edit: 'M4 20h4l9.500-9.500-4-4L4 16z', area: 'M7 7h10v10H7z',
  wa: 'M3.500 20.500 5 16a8.500 8.500 0 1 1 3 3z', globe: 'M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18z', help: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', history: 'M12 6.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11z',
  img: 'm21 16-5-5-9 9h12a2 2 0 0 0 2-2z', user: 'M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', bell: 'M6 9a6 6 0 1 1 12 0c0 6 2.500 7.500 2.500 7.500h-17S6 15 6 9z', lock: 'M4.500 10.500h15V19a2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z',
  logout: 'M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4z', trash: 'M6 7l1 13h10l1-13z', msg: 'M4 5h16v11H8l-4 4z', chat: 'M20 11.500a8 8 0 0 1-11.600 7.100L4 20l1.400-4.200A8 8 0 1 1 20 11.500z',
  checkc: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', clock: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z', camera: 'M12 10a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z', wallet: 'M3 10h18v7.500a2.500 2.500 0 0 1-2.500 2.500h-13A2.500 2.500 0 0 1 3 17.500z',
  thumb: 'M7 10v11H4V10z', briefcase: 'M3 13h18v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z', receipt: 'M6 3h12v18l-3-2-3 2-3-2-3 2z',
  target: 'M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', copy: 'M10 8h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z', share: 'M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6z',
  ruler: 'M3 16.500 16.500 3 21 7.500 7.500 21z', calcheck: 'M3.500 10h17V7a2 2 0 0 0-2-2h-13a2 2 0 0 0-2 2z', phone: 'M5 4h3.500l1.500 4.500-2 1.500a11 11 0 0 0 6 6l1.500-2 4.500 1.500V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  stats: 'M10 4h4v17h-4z', car: 'M5 11h14a2 2 0 0 1 2 2v4H3v-4a2 2 0 0 1 2-2z', hourglass: 'M7.500 21v-3.500L12 12l4.500 5.500V21z',
}
const TINT = { water: '#ffdda6', fire: '#fbc38c', zap: '#ffe2a6', shield: '#ffe7bf', checkc: '#ffe7bf', trash: '#fbc38c', ban: '#fbc38c', wa: '#ffe7bf' }

// Line icons drawn again for this design: the first shapes were too thin or too busy at 24 px.
const LINE = {
  stats: '<path d="M3 21h18"/><rect x="4.500" y="12" width="4" height="9" rx="1"/><rect x="10" y="4" width="4" height="17" rx="1"/><rect x="15.500" y="8.500" width="4" height="12.500" rx="1"/>',
  area: '<rect x="7" y="7" width="10" height="10" rx="1.500"/><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>',
  car: '<path d="m5 11 1.700-4.600A2 2 0 0 1 8.600 5h6.800a2 2 0 0 1 1.900 1.400L19 11"/><path d="M5 11h14a2 2 0 0 1 2 2v4H3v-4a2 2 0 0 1 2-2zM5 17v2.500M19 17v2.500M7 14h1M16 14h1"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7.500 3v3.500L12 12l4.500-5.500V3M7.500 21v-3.500L12 12l4.500 5.500V21"/>',
  building: '<path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M2.500 21h19M10 21v-4h4v4"/><path d="M8.500 7.500h1M14.500 7.500h1M8.500 12h1M14.500 12h1"/>',
}

// Signs of the badges (10 grid).
const SIGN = {
  tick: '<path d="m2 5.300 2 2 4-4.400"/>',
  bang: '<path d="M5 1.900v3.600M5 8h0"/>',
  cross: '<path d="m2.500 2.500 5 5M7.500 2.500l-5 5"/>',
  mail: '<rect x="1.400" y="2.200" width="7.200" height="5.600" rx="1.200" fill="currentColor" stroke="none"/><path d="m2.300 3.500 2.700 2 2.700-2" stroke="#ececec" stroke-width=".9"/>',
  cal: '<rect x="1.500" y="1.900" width="7" height="6.600" rx="1.300" fill="currentColor" stroke="none"/><path d="M1.700 4.300h6.600" stroke="#ececec" stroke-width=".9"/><path d="M3.300 1.200v1.300M6.700 1.200v1.300" stroke-width="1"/>',
  clock: '<circle cx="5" cy="5" r="4"/><path d="M5 2.800V5l1.500 1"/>',
  pause: '<path d="M3.500 2.500v5M6.500 2.500v5"/>',
  dot: '<circle cx="5" cy="5" r="2.600" fill="currentColor" stroke="none"/>',
  minus: '<path d="M2.300 5h5.400"/>',
  pencil: '<path d="M1.700 8.300l.5-2.100 4.300-4.300 1.600 1.600-4.300 4.300z" fill="currentColor" stroke="none"/>',
  bolt: '<path d="M5.800.9 2.100 5.600h2.500l-.5 3.500 3.800-4.800H5.400z" fill="currentColor" stroke="none"/>',
  star: '<path d="m5 1.200 1.200 2.500 2.700.4-2 1.900.5 2.700L5 7.400 2.600 8.700l.5-2.700-2-1.900 2.700-.4z" fill="currentColor" stroke="none"/>',
}
const KIND = [
  [/^Boosted/, 'bolt', 'quiet'], [/^Cover/, 'star', 'quiet'], [/^(Verified|Phone and email)/, 'tick', 'quiet'], [/^Paused/, 'pause', 'quiet'], [/^(Closed|Cancelled|Didn)/, 'cross', 'quiet'],
  [/^Needs changes/, 'bang', 'bad'], [/^Not paid/, 'bang', 'bad'], [/^(Rejected|Failed)/, 'cross', 'bad'], [/^New$/, 'mail', 'good'], [/^Live/, 'dot', 'good'],
  [/^Draft/, 'pencil', 'plain'], [/^Not added/, 'minus', 'plain'], [/^(Warning|No connection)/, 'bang', 'wait'], [/^(Wants a visit|New time|From|Rescheduled)/, 'cal', 'wait'],
]
SIGN.photo = '<rect x="1" y="1.500" width="8" height="7" rx="1.500"/><path d="m2.500 7.800 2-2.300 1.300 1.400 1-1 1.600 1.900"/>'
export const signOf = n => `<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="${/clock|photo/.test(n) ? 1.1 : 1.4}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SIGN[n]}</svg>`
/** A badge is a soft pill with a plain sign in the colour of its words. */
export function badge(e) {
  const text = e.textContent.trim(), good = /\bsb-(ok|in)\b/.test(e.className)
  const [, sign, tone] = KIND.find(([r]) => r.test(text)) || [0, good ? 'tick' : 'clock', good ? 'good' : 'wait']
  e.classList.add('bd-' + tone)
  e.querySelector('.bi').innerHTML = signOf(sign)
}

const node = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild }

/** Last step of drawing a screen: puts in the icons, drawings, badges and round letter tiles. */
export function dress(root, u) {
  const codeEnded = root.textContent.includes('expired')
  root.querySelectorAll('img[data-ill]').forEach(e => {
    const b = e.parentElement, n = e.dataset.ill, W = parseFloat(b.style.width), H = parseFloat(b.style.height)
    if (n.startsWith('sc_')) { e.src = node(drawing(n, 393)).src; return }
    // the width is left open where a tile stretches: the picture stands in its middle
    const large = W > 90 || H > 90 || (W && !hasMark(n))
    if (large) {
      const name = n === 'hourglass' && codeEnded ? 'expired' : n === 'chat' ? 'mobile' : n
      const m = node(ART.drawing[name] && !KINDS.has(n) ? drawing(name, W, H) : mark(n, Math.min(W, H)))
      m.style.cssText += `position:absolute;left:${(W - parseFloat(m.style.width)) / 2}px;bottom:0`
      e.replaceWith(m)
    } else if (hasMark(n)) {
      const s = Math.round(Math.min(56, Math.max(32, Math.min(W || 90, H || 90) * 1.08))), m = node(mark(n, s))
      m.style.cssText += `position:absolute;left:${W ? (W - s) / 2 + 'px' : `calc(50% - ${s / 2}px)`};top:${((H || s) - s) / 2}px`
      e.replaceWith(m)
    }
  })
  root.querySelectorAll('.badge').forEach(badge)
  // two row icons came as pictures with the colour moved off the outline
  root.querySelectorAll('svg>g[fill="var(--acc)"]').forEach(g => {
    const n = g.innerHTML.includes('<rect') ? 'calcheck' : 'ruler'
    g.parentElement.outerHTML = u.ic(n, 24).replace('<svg class=""', `<svg data-i="${n}" class="ic17"`)
  })
  root.querySelectorAll('svg[data-i]').forEach(e => {
    const n = e.dataset.i, s = +e.getAttribute('width')
    if (LINE[n]) e.innerHTML = LINE[n]
    if (s < 22 && e.closest('.ib,.ib18,.sq,.rd') && !e.closest('.btn')) { e.setAttribute('width', 22); e.setAttribute('height', 22) }
    const none = e.parentElement.textContent.includes('Not available')
    if (FILL[n] && !none && !e.closest('.btn,.off')) e.insertAdjacentHTML('afterbegin', `<path class="i2"${TINT[n] ? ` style="--i2:${TINT[n]}"` : ''} d="${FILL[n]}"/>`)
  })
  // the two ways to get a code have a drawing of their own
  if (/Where should we send your code/.test(root.textContent)) root.querySelectorAll('.sq.row>.sq svg[data-i]').forEach(e => { e.outerHTML = drawing(e.dataset.i === 'mail' ? 'email' : 'sms', 30) })
  // languages: a letter in soft circles, with a ring round the chosen one
  root.querySelectorAll('.cd.row>.sq:first-child').forEach(e => {
    if (e.children.length || !e.parentElement.querySelector(':scope>.radio')) return
    e.className = 'lng' + (e.parentElement.querySelector(':scope>.radio.on') ? ' on' : '')
    e.style.cssText = ''
    e.innerHTML = `<span>${e.textContent}</span>`
  })
}
