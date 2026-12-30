// Moving around: the way back and the photos of a space.
import { signOf } from '../design/icons.js'
import { PHOTOS, SPACE_OF, PAGE_OF, follows, isSpacePage, nameOf } from './spaces.js'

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
/** Before logging in there is no Home to go to. */
export const signedOut = id => /^(S-00\d|S-01[0-3]|S-08[1-6]|P-00\d|P-01[0-6]|splash)$/.test(id)

// ---------- the bar that stays, and Back on result pages
// Results that are drawn without a Back button. Not here: a finished sign-up, an ended session and a payment on its way.
const RESULTS = /^(S-036|S-043|S-07[01]|S-084|P-044|P-08[678]|P-09[3469]|P-100)$/

function backButton() {
  const b = document.createElement('div')
  b.className = 'ib fl-solo'
  b.dataset.toback = '1'
  b.tabIndex = 0
  b.setAttribute('role', 'button')
  b.setAttribute('aria-label', 'Back')
  b.innerHTML = svg(BACK, 24)
  return b
}
// ---------- the way to Activity
// Pages about one enquiry or one visit, and the part of Activity each belongs to.
const ACTIVITY = [
  [/^S-(037|038|040|041)$/, 'S-054'],
  [/^S-(044b?|046|048[bG]?)$/, 'S-055'],
  [/^S-05[0-2]$/, 'S-056'],
  [/^P-059K?$/, 'P-056'],
  [/^P-06[256]$/, 'P-068'],
  [/^P-07(0[bc]?|1)$/, 'P-069'],
]
// Questions that open on top of one of these pages.
const OVER = /^(S-0(39|47|49)|P-06[047])$/
/** The Activity page an enquiry or a visit is listed on. */
export const activityOf = id => ACTIVITY.find(([ids]) => ids.test(id))?.[1]
export const tapsActivity = el => !!el.closest('[data-toactivity]')

function activityLink() {
  const b = document.createElement('button')
  b.type = 'button'
  b.className = 'fl-act fb'
  b.dataset.toactivity = '1'
  b.setAttribute('aria-label', 'Go to Activity')
  b.innerHTML = '<span>Activity</span>'
  return b
}
/** Puts the link at the right end of the line that holds Back. */
function addActivity(back) {
  const line = back.parentElement, link = activityLink()
  const inRow = getComputedStyle(line).display === 'flex' && getComputedStyle(back).position !== 'absolute'
  if (inRow) {
    const right = line.classList.contains('topbar') ? line.lastElementChild : line
    right.append(link)
  } else {
    // Back lies on a photo: the link gets the same light plate and sits across from it
    const photo = back.closest('.ph,.photo') || line, at = back.getBoundingClientRect(), box = photo.getBoundingClientRect(), k = box.width / photo.offsetWidth || 1
    link.classList.add('own')
    link.style.top = (at.top + at.height / 2 - box.top) / k - 20 + 'px'
    link.style.right = 20 - (line.closest('.phone').getBoundingClientRect().right - box.right) / k + 'px'
    photo.append(link)
  }
}

const isBack = e => /M19 12H5|M18 6 ?L? ?6 18|M6 6l12 12/.test(e.innerHTML)

