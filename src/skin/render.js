// Draws one screen in one of the versions.
// A screen is neutral HTML from data/screens.*.json: colours, type and icons are roles, and photos cards,
// the home page, the partner dashboard, icons and drawings are filled in here from the version.
import art from './data/art.json'
import { CARDS, DASH, WELCOME, midCard, mapCard } from './parts.js'
import { navigate } from './navs.js'

const MORE = new Set(['amb_bay', 'padi_ent', 'storage', 'units', 'amb_l', 'gui_l', 'shed_l', 'storage_l'])
let base = '/'
/** Folder that holds kit/ and versions/. */
export const setAssetBase = b => { base = b }
export const asset = n => `${base}${MORE.has(n.replace('.webp', '')) ? 'versions/photos' : 'kit'}/${n}`

// Line pictograms for the versions without coloured drawings (24 grid).
const PICT = {
  warehouse: '<path d="M3 21V9l9-5 9 5v12"/><path d="M7 21v-9h10v9M7 15h10M7 18h10"/>',
  cold: '<path d="M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9"/><path d="M9.500 4.500 12 7l2.500-2.500M9.500 19.500 12 17l2.500 2.500M4 11l3.300-1L6.500 6.500M20 13l-3.300 1 .8 3.500M4 13l3.300 1-.8 3.500M20 11l-3.300-1 .8-3.500"/>',
  office: '<path d="M4 21V4h10v17M14 9h6v12M2.500 21h19"/><path d="M7.500 8h3M7.500 12h3M7.500 16h3M17 13v0M17 17v0"/>',
  parking: '<rect x="3.500" y="3.500" width="17" height="17" rx="3"/><path d="M9.500 17V7.500h3.200a3 3 0 0 1 0 6H9.500"/>',
  shed: '<path d="M3 21V11l5 3v-3l5 3V7h3l1-4h2l1 4v14z"/><path d="M7 17.500h2M12 17.500h2"/>',
  shop: '<path d="M4 10v11h16V10M3 9l1.800-5h14.400L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M9.500 21v-6h5v6"/>',
}
// Which line icon stands in for which drawing.
const ILL_LINE = {
  w_ok: 'warehouse', w_bad: 'warn', w_wait: 'clock', w_pause: 'pause', calendar: 'cal', calok: 'calcheck', calbad: 'calx', calwait: 'cal',
  enquiry: 'send', chat: 'chat', heart: 'heart', lazy: 'user', success: 'checkc', fail: 'alert', warning: 'warn', card: 'wallet', cardok: 'checkc',
  cardbad: 'alert', clipok: 'checkc', clipbad: 'alert', clipwait: 'clock', doc: 'doc', docbad: 'alert', bell: 'bell', pin: 'pin', lock: 'lock', key: 'key',
  otp: 'phone', boost: 'zap', bolt: 'zap', shield: 'shield', b_verified: 'shield', b_income: 'trend', sc_income: 'trend', sc_boost: 'zap', coins: 'wallet',
  camera: 'camera', photos: 'img', nores: 'search', plug: 'zap', globe: 'globe', help: 'help', hourglass: 'hourglass', tag: 'tag', trash: 'trash',
  profile: 'user', boxes: 'box', bigbox: 'box', pallet: 'box', truck: 'truck', dockd: 'dock', door: 'dock', cart: 'box', ruler: 'ruler', forklift: 'forklift', cone: 'warn', all: 'grid',
}
const stroke = (d, size, w, cls = '', x = '') =>
  `<svg class="${cls}" ${x} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="var(--cap,round)" stroke-linejoin="var(--join,round)" aria-hidden="true">${d}</svg>`

const drawn = new Map()
function drawing(v, name) {
  const key = v.id + name
  if (!drawn.has(key)) {
    const pal = v.art.pal
    drawn.set(key, 'data:image/svg+xml,' + encodeURIComponent((art.ill[name] || '').replace(/\{(\w\d)\}/g, (_, r) => pal[r])))
  }
  return drawn.get(key)
}

