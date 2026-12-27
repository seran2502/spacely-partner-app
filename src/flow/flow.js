// What both designs share when a person moves around: the way back and the photos of a space.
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

// ---------- the bar that stays, and Home on result pages
// Results that some designs draw without a Back button.
const RESULTS = /^(S-036|S-043|P-044|P-088|P-09[3469]|P-100)$/

function homeButton() {
  const b = document.createElement('div')
  b.className = 'ib fl-home fl-solo'
  b.dataset.tohome = '1'
  b.tabIndex = 0
  b.setAttribute('role', 'button')
  b.setAttribute('aria-label', 'Go to Home')
  b.innerHTML = svg(HOME)
  return b
}
const isBack = e => /M19 12H5|M18 6 ?L? ?6 18|M6 6l12 12/.test(e.innerHTML)

/** Adds a bar with Back that appears once the page's own Back has scrolled away. Result pages drawn without Back get Home. */
export function addWayBack(phone, id, title) {
  if (signedOut(id) || phone.querySelector('.dim,.hm-dim')) return
  const back = [...phone.querySelectorAll('.ib,.ib18,.rd,.hl-b')].find(e => isBack(e) && !e.closest('.toast,.tst,.cta,.sheet'))
  if (!back && RESULTS.test(id) && ![...phone.querySelectorAll('.nav')].some(n => n.offsetHeight)) phone.append(homeButton())
  const scroll = phone.querySelector('.scroll')
  if (!back || !scroll || !scroll.contains(back) || back.closest('[style*="z-index:20"]')) return
  const bar = document.createElement('div')
  bar.className = 'fl-bar fb'
  bar.inert = true
  const heading = title || back.parentElement.querySelector('.h3,.ttl')?.textContent || scroll.querySelector('.h0,.h1,.fh')?.textContent || ''
  bar.innerHTML = `<button type="button" data-toback="1" aria-label="Back">${svg(BACK)}</button><span class="fl-t"></span>`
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

/** Makes the photos of a space page or a listing slide sideways. seen remembers the photo last looked at. */
export function addPhotos(phone, id, { space, url, seen, original }) {
  const list = PHOTOS[space]
  if (!list) return
  const pages = isSpacePage(id) || /^(S-017|S-029|S-031|P-04[25-79]A?|P-054)$/.test(id)
  const box = pages && [...phone.querySelectorAll('.scroll .photo,.scroll .ph')].find(e => e.offsetHeight >= 150)
  if (!box) return
  carousel(box, list, { url, start: seen[space], dots: true, onChange: i => { seen[space] = i } })
  if (phone.querySelector('.dim,.hm-dim')) return
  box.tabIndex = 0
  box.setAttribute('role', 'group')
  box.setAttribute('aria-label', `Photos of ${nameOf(space, original)}. Use the arrow keys to see more.`)
}

/** What a tap on one of these means: 'home', 'back' or ''. A Back button is often drawn on a photo or a card that can be
    tapped too, so it is looked at before anything around it. */
export function flowTap(el) {
  if (el.closest('[data-tohome]')) return 'home'
  if (el.closest('[data-toback]')) return 'back'
  const b = el.closest('.ib,.ib18,.rd,.hl-b')
  return b && b.innerHTML.includes('M19 12H5') ? 'back' : ''
}
