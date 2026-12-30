// Small helpers to put words, dates and choices into a drawn screen.
export const norm = s => (s || '').replace(/\s+/g, ' ').trim()
export const textOf = e => norm(e?.textContent)
/** Keeps a number and its unit on one line. */
export const nb = s => String(s).replace(/(\d) (sq\.|ft|AM|PM|Jan|Feb|Mar|Apr|Dec|Nov|month|days?\b|photo)/g, '$1\u00a0$2').replace(/sq\. (ft|m)\b/g, 'sq.\u00a0$1').replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d)/g, '$1\u00a0$2').replace(/ \/ month/g, ' /\u00a0month')
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
export const make = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild }
export const all = (root, q) => [...root.querySelectorAll(q)]
/** The innermost element with exactly these words, or words that match. */
export const by = (root, want) => all(root, '*').filter(e => !e.closest('.fl-bar') && (want instanceof RegExp ? want.test(textOf(e)) : textOf(e) === want)).at(-1)
export const first = (root, want) => { const e = all(root, '*').find(e => !e.closest('.fl-bar') && (want instanceof RegExp ? want.test(textOf(e)) : textOf(e) === want)); let x = e; while (x?.children.length === 1 && textOf(x.firstElementChild) === textOf(x)) x = x.firstElementChild; return x }
/** Writes words and leaves an icon in front of them alone. */
export function put(e, text) {
  if (!e) return
  const own = [...e.childNodes].filter(n => n.nodeType === 3 && n.data.trim())
  if (own.length && e.children.length) { own[0].data = nb(text); own.slice(1).forEach(n => n.remove()) } else e.textContent = nb(text)
}
/** The value beside or below a name, as in "Move in   1 Jan 2027". */
export function row(root, name, value) {
  const e = first(root, name)
  if (e) put(e.nextElementSibling || e.parentElement.nextElementSibling, value)
}
/** Replaces words everywhere in a screen. */
export function swap(root, from, to) {
  if (from === to) return
  const walk = document.createTreeWalker(root, 4), re = from instanceof RegExp ? from : new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s'), 'g')
  for (let n = walk.nextNode(); n; n = walk.nextNode()) if (re.test(n.data)) { re.lastIndex = 0; n.data = nb(n.data.replace(re, to)) }
}
export const rupees = n => '₹' + Math.round(n).toLocaleString('en-IN')
export const digits = s => +String(s).replace(/[^\d.]/g, '') || 0
export const count = (n, one, many = one + 's') => `${n} ${n === 1 ? one : many}`

// ---------- dates. The sample plays on Monday 21 December 2026.
export const TODAY = '2026-12-21'
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const at = iso => new Date(iso + 'T12:00:00Z')
const iso = (y, m, d) => new Date(Date.UTC(y, m, d, 12)).toISOString().slice(0, 10)
export const plus = (d, n) => { const t = at(d); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) }
export const when = d => {
  const t = at(d), day = t.getUTCDate(), mon = MONTHS[t.getUTCMonth()].slice(0, 3), wd = DAYS[t.getUTCDay()]
  return { wd, day, date: `${day} ${mon}`, short: `${wd} ${day} ${mon}`, full: `${LONG[t.getUTCDay()]}, ${day} ${mon}`, long: `${day} ${mon} ${t.getUTCFullYear()}` }
}

/** The words of a day tile: "Tue" above "22". */
export function dayTile(tile, d) {
  const [a, b] = tile.querySelectorAll('span'), w = when(d)
  if (a) a.textContent = w.wd
  if (b) b.textContent = w.day
}