/** Helpers handed to a version so it can build its own home page. */
export function kit(v, { guest = false } = {}) {
  const w = v.art.stroke || 1.75
  const u = {
    v, guest,
    /** Line icon. */
    ic: (n, s = 24, sw = w) => stroke(PICT[n] || art.line[n], s, sw),
    /** Icon in the version's own icon style. */
    sym: (n, s = 24) => (v.art.icons === 'flat' && art.ic[n] ? `<svg class="ic17" width="${s}" height="${s}" viewBox="0 0 32 32" fill="none" aria-hidden="true">${art.ic[n]}</svg>` : u.ic(n, s)),
    /** Drawing fitted into a box; versions without drawings get a line pictogram. */
    ill: (n, W, H = W) => {
      if (v.art.ill === 'line') return `<span class="pict" style="width:${W}px;height:${H}px">${u.ic(PICT[n] ? n : ILL_LINE[n] || 'box', Math.min(W, H), Math.max(1, w * 24 / Math.min(W, H) * 1.1))}</span>`
      const [x, y, bw, bh] = art.bb[n], k = Math.min(W / bw, H / bh), r = a => a.toFixed(1)
      return `<span class="pict" data-p="${n}" style="width:${W}px;height:${H}px"><img alt="" src="${drawing(v, n)}" style="position:absolute;max-width:none;left:${r((W - bw * k) / 2 - x * k)}px;top:${r(H - bh * k - y * k)}px;width:${r(200 * k)}px;height:${r(200 * k)}px"></span>`
    },
    /** Text in a type step: size, h = heading font, w = weight, c = colour role. */
    t: (text, z, { h = 0, w: wt = h ? 6 : 4, c = '', cls = '', tag = 'span', go = '' } = {}) =>
      `<${tag} class="tx z${z} ${h ? 'fh' : 'fb'} W${wt} ${c} ${cls}"${go ? ` data-go="${go}"` : ''}>${text}</${tag}>`,
    photo: n => `url(${asset(n + '.webp')})`,
    space: k => {
      const s = art.spaces[k], rent = +s.r.replace(/\D/g, ''), per = rent / s.sz
      return {
        ...s, k, size: s.sz.toLocaleString('en-IN'), away: s.km + ' away', near: s.km,
        free: s.av[1] === 'Available now' ? 'Free now' : s.av[1].replace('From', 'Free from'),
        per: '₹' + (Math.abs(per - Math.round(per)) < 0.05 ? Math.round(per) : per.toFixed(1)) + ' per sq.&nbsp;ft.',
        photo: u.photo(art.photo[k] || s.ph), go: { gui: 'S-027G', red: 'S-027R', mad: 'S-027M', bay: 'S-027C' }[k] || 'S-027',
      }
    },
    heart: (on, s = 22) => `<svg class="hrt0 ${on ? 'on' : ''}" width="${s}" height="${s}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.300l-7.600-7.500a4.950 4.950 0 0 1 7-7l.6.6.6-.6a4.950 4.950 0 0 1 7 7z"/></svg>`,
    save: (k, s) => `<span class="hc-s" data-save="${k}">${u.heart(!guest && art.saved.includes(k), s)}</span>`,
    card: (k, o = {}) => CARDS[o.as || v.parts.card](u, u.space(k), { sv: !guest && art.saved.includes(k), boost: art.spaces[k].pro, ...o }),
    /** Small card for a row that slides. */
    mid: k => midCard(u, u.space(k)),
    kinds: [['Warehouse', 'warehouse', 'S-023'], ['Cold storage', 'cold', 'S-022'], ['Office', 'office', 'S-022'], ['Parking', 'parking', 'S-022'], ['Industrial', 'shed', 'S-022'], ['Commercial', 'shop', 'S-022']],
    /** Bell for a person with an account, Log in for a guest. */
    bell: () => (guest ? u.t('Log in', 15, { w: 6, cls: 'lk', go: 'S-003' }) : `<span class="ib18" data-go="S-032" data-label="Notifications">${u.ic('bell', 24)}<i class="bgH"></i></span>`),
    visit: guest ? null : { day: 'Wed', n: 23, date: 'Wed 23 Dec', time: '2:00&nbsp;PM', who: 'Meena', where: 'Guindy Commercial Space', go: 'S-048G' },
    logo: h => logo(h, false),
    /** The next visit, for a person with an account. */
    vis: (cls = '') => (guest ? '' : `<div class="vis0 ${cls}" data-go="S-048G"><span class="dt">${u.t('Wed', 13, { w: 6 })}${u.t('23', 20, { h: 1 })}</span><div class="col f1">${u.t('Visit confirmed', 13, { w: 6 })}${u.t('2:00&nbsp;PM with Meena', 16, { w: 6 })}${u.t('Guindy Commercial Space', 14, { c: 'c2' })}</div>${u.ic('right', 20)}</div>`),
    /** Where the person is searching. */
    place: (z = 17, sub = '') => `<div class="loc0" data-go="S-019"><span class="row g4">${u.t('Ambattur', z, { w: 6, h: z > 17 })}${u.ic('down', 18, 2.2)}</span>${sub ? u.t(sub, 14, { c: 'c2' }) : ''}</div>`,
    search: (label = 'Area, type or landmark', x = '') => `<div class="ws" data-go="S-020">${u.ic('search', 22, 2)}${u.t(label, 16, { c: 'c2', cls: 'f1 ell' })}${x}</div>`,
    head: (title, link = '', go = '', z = 18) => `<div class="sec0">${u.t(title, z, { h: 1 })}${link ? u.t(link, 15, { w: 6, cls: 'lk', go }) : ''}</div>`,
    near: (o = {}, ks = ['amb', 'red', 'gui']) => ks.map(k => u.card(k, o)).join(''),
    map: (h, pins = ['amb', 'red', 'mad', 'gui']) => {
      const at = { red: [96, 24], mad: [292, 34], amb: [76, 58], gui: [252, 82], ora: [60, 88] }
      return `<div class="mp0" style="height:${h}px" data-go="S-087"><svg viewBox="0 0 393 300" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="393" height="300" fill="var(--land)"/><path d="M350 0c26 90 6 190 20 300h30V0z" fill="var(--sf2)"/><g fill="var(--sf2)"><path d="M150 34q34-16 52 8t-16 34-44-4 8-38zM20 214q44-16 60 10t-24 36-54-10 18-36zM250 200h56l-6 40h-44z"/></g><g stroke="var(--sw)" fill="none" stroke-linecap="round"><path d="M-10 190 180 150 330 40M100-10 150 160 90 310M330-10 316 310M-10 90 150 160 330 250" stroke-width="11"/><path d="M40-10 60 130M200-10 230 150 200 310M-10 260 200 230M230 110 330 130" stroke-width="6"/></g></svg>${pins.map((k, i) => { const s = u.space(k); return `<span class="pn0 ${i ? '' : 'on'}" data-go="${s.go}" style="left:${(at[k][0] / 393) * 100}%;top:${at[k][1]}%">${u.t(s.r, 14, { h: 1 })}</span>` }).join('')}</div>`
    },
  }
  return u
}