/** Adds a bar with Back that appears once the page's own Back has scrolled away. Result pages drawn without Back get one. */
export function addWayBack(phone, id, title) {
  const result = RESULTS.test(id)
  if (signedOut(id) && !result) return
  const back = [...phone.querySelectorAll('.ib,.ib18,.rd,.hl-b')].find(e => isBack(e) && !e.closest('.toast,.tst,.cta,.sheet'))
  if (phone.querySelector('.dim,.hm-dim')) {
    // the page behind the question looks the same as before the question
    if (back && OVER.test(id)) addActivity(back)
    return
  }
  if (!back && result) {
    phone.classList.add('fl-res')
    phone.append(backButton())
  }
  const activity = activityOf(id)
  if (back && activity) addActivity(back)
  const scroll = phone.querySelector('.scroll')
  if (!back || !scroll || !scroll.contains(back) || back.closest('[style*="z-index:20"]')) return
  const bar = document.createElement('div')
  bar.className = 'fl-bar fb'
  bar.inert = true
  const heading = title || phone.querySelector('.hl-top .hm-s .ell')?.textContent || back.parentElement.querySelector('.h3,.ttl')?.textContent || scroll.querySelector('.h0,.h1,.fh')?.textContent || ''
  bar.innerHTML = `<button type="button" data-toback="1" aria-label="Back">${svg(BACK)}</button><span class="fl-t"></span>`
  bar.lastElementChild.textContent = heading
  if (activity) bar.append(activityLink())
  phone.append(bar)
  const at = back.getBoundingClientRect().bottom - scroll.getBoundingClientRect().top + scroll.scrollTop
  const k = scroll.getBoundingClientRect().width / scroll.offsetWidth || 1
  const show = () => {
    const on = scroll.scrollTop > at / k - 48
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

/** Turns a photo into a row of photos that slides sideways, with the name of the photo and dots along its lower edge. */
function carousel(box, list, { url, start, onChange }) {
  const count = counterIn(box), row = document.createElement('div')
  // the drawn "1 of 4" looks like a button that opens the photos, so the dots take its place
  const same = e => e.textContent.trim() === count.data.trim()
  let chip = count?.parentElement
  while (chip && chip !== box && chip.parentElement !== box && same(chip.parentElement)) chip = chip.parentElement
  const placed = chip?.closest('[style*="bottom"]')
  const low = placed && box.contains(placed) ? parseFloat(getComputedStyle(placed).bottom) || 14 : 14
  if (chip && chip !== box) chip.remove()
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
  const foot = document.createElement('div')
  foot.className = 'fl-foot'
  foot.setAttribute('aria-hidden', 'true')
  foot.style.paddingBottom = low + 'px'
  foot.innerHTML = `<span class="fl-cap fb"></span>${list.length > 1 ? `<span class="fl-dots">${list.map(() => '<i></i>').join('')}</span>` : ''}`
  row.after(foot)
  // words the design itself puts on the photo stay, and the dots go to the top right of them
  const words = [...box.children].find(e => e !== row && e !== foot && e.textContent.trim() && getComputedStyle(e).position === 'absolute' && e.offsetTop > box.offsetHeight / 2)
  if (words) foot.classList.add('bare')
  const cap = foot.firstElementChild, marks = foot.querySelector('.fl-dots')
  if (list.length > 1) {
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
  // how many photos there are and which one is open; a tap goes on to the next one
  const n = document.createElement(list.length > 1 ? 'button' : 'span')
  n.className = 'fl-n badge fb'
  n.innerHTML = `<i class="bi">${signOf('photo')}</i><span>${list.length} photo</span>`
  if (list.length > 1) { n.type = 'button'; n.addEventListener('click', ev => { ev.stopPropagation(); show((now + 1) % list.length) }) }
  box.append(n)
  let now = -1
  const mark = i => {
    if (i === now) return
    now = i
    cap.textContent = list[i][1]
    if (list.length > 1) { n.lastElementChild.textContent = `${i + 1} of ${list.length}`; n.setAttribute('aria-label', `Photo ${i + 1} of ${list.length}, ${list[i][1]}. Next photo`) }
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
export function addPhotos(phone, id, { space, url, seen, own }) {
  const list = own ? own.list : PHOTOS[space]
  if (!list?.length) return
  if (own) space = own.key
  const pages = isSpacePage(id) || /^(S-017|S-029|S-031|P-04[25-79]A?|P-054)$/.test(id)
  const box = pages && [...phone.querySelectorAll('.scroll .photo,.scroll .ph')].find(e => e.offsetHeight >= 150)
  if (!box) return
  carousel(box, list, { url, start: seen[space], onChange: i => { seen[space] = i } })
  if (phone.querySelector('.dim,.hm-dim')) return
  box.tabIndex = 0
  box.setAttribute('role', 'group')
  box.setAttribute('aria-label', `Photos of ${own?.name || nameOf(space)}. Use the arrow keys to see more.`)
}

/** Whether a tap means Back. A Back button is often drawn on a photo or a card that can be tapped too, so it is looked
    at before anything around it. */
export function tapsBack(el) {
  if (el.closest('[data-toback]')) return true
  const b = el.closest('.ib,.ib18,.rd,.hl-b')
  return !!b && b.innerHTML.includes('M19 12H5')
}