const CELL = 'width:40px;height:40px;border-radius:var(--r-thumb);display:flex;align-items:center;justify-content:center;cursor:pointer'
/** Makes a drawn calendar work: months before and after, days that can be chosen, days that cannot. */
export function calendar(root, { value, min = TODAY, max = '2027-06-30', pick }) {
  const grid = root.querySelector('[style*="repeat(7"]'), head = grid?.previousElementSibling
  if (!grid) return
  const [prev, next] = head.querySelectorAll('.ib'), title = [...head.children].find(e => /\d{4}/.test(e.textContent))
  let open = value.slice(0, 7)
  const names = [...grid.children].slice(0, 7)
  const draw = () => {
    const [y, m] = open.split('-').map(Number), lead = (at(`${open}-01`).getUTCDay() + 6) % 7, n = new Date(Date.UTC(y, m, 0)).getUTCDate()
    title.textContent = `${MONTHS[m - 1]} ${y}`
    prev.classList.toggle('c3', open <= min.slice(0, 7))
    next.classList.toggle('c3', open >= max.slice(0, 7))
    prev.setAttribute('aria-disabled', open <= min.slice(0, 7)); next.setAttribute('aria-disabled', open >= max.slice(0, 7))
    grid.replaceChildren(...names, ...Array.from({ length: lead }, () => make('<span></span>')), ...Array.from({ length: n }, (_, i) => {
      const d = iso(y, m - 1, i + 1), off = d < min || d > max, on = d === value
      return make(`<span style="height:44px;display:flex;align-items:center;justify-content:center"><i class="tx z15 fb ${on ? 'W6 bgK cW' : off ? 'W4 c3' : 'W5'}" style="${CELL}" ${off ? 'aria-disabled="true"' : `role="button" tabindex="0" class="tap" data-day="${d}" aria-label="${when(d).full}"${on ? ' aria-current="date"' : ''}`}>${i + 1}</i></span>`)
    }))
  }
  const step = by => { const [y, m] = open.split('-').map(Number), to = iso(y, m - 1 + by, 1).slice(0, 7); if (to >= min.slice(0, 7) && to <= max.slice(0, 7)) { open = to; draw() } }
  prev.onclick = e => { e.stopPropagation(); step(-1) }
  next.onclick = e => { e.stopPropagation(); step(1) }
  prev.dataset.own = next.dataset.own = grid.dataset.own = '1'
  grid.onclick = e => {
    const c = e.target.closest('[data-day]')
    e.stopPropagation()
    if (!c || c.dataset.day === value) return
    value = c.dataset.day
    draw()
    pick(value)
    grid.querySelector('[aria-current]')?.focus({ preventScroll: true })
  }
  draw()
}

/** Makes a drawn number box with minus and plus work. The number can also be typed. */
export function stepper(box, { value, min = 0, max, by = 100, change }) {
  if (!box) return
  const [less, more] = [...box.children].filter(e => e.tagName === 'I'), face = box.querySelector('b'), head = box.parentElement.firstElementChild, name = textOf(all(head, '*').find(e => !e.children.length) || head)
  const show = v => { value = v; face.textContent = v.toLocaleString('en-IN'); less.classList.toggle('c3', v <= min); more.classList.toggle('c3', v >= max) }
  const set = v => { show(v); change(v) }
  const names = [[less, -1, 'Less'], [more, 1, 'More']]
  names.forEach(([e, dir, word]) => {
    e.setAttribute('role', 'button'); e.tabIndex = 0; e.classList.add('tap'); e.setAttribute('aria-label', `${word}, ${name}`)
    e.onclick = ev => { ev.stopPropagation(); const v = dir > 0 ? (Math.floor(value / by) + 1) * by : (Math.ceil(value / by) - 1) * by; set(Math.max(min, Math.min(max, v))) }
  })
  editable(face, name)
  face.inputMode = 'numeric'
  face.oninput = () => { value = digits(face.textContent); change(value) }
  face.onblur = () => show(value)
  box.dataset.own = '1'
  show(value)
}
/** A bar that follows a number and can be tapped. */
export function track(bar, { share, set }) {
  if (!bar) return
  const fill = bar.querySelector('i'), knob = bar.querySelector('.kn'), to = Math.max(0, Math.min(100, share * 100)) + '%'
  if (fill) fill.style.width = to
  if (knob) knob.style.left = to
  if (set) { bar.dataset.own = '1'; bar.onclick = e => { e.stopPropagation(); const r = bar.getBoundingClientRect(); set((e.clientX - r.left) / r.width) } }
}
export function editable(box, name) {
  box.contentEditable = 'plaintext-only'
  if (box.contentEditable !== 'plaintext-only') box.contentEditable = 'true'
  box.spellcheck = false
  box.setAttribute('role', 'textbox')
  if (name) box.setAttribute('aria-label', name)
}