const LOGO_TEXT = 'M246 112.600H271.500Q272.100 118 275.300 120.900Q278.500 123.800 283.700 123.800Q289.100 123.800 292.100 121.300Q295.200 118.900 295.200 114.500Q295.200 110.900 292.800 108.500Q290.300 106.100 286.700 104.600Q283.200 103 276.600 101.100Q267 98.100 261 95.200Q255 92.200 250.600 86.500Q246.300 80.700 246.300 71.500Q246.300 57.700 256.200 49.900Q266.200 42.200 282.200 42.200Q298.400 42.200 308.400 49.900Q318.400 57.700 319.100 71.600H293.100Q292.800 66.800 289.600 64.100Q286.400 61.400 281.300 61.400Q277 61.400 274.300 63.700Q271.700 66 271.700 70.300Q271.700 75.100 276.100 77.800Q280.600 80.400 290.200 83.500Q299.700 86.700 305.700 89.700Q311.600 92.600 316 98.200Q320.300 103.900 320.300 112.700Q320.300 121.100 316 128Q311.800 134.800 303.600 138.900Q295.500 143 284.400 143Q273.600 143 265.100 139.500Q256.500 136 251.400 129.100Q246.300 122.200 246 112.600ZM383.100 62.600Q392.800 62.600 400.700 67.500Q408.500 72.400 413.100 81.600Q417.600 90.700 417.600 102.700Q417.600 114.800 413.100 124Q408.500 133.200 400.700 138.100Q392.800 143.100 383.100 143.100Q375 143.100 368.800 139.800Q362.500 136.400 359 131.100V179.300H335V63.800H359V74.800Q362.500 69.400 368.700 66Q374.900 62.600 383.100 62.600ZM376 83.500Q368.800 83.500 363.900 88.700Q358.900 93.900 358.900 102.900Q358.900 111.900 363.900 117Q368.800 122.200 376 122.200Q383.100 122.200 388.200 117Q393.200 111.700 393.200 102.700Q393.200 93.800 388.300 88.600Q383.300 83.500 376 83.500ZM460 62.600Q468.300 62.600 474.500 66Q480.700 69.400 484.100 74.800V63.800H508.100V142H484.100V130.900Q480.600 136.400 474.400 139.800Q468.100 143.100 459.900 143.100Q450.300 143.100 442.500 138.100Q434.600 133.200 430.100 124Q425.500 114.800 425.500 102.700Q425.500 90.700 430.100 81.600Q434.600 72.400 442.500 67.500Q450.300 62.600 460 62.600ZM467 83.500Q459.900 83.500 454.900 88.600Q449.900 93.800 449.900 102.700Q449.900 111.700 454.900 117Q459.900 122.200 467 122.200Q474.200 122.200 479.100 117Q484.100 111.900 484.100 102.900Q484.100 93.900 479.100 88.700Q474.200 83.500 467 83.500ZM560 62.600Q574.700 62.600 584.600 70.300Q594.500 78.100 597.600 92.100H572Q568.800 83.100 559.600 83.100Q553 83.100 549 88.200Q545.100 93.300 545.100 102.900Q545.100 112.400 549 117.500Q553 122.600 559.600 122.600Q568.800 122.600 572 113.700H597.600Q594.500 127.400 584.500 135.300Q574.600 143.100 560 143.100Q548.500 143.100 539.600 138.200Q530.700 133.300 525.700 124.200Q520.700 115.100 520.700 102.900Q520.700 90.700 525.700 81.600Q530.700 72.400 539.600 67.500Q548.500 62.600 560 62.600ZM683.700 108.600H629.400Q630 115.900 634.100 119.800Q638.200 123.600 644.300 123.600Q653.200 123.600 656.700 116.100H682.300Q680.300 123.800 675.200 129.900Q670.100 136.100 662.300 139.600Q654.600 143.100 645.100 143.100Q633.600 143.100 624.600 138.200Q615.600 133.300 610.600 124.200Q605.600 115.100 605.600 102.900Q605.600 90.700 610.500 81.600Q615.500 72.400 624.500 67.500Q633.500 62.600 645.100 62.600Q656.500 62.600 665.300 67.400Q674.100 72.200 679.100 81Q684.100 89.800 684.100 101.600Q684.100 105 683.700 108.600ZM659.500 95.300Q659.500 89.100 655.300 85.500Q651.100 81.800 644.800 81.800Q638.800 81.800 634.600 85.300Q630.500 88.900 629.500 95.300ZM720.700 38.200V142H696.700V38.200ZM818 63.800 768.900 179.200H743.100L761.100 139.300L729.200 63.800H756L774.100 112.700L792.100 63.800Z'
function logo(h, partner) {
  return `<span class="logo0"><svg width="${Math.round((h * 824) / 182)}" height="${h}" viewBox="0 0 824 182" role="img" aria-label="Spacely${partner ? ' Partner' : ''}"><path d="M62 22H147L85 114H0Z" fill="var(--logo-a,#E34251)"/><path d="M127 67H192L130 158.500H42L66 123H89Z" fill="var(--logo-b,currentColor)"/><path fill="currentColor" fill-rule="nonzero" d="${LOGO_TEXT}"/></svg></span>`
}

