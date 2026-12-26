// What both designs share when a person moves around: the way back, the way Home and the photos of a space.
import { PHOTOS, SPACE_OF, PAGE_OF, follows, isSpacePage, nameOf } from './spaces.js'

const HOME = '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v11h14V9"/><path d="M10 20v-6h4v6"/>'
const BACK = '<path d="M19 12H5M11 6l-6 6 6 6"/>'
const svg = (d, s = 22) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches

// ---------- the way back
/** While one of these is open its steps are visited again on purpose. */
const REVISITS = new Set(['P-041', 'P-050'])
/** Puts a screen on the way back. A screen that is already there is returned to, so nobody goes round in a circle. */
export function push(stack, id) {
  const at = REVISITS.has(stack[stack.length - 1]) ? -1 : stack.lastIndexOf(id)
  if (at >= 0) stack.length = at
  stack.push(id)
}
const MEMBER = { 'S-014': 'S-018', 'S-015': 'S-053', 'S-016': 'S-060' }
/** The way back a guest had before the log-in question, with the member's own tabs. */
export function beforeLogin(stack) {
  const at = stack.indexOf('S-017')
  return at > 0 ? stack.slice(0, at).map(id => MEMBER[id] || id) : null
}
/** The space the open screen is about: the page itself, or the space chosen before it. */
export function spaceAt(id, before) {
  return SPACE_OF[id] || (follows(id) ? before : '') || ''
}
/** Back to the page of the space, from anywhere after it. */
export function toSpace(stack, space) {
  const at = stack.findLastIndex(isSpacePage)
  if (at >= 0) stack.length = at + 1
  else stack.splice(-1, 1, PAGE_OF[space] || PAGE_OF.amb)
  return stack[stack.length - 1]
}
const WAIT = /^(S-001|S-069|P-001|P-085|splash)$/
/** The way back brought over from another design, without the screens this one does not have. */
export const carry = (trail, has) => (trail || []).filter(id => has(id) && !WAIT.test(id))
/** Before logging in there is no Home to go to. */
export const signedOut = id => /^(S-00\d|S-01[0-3]|S-08[1-6]|P-00\d|P-01[0-6]|splash)$/.test(id)

// ---------- the Home button and the bar that stays
// Pages of a space, a listing, an enquiry, a visit, a chat or a result. Forms and steps keep only Back, so typed words are not lost.
const WITH_HOME = /^(S-02[37]\w?|S-024|S-03[1-36-9]|S-04[0134]b?|S-046|S-048\w?|S-05[0-2]|S-088|S-09[34]|P-02[01]|P-04[24-7]A?|P-049|P-054|P-059K?|P-062|P-06[56]|P-07[01][bc]?|P-088|P-09[3-9]|P-10[0-3])$/

function homeButton(like) {
  const b = document.createElement('div')
  b.className = like ? like.className : 'ib'
  b.style.cssText = like ? like.style.cssText : ''
  b.style.margin = '0'
  b.classList.add('fl-home')
  b.dataset.tohome = '1'
  b.tabIndex = 0
  b.setAttribute('role', 'button')
  b.setAttribute('aria-label', 'Go to Home')
  b.innerHTML = svg(HOME)
  return b
}
const isBack = e => /M19 12H5|M18 6 ?L? ?6 18|M6 6l12 12/.test(e.innerHTML)

