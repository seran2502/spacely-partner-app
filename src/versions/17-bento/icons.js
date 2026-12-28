// Bento's own icons: one ink line, no colour inside. The same set is used in the Figma file.
import MARKS from './line-icons.json' // 48 grid, name to SVG markup

// Drawn again for this version: the first shapes were too thin or too busy at 24 px.
const LINE = {
  stats: '<path d="M3 21h18"/><rect x="4.500" y="12" width="4" height="9" rx="1"/><rect x="10" y="4" width="4" height="17" rx="1"/><rect x="15.500" y="8.500" width="4" height="12.500" rx="1"/>',
  area: '<rect x="7" y="7" width="10" height="10" rx="1.500"/><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/>',
  car: '<path d="m5 11 1.700-4.600A2 2 0 0 1 8.600 5h6.800a2 2 0 0 1 1.900 1.400L19 11"/><path d="M5 11h14a2 2 0 0 1 2 2v4H3v-4a2 2 0 0 1 2-2zM5 17v2.500M19 17v2.500M7 14h1M16 14h1"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7.500 3v3.500L12 12l4.500-5.500V3M7.500 21v-3.500L12 12l4.500 5.500V21"/>',
  building: '<path d="M4 21V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v16M2.500 21h19M10 21v-4h4v4"/><path d="M8.500 7.500h1M14.500 7.500h1M8.500 12h1M14.500 12h1"/>',
}

/** The line looks equally heavy at every size: 2 px on small icons, 3 px on the large ones. */
const weight = s => (s <= 40 ? 2 : s <= 60 ? 2.2 : 3)
export const mark = (n, s) => `<svg class="mk" width="${s}" height="${s}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="${+((weight(s) * 48) / s).toFixed(2)}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${MARKS[n]}</svg>`

// Drawings that show the same thing under another name.
const SAME = { fail: 'warning', sc_income: 'coins', boost: 'rocket' }
const ART = 72 // on result and empty pages
const ART_TOP = 88 // in the coloured top of the code and password pages
const ART_PAGE = 120 // the pin that fills the location page
const ART_BESIDE = 64 // beside a heading or in a dialog

const node = html => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstElementChild }

export function dress(root, u) {
  root.querySelectorAll('img[data-ill]').forEach(e => {
    const b = e.parentElement, W = parseFloat(b.style.width), H = parseFloat(b.style.height), n = e.dataset.ill
    const large = W > 90 || H > 90
    // the small calendar only stands for a confirmed visit
    let name = n === 'calendar' && W < 40 ? 'calok' : large && SAME[n] || (n === 'fail' ? 'warning' : n)
    if (n === 'profile' && W > 130) name = 'idcard'
    if (n === 'lazy') name = W > 120 ? 'clip' : 'heart'
    if (!MARKS[name] || !W) return
    if (!large) {
      const s = Math.round(Math.min(56, Math.max(32, Math.min(W, H) * 1.08)))
      const m = node(mark(name, s))
      m.style.cssText = `position:absolute;left:${(W - s) / 2}px;top:${(H - s) / 2}px`
      e.replaceWith(m)
      return
    }
    const wrap = b.parentElement, onTop = wrap.style.position === 'absolute', s = W > 200 ? ART_PAGE : H < 100 && W < 90 ? 56 : onTop ? ART_TOP : wrap.matches('.row') ? ART_BESIDE : ART
    b.style.width = b.style.height = s + 'px'
    if (!onTop && wrap.childElementCount === 1 && wrap.style.height) wrap.style.width = wrap.style.height = s + 'px'
    e.replaceWith(node(mark(name, s)))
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
  })
}
