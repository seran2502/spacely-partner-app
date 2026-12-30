// Draws one screen.
// A screen is neutral HTML from data/screens.json: colours, type and icons are roles, and photo cards,
// the home page, the partner dashboard, icons and drawings are filled in here from the design.
import art from './data/art.json'
import { bigCard, dashboard, welcome, midCard, mapCard } from './parts.js'
import { PAGE_OF } from '../flow/spaces.js'
import { pageOfKind } from '../flow/results.js'
import design from '../design/index.js'
import { mark } from '../design/icons.js'

let base = '/'
/** Folder that holds photos/ and fonts/. */
export const setAssetBase = b => { base = b }
export const asset = n => `${base}photos/${n}`

const stroke = (d, size, w, cls = '', x = '') =>
  `<svg class="${cls}" ${x} width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="var(--cap,round)" stroke-linejoin="var(--join,round)" aria-hidden="true">${d}</svg>`

/** Helpers that the home page and the shared pieces are built with. */
export function kit({ guest = false, my = null } = {}) {
  my ||= { saved: guest ? [] : art.saved, area: 'Ambattur', km: {}, top: 'amb', near: ['red', 'gui', 'mad'], unread: true, visit: null }
  const u = {
    guest, my,
    /** Line icon. */
    ic: (n, s = 24, sw = 2) => stroke(art.line[n], s, sw),
    mark,
    /** Text in a type step: size, h = heading font, w = weight, c = colour role. */
    t: (text, z, { h = 0, w: wt = h ? 6 : 4, c = '', cls = '', tag = 'span', go = '' } = {}) =>
      `<${tag} class="tx z${z} ${h ? 'fh' : 'fb'} W${wt} ${c} ${cls}"${go ? ` data-go="${go}"` : ''}>${text}</${tag}>`,
    photo: n => `url(${asset(n + '.webp')})`,
    space: k => {
      const s = art.spaces[k], rent = +s.r.replace(/\D/g, ''), per = rent / s.sz
      return {
        ...s, k, size: s.sz.toLocaleString('en-IN'), away: (my.km?.[k] || s.km) + ' away', near: my.km?.[k] || s.km,
        free: s.av[1] === 'Available now' ? 'Free now' : s.av[1].replace('From', 'Free from'),
        per: '₹' + (Math.abs(per - Math.round(per)) < 0.05 ? Math.round(per) : per.toFixed(1)) + ' per sq.&nbsp;ft.',
        photo: u.photo(art.photo[k] || s.ph), go: PAGE_OF[k] || PAGE_OF.amb,
      }
    },
    heart: (on, s = 22) => `<svg class="hrt0 ${on ? 'on' : ''}" width="${s}" height="${s}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.300l-7.600-7.500a4.950 4.950 0 0 1 7-7l.6.6.6-.6a4.950 4.950 0 0 1 7 7z"/></svg>`,
    save: (k, s) => `<span class="hc-s" data-save="${k}">${u.heart(!guest && my.saved.includes(k), s)}</span>`,
    card: (k, o = {}) => bigCard(u, u.space(k), { sv: !guest && my.saved.includes(k), boost: art.spaces[k].pro, ...o }),
    /** Small card for a row that slides. */
    mid: k => midCard(u, u.space(k)),
    kinds: [['Warehouse', 'warehouse'], ['Cold storage', 'cold'], ['Office', 'office'], ['Parking', 'parking'], ['Industrial', 'shed'], ['Commercial', 'shop']].map(k => [...k, pageOfKind(k[0])]),
    /** Bell for a person with an account, Log in for a guest. */
    bell: () => (guest ? u.t('Log in', 15, { w: 6, cls: 'lk', go: 'S-003' }) : `<span class="ib18" data-go="S-032" data-label="Notifications">${u.ic('bell', 24)}${my.unread ? '<i class="bgH"></i>' : ''}</span>`),
    /** The next visit, for a person with an account. */
    vis: (cls = '') => (guest ? '' : my.visit ? `<div class="vis0 ${cls}"><span class="dt">${u.t(my.visit.wd, 13, { w: 6 })}${u.t(my.visit.day, 20, { h: 1 })}</span><div class="col f1">${u.t(my.visit.title, 13, { w: 6 })}${u.t(my.visit.line.replace(/ ([AP]M)/, '&nbsp;$1'), 16, { w: 6 })}${u.t(my.visit.where, 14, { c: 'c2' })}</div>${u.ic('right', 20)}</div>` : `<div class="vis0 ${cls}" data-go="S-022"><div class="col f1">${u.t('No visit planned', 16, { w: 6 })}${u.t('Find a space and request a visit', 14, { c: 'c2' })}</div>${u.ic('right', 20)}</div>`),
    /** Where the person is searching. */
    place: (z = 17, sub = '') => `<div class="loc0" data-go="S-019"><span class="row g4">${u.t(my.area, z, { w: 6, h: z > 17 })}${u.ic('down', 18, 2.2)}</span>${sub ? u.t(sub, 14, { c: 'c2' }) : ''}</div>`,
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

const el = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content }

/** Returns the finished .phone element for a neutral screen. */
export function draw(app, html, { guest: signedOut = false, my = null } = {}) {
  const root = el(html.replace(/rgba\(32, ?47, ?62,/g, 'rgba(var(--shade),').replace(/@@\/([\w-]+\.\w+)/g, (_, n) => asset(n)).replace(/(#fff|rgb\(255, ?255, ?255\)) (\d+)%/g, 'var(--bg) $2%')).firstElementChild
  const guest = root.dataset.home === '1' || !!signedOut, u = kit({ guest, my })
  root.classList.add('spacely')
  const each = (q, f) => root.querySelectorAll(q).forEach(f)

  if (root.dataset.home) {
    const old = root.querySelector('.scroll>.hm')
    old.className = 'home'
    old.innerHTML = design.home(u)
    if (html.includes('sk0')) root.classList.add('skel')
  }
  if (root.querySelector('.tk19')) {
    const s = root.querySelector('.scroll')
    s.innerHTML = `<div class="dash">${dashboard(u, s.querySelector('.TP').outerHTML)}</div>`
  }
  if (root.classList.contains('TP') && root.querySelector(':scope>.panel.pBot .btn') && root.querySelector('[data-ill^=sc_welcome]')) {
    root.classList.add('welcome')
    root.querySelector('[data-ill^=sc_welcome]').outerHTML = welcome(u, app)
  }
  if (root.classList.contains('TP') && root.querySelector(':scope>.panel.pTop')) root.classList.add('auth')

  each('[data-card]', e => {
    const d = e.dataset, more = e.innerHTML, o = { sv: !!d.sv, boost: !!d.boost }, s = u.space(d.k)
    e.outerHTML = d.card === 'big' ? bigCard(u, s, { ...o, more }) : d.card === 'mid' ? midCard(u, s, o) : mapCard(u, s)
  })
  each('[data-ni]', e => {
    const n = e.dataset.ni, on = e.parentElement.classList.contains('on')
    e.outerHTML = u.ic(on ? n + 'F' : n, 25)
  })
  each('svg[data-i]', e => {
    const n = e.dataset.i, size = Math.round(+e.getAttribute('width') * 0.86)
    e.outerHTML = stroke(art.line[n], size, 2, 'ic17 ' + (e.classList.contains('off') ? 'off' : ''), `data-i="${n}"`)
  })
  // the logo stands on the first two pages only
  each('[data-logo]', e => {
    if (e.nextElementSibling?.textContent.trim() === 'Partner') e.nextElementSibling.remove()
    e.outerHTML = `<span class="row" style="gap:8px">${design.logo(Math.round(+e.dataset.logo * 4.53))}${app === 'p' ? `<span class="fb W5 logoP" style="font-size:${Math.round(e.dataset.logo * 0.62)}px">Partner</span>` : ''}</span>`
  })
  // inner corners follow the design; circles and pills stay round
  each('[style*="border-radius"]', e => {
    const r = /^(\d+)px$/.exec(e.style.borderRadius), h = parseFloat(e.style.height)
    if (!r || +r[1] < 7 || (h && +r[1] >= h / 2 - 1) || e.closest('.card,.home')) return
    e.style.borderRadius = !h || h > 130 ? 'var(--r-box,var(--r-card))' : 'var(--r-thumb)'
  })
  // boxed sections are kept apart by one gap, so the space some blocks bring for the ruled look goes
  each('.scroll>.ct.col.g12>*', e => {
    if (!e.previousElementSibling && e.querySelector(':scope>.ch')) e.style.setProperty('margin-top', '12px', 'important') // filter buttons under the tabs
    else if (!e.previousElementSibling || e.matches('.cd,.sq,.row')) e.style.removeProperty('margin-top')
  })
  design.dress(root, u)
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