/** Adds Home beside Back, and a bar with both that appears once they have scrolled away. */
export function addWayBack(phone, id, title) {
  if (signedOut(id) || phone.querySelector('.dim,.hm-dim')) return
  const back = [...phone.querySelectorAll('.ib,.ib18,.rd,.hl-b')].find(e => isBack(e) && !e.closest('.toast,.tst,.cta,.sheet'))
  const nav = [...phone.querySelectorAll('.nav')].some(n => n.offsetHeight)
  let pair = back
  if (WITH_HOME.test(id) && !nav) {
    if (back) {
      const home = homeButton(back)
      if (back.parentElement.matches('.sp')) {
        // spread-out rows: the two stay together on the left
        pair = document.createElement('div')
        pair.className = 'fl-pair'
        if (!back.matches('.rd,.float')) pair.style.gap = '0'
        back.replaceWith(pair)
        pair.append(back, home)
      } else back.after(home)
    } else {
      pair = homeButton(null)
      pair.classList.add('fl-solo')
      phone.append(pair)
    }
  }
  const scroll = phone.querySelector('.scroll')
  if (!back || !scroll || !scroll.contains(back) || back.closest('[style*="z-index:20"]')) return
  const bar = document.createElement('div')
  bar.className = 'fl-bar fb'
  bar.inert = true
  const heading = title || (back.closest('.fl-pair') || back).parentElement.querySelector('.h3,.ttl')?.textContent || scroll.querySelector('.h0,.h1,.fh')?.textContent || ''
  bar.innerHTML = `<button type="button" data-toback="1" aria-label="Back">${svg(BACK)}</button>${WITH_HOME.test(id) ? `<button type="button" data-tohome="1" aria-label="Go to Home">${svg(HOME)}</button>` : ''}<span class="fl-t"></span>`
  bar.lastElementChild.textContent = heading
  phone.append(bar)
  const at = back.getBoundingClientRect().bottom - scroll.getBoundingClientRect().top + scroll.scrollTop
  const k = scroll.getBoundingClientRect().width / scroll.offsetWidth || 1
  const show = () => {
    const on = scroll.scrollTop > at / k - 58
    bar.classList.toggle('on', on)
    bar.inert = !on
  }
  scroll.addEventListener('scroll', show, { passive: true })
  show()
}

// ---------- photos
const COUNT = /^\s*\d+ (of|\/) \d+\s*$/
const counterIn = root => {
  const walk = document.createTreeWalker(root, 4)
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (COUNT.test(n.data)) return n
  return null
}

/** Turns a photo into a row of photos that slides sideways. Returns a function that shows photo i. */
function carousel(box, list, { url, start, onChange, dots }) {
  const count = counterIn(box), row = document.createElement('div')
  const skin = box.style.backgroundImage
  row.className = 'fl-tr'
  row.innerHTML = list.map(() => '<i></i>').join('')
  ;[...row.children].forEach((e, i) => {
    e.style.backgroundImage = /gradient/.test(skin) ? skin.replace(/url\([^)]*\)/, url(list[i][0])) : url(list[i][0])
    e.setAttribute('role', 'img')
    e.setAttribute('aria-label', `${list[i][1]}, photo ${i + 1} of ${list.length}`)
  })
  box.classList.add('fl-ph')
  box.style.backgroundImage = 'none'
  box.prepend(row)
  let marks = null
  if (list.length > 1) {
    if (dots) {
      marks = document.createElement('div')
      marks.className = 'fl-dots'
      marks.innerHTML = list.map(() => '<i></i>').join('')
      const near = count?.parentElement.closest('[style*="bottom"]')
      marks.style.bottom = (near ? parseFloat(getComputedStyle(near).bottom) + near.offsetHeight / 2 - 8 : 14) + 'px'
      box.append(marks)
    }
    for (const [cls, name, d, by] of [['p', 'Previous photo', '<path d="m15 6-6 6 6 6"/>', -1], ['n', 'Next photo', '<path d="m9 6 6 6-6 6"/>', 1]]) {
      const b = document.createElement('button')
      b.type = 'button'
      b.className = 'fl-ar ' + cls
      b.setAttribute('aria-label', name)
      b.innerHTML = svg(d)
      b.addEventListener('click', ev => { ev.stopPropagation(); show(now + by) })
      box.append(b)
    }
  }
  let now = -1
  const mark = i => {
    if (i === now) return
    now = i
    if (count) count.data = count.data.replace(/\d+ (of|\/) \d+/, (_, w) => `${i + 1} ${w} ${list.length}`)
    marks?.querySelectorAll('i').forEach((e, n) => e.classList.toggle('on', n === i))
    const [prev, next] = box.querySelectorAll('.fl-ar')
    if (prev) { prev.disabled = i === 0; next.disabled = i === list.length - 1 }
    onChange?.(i)
  }
  function show(i, smooth = !calm()) {
    const to = Math.max(0, Math.min(list.length - 1, i))
    row.scrollTo({ left: to * row.clientWidth, behavior: smooth ? 'smooth' : 'instant' })
    if (!smooth) mark(to)
  }
  row.addEventListener('scroll', () => mark(Math.max(0, Math.min(list.length - 1, Math.round(row.scrollLeft / row.clientWidth)))), { passive: true })
  box.addEventListener('keydown', ev => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[ev.key]
    if (by) { ev.preventDefault(); show(now + by) }
  })
  show(Math.min(start || 0, list.length - 1), false)
  return show
}