/** The box and the words of a field, found by its label. */
export const field = (root, name) => all(root, '.fl2').find(f => (name instanceof RegExp ? name.test(textOf(f.querySelector('label'))) : textOf(f.querySelector('label')) === name))
export const box = f => f && (f.querySelector('.inp.ta') || f.querySelector('.inp input') || f.querySelector('.inp>.f1'))
export const value = f => { const b = box(f); return b ? norm(b.tagName === 'INPUT' ? b.value : b.textContent) : '' }
export const fill = (f, text) => { const b = box(f); if (b) b.tagName === 'INPUT' ? (b.value = text) : (b.textContent = nb(text)) }

const BANG = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.500M12 16.500h0"/></svg>'
/** Shows what is wrong below a field. It goes away when the field is changed. */
export function fail(f, text) {
  if (!f) return
  const line = f.matches('.inp') ? f : f.querySelector('.inp')
  f.querySelectorAll('.et').forEach(e => e.remove())
  const hint = f.querySelector('.hp')
  if (hint) hint.style.display = 'none'
  line.classList.add('er')
  const note = make(`<span class="et cE tx z14 fb W5 ml" role="alert">${BANG}${esc(text)}</span>`)
  line.after(note)
  const clear = () => { line.classList.remove('er'); note.remove(); if (hint) hint.style.display = '' }
  line.addEventListener('input', clear, { once: true })
}
/** Checks fields one by one: [field, wrong, words]. True when all are right; the first wrong one is brought into view. */
export function check(list) {
  const bad = list.filter(([f, wrong]) => f && wrong)
  bad.forEach(([f, , text]) => fail(f, text))
  bad[0]?.[0].scrollIntoView({ block: 'center' })
  return !bad.length
}
export const isEmail = s => /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(s)
export const isPhone = s => /^(91)?[6-9]\d{9}$/.test(s.replace(/\D/g, ''))

/** A choice out of drawn tiles, parts or buttons: gives the chosen one the look of a chosen one. */
const ON = /\b(on|fi|bgA|bgY)\b/
export function chosen(list, isOn) {
  const on = list.find(e => ON.test(e.className)), off = list.find(e => !ON.test(e.className))
  if (!on || !off) return
  const look = e => ({ c: e.className, s: e.style.cssText, t: e.querySelector('span')?.className }), a = look(on), b = look(off)
  list.forEach(e => { const l = isOn(e) ? a : b; e.className = l.c; e.style.cssText = l.s; const t = e.querySelector('span'); if (t && l.t && !t.querySelector('*')) t.className = l.t })
}
export const isOn = e => ON.test(e.className)
export const pickedText = list => textOf(list.find(isOn))
export function radio(list, isIt) { list.forEach(r => { const on = isIt(r); r.classList.toggle('on', on); r.setAttribute('aria-checked', on) }) }
export function flip(sw, on) { sw.classList.toggle('on', on); sw.setAttribute('aria-checked', on) }
/** Another badge in the place of the drawn one. */
export const BADGE = { wait: 'sb-wa bgA', good: 'sb-ok bgK cW', bad: 'sb-er bgE cW', quiet: 'sb-ne bgS', plain: 'sb-ol bgW', boost: 'sb-br bgS' }
export const badgeHtml = (text, kind = 'wait') => `<span class="badge ${BADGE[kind]} tx z13 fb W6"><i class="bi"></i>${nb(esc(text))}</span>`