const el = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content }

/** Returns the finished .phone element for a neutral screen. place: { section, guest }, used by some navigation patterns. */
export function draw(v, app, html, place = {}) {
  const root = el(html.replace(/rgba\(32, ?47, ?62,/g, 'rgba(var(--shade),').replace(/@@\/([\w-]+\.\w+)/g, (_, n) => asset(n)).replace(/(#fff|rgb\(255, ?255, ?255\)) (\d+)%/g, 'var(--bg) $2%')).firstElementChild
  const p = v.parts, guest = root.dataset.home === '1' || !!place.guest, u = kit(v, { guest })
  if (p.grid && root.querySelector('.hm-ls [data-card=big]')) root.classList.add('grid2')
  root.classList.add('th' + v.id, 'nav-' + p.nav, 'det-' + p.detail, 'sect-' + (p.sect || 'line'), 'auth-' + p.auth, 'ico-' + v.art.icons, 'ill-' + v.art.ill)
  const each = (q, f) => root.querySelectorAll(q).forEach(f)

  if (root.dataset.home) {
    const old = root.querySelector('.scroll>.hm')
    old.className = 'home home-' + v.slug
    old.innerHTML = v.home(u)
    if (html.includes('sk0')) root.classList.add('skel')
    root.querySelector('.sb')?.classList.replace('sbT', 'sbH')
  }
  if (root.querySelector('.tk19') && DASH[p.dash]) {
    const s = root.querySelector('.scroll')
    s.innerHTML = `<div class="dash dash-${p.dash}">${DASH[p.dash](u, s.querySelector('.TP').outerHTML)}</div>`
  }
  if (root.classList.contains('TP') && root.querySelector(':scope>.panel.pBot .btn') && root.querySelector('[data-ill^=sc_welcome]')) {
    root.classList.add('welcome', 'wel-' + p.welcome)
    root.querySelector('[data-ill^=sc_welcome]').outerHTML = (v.welcome || WELCOME[p.welcome])(u, app)
  }
  if (root.classList.contains('TP') && root.querySelector(':scope>.panel.pTop')) root.classList.add('auth')

  each('[data-card]', e => {
    const d = e.dataset, more = e.innerHTML, o = { sv: !!d.sv, boost: !!d.boost }, s = u.space(d.k)
    e.outerHTML = d.card === 'big' ? CARDS[p.card](u, s, { ...o, more }) : d.card === 'mid' ? midCard(u, s, o) : mapCard(u, s)
  })
  navigate(root, p.nav, u, app, { ...place, guest })
  each('[data-ni]', e => {
    const n = e.dataset.ni, on = e.parentElement.classList.contains('on')
    e.outerHTML = v.art.icons === 'flat' ? u.sym(n, 28) : u.ic(on && !v.art.navLine ? n + 'F' : n, 25)
  })
  each('svg[data-i]', e => {
    const n = e.dataset.i
    if (v.art.icons === 'flat') { e.innerHTML = art.ic[n]; return }
    const size = Math.round(+e.getAttribute('width') * 0.86)
    e.outerHTML = stroke(art.line[n] || PICT[n], size, v.art.stroke || 1.75, 'ic17 ' + (e.classList.contains('off') ? 'off' : ''), `data-i="${n}"`)
  })
  each('img[data-ill]', e => {
    const n = e.dataset.ill
    if (v.art.ill !== 'line') { e.src = drawing(v, n); return }
    if (/^sc_(auth|signup|role|welcome)/.test(n)) { e.remove(); return }
    const box = e.parentElement, W = parseFloat(box.style.width) || 40, H = parseFloat(box.style.height) || 40, s = Math.round(Math.min(W, H) * (Math.min(W, H) > 60 ? 0.62 : 0.78))
    e.outerHTML = `<span class="pict" style="position:absolute;inset:0">${u.ic(PICT[n] ? n : ILL_LINE[n] || 'box', s, Math.max(0.9, (v.art.stroke || 1.75) * 24 / s * (s > 40 ? 1.2 : 1)))}</span>`
  })
  each('[data-logo]', e => {
    // some screens already write "Partner" beside the logo
    if (e.nextElementSibling?.textContent.trim() === 'Partner') e.nextElementSibling.remove()
    e.outerHTML = `<span class="row" style="gap:8px">${logo(+e.dataset.logo, app === 'p')}${app === 'p' ? `<span class="fb W5 logoP" style="font-size:${Math.round(e.dataset.logo * 0.62)}px">Partner</span>` : ''}</span>`
  })
  // inner corners follow the version; circles and pills stay round
  each('[style*="border-radius"]', e => {
    const r = /^(\d+)px$/.exec(e.style.borderRadius), h = parseFloat(e.style.height)
    if (!r || +r[1] < 7 || (h && +r[1] >= h / 2 - 1) || e.closest('.card,.home')) return
    e.style.borderRadius = !h || h > 130 ? 'var(--r-box,var(--r-card))' : 'var(--r-thumb)'
  })
  // boxed sections are kept apart by one gap, so the space some blocks bring for the ruled look goes
  if (root.classList.contains('sect-box')) each('.scroll>.ct.col.g12>*', e => {
    if (!e.previousElementSibling && e.querySelector(':scope>.ch')) e.style.setProperty('margin-top', '12px', 'important') // filter buttons under the tabs
    else if (!e.previousElementSibling || e.matches('.cd,.sq,.row')) e.style.removeProperty('margin-top')
  })
  if (v.dress) v.dress(root, u, app)
  return root
}

/** Makes room for bars that a style drew taller or shorter than the neutral screen. Call after the screen is on the page. */
export function fit(root) {
  const sc = root.querySelector(':scope>.scroll')
  if (sc) {
    const top = root.querySelector(':scope>.ab,:scope>.at16,:scope>.lt16')
    if (top) {
      const d = top.offsetHeight - +top.dataset.h
      if (d) {
        sc.style.setProperty('padding-top', (parseFloat(sc.style.paddingTop) || 0) + d + 'px', 'important')
        const chips = root.querySelector(':scope>.lc16')
        if (chips) chips.style.top = top.offsetHeight + 'px'
      }
    }
    const cta = root.querySelector(':scope>.cta')
    if (cta) sc.style.setProperty('padding-bottom', cta.offsetHeight + 24 + 'px', 'important')
  }
  // result pages: the text scrolls when it would run under the buttons
  if (root.classList.contains('ms19')) {
    const [text, acts] = root.querySelectorAll(':scope>.col')
    if (text && acts && text.offsetTop + text.offsetHeight > acts.offsetTop - 12) {
      text.style.bottom = root.offsetHeight - acts.offsetTop + 12 + 'px'
      text.style.overflowY = 'auto'
      text.classList.add('clipd')
    }
  }
  const panel = root.querySelector(':scope>.panel.pTop')
  if (panel) panel.style.overflowY = 'auto'
}