export const galleryOf = app => (app === 's' ? 'S-028' : 'P-104')

/** Makes the photos of a space page, a listing or the gallery work. seen remembers the photo last looked at. */
export function addPhotos(phone, id, { space, url, seen, original }) {
  const list = PHOTOS[space]
  if (!list) return
  if (id === 'S-028' || id === 'P-104') { gallery(phone, list, { space, url, seen, original }); return }
  const pages = isSpacePage(id) || /^(S-017|S-029|S-031|P-04[25-79]A?|P-054)$/.test(id)
  const box = pages && [...phone.querySelectorAll('.scroll .photo,.scroll .ph')].find(e => e.offsetHeight >= 150)
  if (!box) return
  carousel(box, list, { url, start: seen[space], dots: true, onChange: i => { seen[space] = i } })
  box.dataset.photos = space
  if (phone.querySelector('.dim,.hm-dim')) return
  box.tabIndex = 0
  box.setAttribute('role', 'group')
  box.setAttribute('aria-label', `Photos of ${nameOf(space, original)}. Press Enter to open.`)
}

function gallery(phone, list, { space, url, seen, original }) {
  const big = [...phone.querySelectorAll('.photo,.ph')].find(e => e.offsetHeight >= 200)
  if (!big) return
  // the way out of the photos is the same Back arrow as on every other page
  const close = [...phone.querySelectorAll('.ib,.ib18,.rd')].find(e => isBack(e))
  if (close) close.innerHTML = svg(BACK, close.querySelector('svg')?.getAttribute('width') || 22)
  const small = [...phone.querySelectorAll('.thumb,.ph')].filter(e => e !== big)
  const strip = small[0]?.parentElement
  const looks = small.map(e => ({ c: e.className, s: e.style.cssText }))
  const chosen = looks.find(l => /outline|box-shadow/.test(l.s)) || looks[0], other = looks.find(l => l !== chosen) || chosen
  // the count and the words under the photo are outside it
  const count = counterIn(phone), words = [...phone.children].find(e => e !== strip && !e.contains(count?.parentElement) && !e.contains(big) && e.textContent.trim() && !e.matches('.sb'))
  const [label, name] = words ? words.children : []
  if (name) name.textContent = nameOf(space, original) + (original ? ' · Sample photo' : '')
  strip?.replaceChildren(...list.map((p, i) => {
    const t = document.createElement('div')
    t.tabIndex = 0
    t.dataset.thumb = i
    t.setAttribute('role', 'button')
    t.setAttribute('aria-label', `Show photo ${i + 1}, ${p[1]}`)
    return t
  }))
  const show = carousel(big, list, {
    url, start: seen[space], onChange: i => {
      seen[space] = i
      if (count) count.data = count.data.replace(/\d+ (of|\/) \d+/, (_, w) => `${i + 1} ${w} ${list.length}`)
      if (label) label.textContent = list[i][1]
      ;[...(strip?.children || [])].forEach((t, n) => {
        const l = n === i ? chosen : other
        t.className = l.c
        t.style.cssText = l.s
        t.style.backgroundImage = url(list[n][0])
        // a short row keeps the size the thumbnails were drawn at
        if (/\bf1\b/.test(l.c)) t.style.maxWidth = '84px'
        t.setAttribute('aria-pressed', n === i)
      })
    },
  })
  strip?.addEventListener('click', ev => { const t = ev.target.closest('[data-thumb]'); if (t) { ev.stopPropagation(); show(+t.dataset.thumb) } })
}

/** What a tap on one of these means: 'home', 'back', 'photos' or ''. */
export function flowTap(el) {
  if (el.closest('[data-tohome]')) return 'home'
  if (el.closest('[data-toback]')) return 'back'
  const box = el.closest('[data-photos]')
  return box && !el.closest('.rd,.ib,.ib18,.fl-ar') ? 'photos' : ''
}
