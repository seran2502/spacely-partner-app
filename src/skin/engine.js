// Runs the screens as an app: draws one screen, finds what a tap means, and keeps the way back.
import { R, TABS, AUTO, FAQ } from './routes.js'
import { draw, fit, asset } from './render.js'
import art from './data/art.json'
import { push, beforeLogin, spaceAt, toSpace, signedOut, addWayBack, addPhotos, tapsBack, tapsActivity, activityOf } from '../flow/flow.js'
import { forSpace, isSpacePage, nameOf, PAGE_OF } from '../flow/spaces.js'
import { withResults } from '../flow/results.js'

const TAP = '.btn,.li,.ch,.lk,.ib,.ib18,.rd,.fab,.ws,.srch,.hm-s,.hm-f,.hm-c,.hm-l,.hl-x,.hl-b,.hl-g,.o,.vis0,.tk19,.ac19,.ut>div,.sgp span,.rr,.cd,.inp,.shx,.sys19>div,.sys19 .tx,.r,.sw,.cbx,.radio,.av,.lr16,.pin,.ac,.sq,.opt,.row,.nx18,.f1.col,.col.ctr,.ph,.photo'
const norm = s => (s || '').replace(/\s+/g, ' ').trim()
const label = e => norm(e.innerText)

// Icon buttons are recognised by the drawing inside them.
const SHAPES = [['back', 'M19 12H5'], ['x', 'M6 6l12 12'], ['x', 'M18 6 6 18'], ...['share', 'heart', 'bell', 'search', 'dots', 'chat', 'msg', 'phone', 'send', 'camera', 'target', 'locf'].map(n => [n, (/ d="([^"]{6,26})/.exec(art.line[n]) || [])[1]])].filter(s => s[1])
const iconOf = e => {
  const kind = e.querySelector('[data-i]')?.dataset.i
  if (kind) return kind
  const html = e.innerHTML
  return SHAPES.find(([, d]) => html.includes(d))?.[0] || ''
}

export function startApp({ app, v, vo, screens: drawn, onScreen, openPartner, start, debug }) {
  const screens = app === 's' ? withResults(drawn) : drawn
  const st = { guest: 0, first: 0, flow: '', want: '' }
  /** The space the open screen is about, and the photo last looked at of each. */
  let space = ''
  const seen = {}
  const typed = {}
  const saved = new Set(art.saved)
  let stack = [], timer = 0, tick = 0, dead = false
  const cur = () => stack[stack.length - 1]
  const phone = () => v.querySelector('.phone')
  const home = () => TABS[app].Home(st)
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches

  // ---------- drawing
  function paint(id, anim = true) {
    clearTimeout(timer)
    if (anim) vo.replaceChildren(...v.childNodes)
    space = spaceAt(id, space)
    const el = draw(app, htmlOf(id), { guest: st.guest || /^S-01[4-7]/.test(id) })
    v.replaceChildren(el)
    // the visit just asked for keeps the day and time that were chosen
    if (st.visit && /^S-04[34]$/.test(id)) rewrite(el, st.visit)
    fit(el)
    addPhotos(el, id, { space: space || 'amb', url: n => `url(${asset(n + '.webp')})`, seen })
    addWayBack(el, id, isSpacePage(id) ? nameOf(space) : '')
    prepare(id, el)
    if (anim && !calm()) {
      v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' })
      vo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' }).onfinish = () => vo.replaceChildren()
    } else vo.replaceChildren()
    if (/^(S-007|P-006)$/.test(id)) countDown([...el.querySelectorAll('.row')].find(r => /^New code in/.test(label(r))))
    const a = AUTO[id]
    if (a) timer = setTimeout(() => act(a.to), a.after)
    onScreen?.(id)
  }

  /** The screen for the chosen space. Log in, share and report keep that space's own page behind them. */
  function htmlOf(id) {
    const own = screens[id][2]
    if (!space || space === 'amb') return own
    if (!/^S-(017|029|031)$/.test(id)) return isSpacePage(id) ? own : forSpace(own, space)
    const page = document.createElement('template'), top = document.createElement('template')
    page.innerHTML = screens[PAGE_OF[space]][2]
    top.innerHTML = own
    const phone = top.content.firstElementChild
    for (const part of ['.scroll', '.cta']) phone.querySelector(`:scope>${part}`)?.replaceWith(page.content.querySelector(part))
    return forSpace(phone.outerHTML, space)
  }

  // Names and roles for keyboard and screen reader, and fields that can be typed in.
  function prepare(id, el) {
    // under an open sheet or dialog the page cannot be used, also not with a keyboard
    const dim = el.querySelector(':scope>.dim')
    for (let e = dim?.previousElementSibling; e; e = e.previousElementSibling) e.inert = true
    // the heart on the page of a space is the same as on its card
    if (/^S-0(17|27|29|31)/.test(id)) for (const h of el.querySelectorAll('.scroll .rd')) if (iconOf(h) === 'heart') {
      const on = !st.guest && saved.has(space || 'amb')
      h.dataset.save = space || 'amb'
      h.classList.remove('cH')
      h.innerHTML = `<svg class="hrt0 ${on ? 'on' : ''}" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.300l-7.600-7.500a4.950 4.950 0 0 1 7-7l.6.6.6-.6a4.950 4.950 0 0 1 7 7z"/></svg>`
    }
    el.querySelectorAll('[data-save]').forEach(h => {
      const on = !st.guest && saved.has(h.dataset.save)
      h.firstElementChild.classList.toggle('on', on)
      button(h, on ? 'Remove from saved' : 'Save space')
      h.setAttribute('aria-pressed', on)
    })
    el.querySelectorAll('.inp,.srch').forEach((f, i) => {
      const box = f.matches('.ta') ? f : f.querySelector(':scope>.f1,:scope>.ph')
      if (!box || find(f, id) !== undefined) return
      box.contentEditable = 'plaintext-only'
      if (box.contentEditable !== 'plaintext-only') box.contentEditable = 'true'
      box.spellcheck = false
      box.setAttribute('role', 'textbox')
      box.setAttribute('aria-label', label(f.closest('.fl2')?.querySelector('label') || {}) || 'Text')
      const key = id + i
      if (typed[key] !== undefined) box.textContent = typed[key]
      box.addEventListener('input', () => { typed[key] = box.textContent })
      box.addEventListener('focus', () => f.classList.add('fc'))
      box.addEventListener('blur', () => f.classList.remove('fc'))
      if (box.matches('.ph')) hint(box, f, id)
    })
    const top = el.querySelector('.sheet,.dlg,.hm-sh,.sys19')
    el.querySelectorAll(`[data-go],${TAP}`).forEach(e => {
      if (e.getAttribute('role') || e.querySelector('[role=textbox]')) return
      if (e.matches('.cbx,.sw,.radio')) {
        const text = label(e.closest('.li,.row,.cd') || {})
        e.setAttribute('role', e.matches('.radio') ? 'radio' : e.matches('.sw') ? 'switch' : 'checkbox')
        e.setAttribute('aria-checked', e.classList.contains('on'))
        e.setAttribute('aria-label', text.slice(0, 80) || 'Option')
        e.tabIndex = 0
      } else if (e.dataset.go && e.querySelector('[role=button]')) {
        // a card with a heart inside: the whole card can be tapped, its name takes the focus
        const name = e.querySelector('.fh') || e.querySelector('.tx')
        if (name && find(e, id)) button(name, '')
      } else if (meaning(e, id) !== undefined && !e.querySelector('[role=button]')) button(e, label(e) ? '' : { back: 'Back', x: 'Close', msg: 'Chats', chat: 'Chats', phone: 'Call', dots: 'More', target: 'My location', locf: 'My location', bell: 'Notifications', share: 'Share', search: 'Search', heart: 'Save space' }[iconOf(e)] || (e.parentElement.nextElementSibling?.matches('[style*="repeat(7"]') ? (e.previousElementSibling ? 'Next month' : 'Previous month') : 'Open'))
    })
    new Set([...el.querySelectorAll('.sq[role=button]')].filter(e => group(e)).map(e => e.parentElement)).forEach(pressed)
    if (/^P-03[78]$/.test(id)) el.querySelectorAll('.ph>span.cW').forEach(e => button(e, 'Remove photo'))
    el.querySelectorAll('.nav.v16>div').forEach(e => { button(e, ''); if (e.classList.contains('on')) e.setAttribute('aria-current', 'page') })
    if (top) [...el.children].forEach(c => { if (c !== top && !c.contains(top)) c.inert = !c.matches('.dim,.hm-dim') })
  }
  /** A field that shows a hint until something is typed. A search field also narrows the list below it. */
  function hint(box, field, id) {
    const words = box.textContent
    box.style.flex = '1'
    box.setAttribute('aria-label', words)
    box.addEventListener('focus', () => { if (box.textContent === words) box.textContent = '' })
    box.addEventListener('blur', () => { if (!label(box)) box.textContent = words })
    if (!field.matches('.srch')) return
    box.addEventListener('input', () => {
      const want = label(box).toLowerCase()
      phone().querySelectorAll('.scroll .li,.scroll .row').forEach(r => { if (!r.contains(field) && find(r, id)) r.style.display = norm(r.textContent).toLowerCase().includes(want) ? '' : 'none' })
    })
  }
  function button(e, name) {
    e.setAttribute('role', 'button')
    e.tabIndex = 0
    e.classList.add('tap')
    if (name) e.setAttribute('aria-label', name)
  }

  // ---------- moving around
  function go(id, replace) { if (replace) stack.pop(); push(stack, id); paint(id) }
  function back() { if (stack.length < 2) return false; stack.pop(); paint(cur()); return true }
  /** Back from the phone or the browser: from another tab to Home first, then out of the app. */
  function leave() { if (back()) return true; if (signedOut(cur()) || cur() === home()) return false; tab(home()); return true }
  function tab(id) { stack = [id]; space = ''; paint(id) }
  function login(then) {
    st.guest = 0; st.flow = ''
    const wait = app === 's' ? 'S-069' : 'P-085', kept = beforeLogin(stack), want = st.want
    st.want = ''
    stack = [wait]; paint(wait)
    timer = setTimeout(() => {
      tab(home())
      // a guest who had to log in goes on with the space they had chosen
      if (kept) { stack = kept; kept.forEach(id => { space = spaceAt(id, space) }); if (want) go(want); else paint(cur()) }
      if (then) go(then)
    }, 650)
  }
  function say(text) {
    const p = phone()
    p.querySelectorAll('.tst').forEach(t => t.remove())
    const bar = p.querySelector('.cta,.nav')
    const note = /sample|separate app/.test(text), sign = note ? 'M12 11v5M12 7.500h0' : 'm5 12.500 4.500 4.500L19 7.500'
    p.insertAdjacentHTML('beforeend', `<div class="tst${note ? ' note' : ''} tx z15 fb W5" role="status" style="bottom:${bar ? p.offsetHeight - bar.offsetTop + 12 : 56}px"><span class="ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${sign}"/></svg></span><span class="f1">${text}</span></div>`)
    const t = p.lastElementChild
    if (!calm()) t.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'ease-out' })
    setTimeout(() => t.remove(), 2600)
  }
  function act(t, el) {
    if (typeof t === 'function') { st.want = ''; t = t(st, el) }
    if (t === null || t === undefined) return false
    if (t === 'done') return true
    if (t === '<') { if (!back()) tab(home()); return true }
    if (t === 'home') { tab(home()); return true }
    if (t === 'space') { paint(toSpace(stack, space)); return true }
    if (t === 'newcode') { countDown(el.closest('.row')); say('We sent a new code.'); return true }
    if (t === 'read') { v.querySelectorAll('.scroll i.bgH').forEach(d => d.remove()); el.style.visibility = 'hidden'; return true }
    if (t === 'faq') return faq(el)
    if (typeof t === 'string') { go(t); return true }
    if (t.set) Object.assign(st, t.set)
    if (t.flow) st.flow = t.flow
    if (t.back) { stack.pop(); if (!stack.length) stack = [home()]; if (!t.then || t.then.say) paint(cur()); if (t.then) act(t.then, el); return true }
    if (t.login) { login(t.then); return true }
    if (t.reset) { Object.assign(st, { guest: 0, first: 0, flow: '' }); tab(t.reset); return true }
    if (t.draft) { tab('P-043'); return true }
    if (t.partner) { openPartner ? openPartner() : say('The Partner app is a separate app.'); return true }
    if (t.tab) { tab(t.tab); return true }
    if (t.go) { go(t.go, t.replace); return true }
    if (t.say) { say(t.say); return true }
    return false
  }
  function faq(el) {
    const li = el.closest('.li'), text = li && FAQ[label(li)]
    if (!text) return false
    const next = li.nextElementSibling
    if (next?.dataset.faq) { next.remove(); li.setAttribute('aria-expanded', 'false'); return true }
    li.insertAdjacentHTML('afterend', `<div data-faq="1" class="tx z15 fb W4 c2" style="padding:0 0 14px 42px">${text}</div>`)
    li.setAttribute('aria-expanded', 'true')
    return true
  }

  // ---------- what a tap means
  /** Destination set for exactly this element, or undefined. */
  function find(e, id = cur()) {
    if (e.dataset.go) return screens[e.dataset.go] ? e.dataset.go : undefined
    const map = R[id]
    if (!map || !e.matches(TAP)) return undefined
    const text = label(e)
    if ((e.matches('.ib,.ib18,.rd') || (e.matches('.hl-g') && !text)) && map['@' + iconOf(e)] !== undefined) return map['@' + iconOf(e)]
    if (text.length < 190) {
      if (map[text] !== undefined) return map[text]
      for (const k in map) if (k[0] === '.' && e.matches(k)) return map[k]
      for (const k in map) if (k[0] === '~' && text.includes(k.slice(1))) return map[k]
    }
    return undefined
  }
  /** Like find, plus the behaviour every screen shares. */
  function meaning(e, id) {
    const f = find(e, id)
    if (f) return f
    if (e.matches('.ib,.ib18,.rd,.hl-b,.shx')) { const i = iconOf(e); if (/^(back|x|heart)$/.test(i)) return i; if (e.parentElement.nextElementSibling?.matches('[style*="repeat(7"]')) return 'month' }
    if (e.matches('.ch,.sgp span,.r') || group(e)) return 'select'
    return undefined
  }
  const SEL = /\b(on|fi|bgA|bgY)\b/
  /** Choices drawn side by side, one or more of them chosen. */
  function group(e) {
    if (!e.matches('.ch,.sgp span,.sq,.opt,.r,.col.ctr') || e.closest('.nav,.card,.av')) return null
    const all = [...e.parentElement.children].filter(c => c.tagName === e.tagName && c.children.length <= e.children.length + 1 && label(c))
    const on = all.filter(c => SEL.test(c.className))
    return all.length > 1 && on.length && on.length < all.length + 1 && all.every(c => c.matches('.ch,.sgp span,.sq,.opt,.r,.col.ctr')) ? { all, on } : null
  }
  const look = (e, from) => { e.className = from.c; e.style.cssText = from.s }
  const read = e => ({ c: e.className, s: e.style.cssText })
  /** Tiles of which any number can be chosen, also none or all. */
  const looks = new WeakMap()
  function chooseMany(e) {
    const row = e.parentElement
    if (!looks.has(row)) {
      const all = [...row.children], on = all.find(c => SEL.test(c.className)), off = all.find(c => !SEL.test(c.className))
      looks.set(row, { on: read(on), off: read(off) })
    }
    look(e, looks.get(row)[SEL.test(e.className) ? 'off' : 'on'])
    button(e, '')
    pressed(row)
  }
  /** The colour shows what is chosen; this says it to a screen reader. */
  const pressed = row => [...row.children].forEach(c => { if (c.matches('.sq[role=button]')) c.setAttribute('aria-pressed', SEL.test(c.className)) })
  function choose(e) {
    if (cur() === 'P-033' && e.matches('.sq')) { chooseMany(e); return true }
    const g = group(e)
    if (!g) { if (e.matches('.ch')) { e.classList.toggle('on'); return true } return false }
    if (g.on.length === 1) {
      if (g.on[0] === e) return true
      const a = read(e), b = read(g.on[0])
      look(e, b); look(g.on[0], a)
    } else {
      const other = g.all.find(c => g.on.includes(c) !== g.on.includes(e))
      if (other) look(e, read(other))
    }
    g.all.forEach(c => { if (c.matches('.sq')) button(c, '') })
    pressed(e.parentElement)
    e.tabIndex = 0
    return true
  }
  function day(e) {
    const i = e.closest('[style*="repeat(7"] i')
    if (!i || !/^\d+$/.test(i.textContent) || i.classList.contains('c3')) return false
    const on = i.closest('[style*="repeat(7"]').querySelector('i.bgK')
    if (on && on !== i) { const a = read(i); look(i, read(on)); look(on, a); retitle() }
    return true
  }
  // The main button repeats the chosen day and time.
  function retitle() {
    const d = v.querySelector('[style*="repeat(7"] i.bgK'), t = v.querySelector('.ch.on,.ch.fi')
    if (!d || !/^S-0(42|9[12]|45)$|^P-063$/.test(cur())) return
    const to = { day: d.textContent, name: weekday(d.textContent), time: t ? label(t) : '' }
    if (cur() === 'S-042') st.visit = to
    v.querySelectorAll('.cta .btn.pri,.scroll .tx').forEach(b => { if (/^(Request|Ask for|Suggest|Times on)/.test(label(b))) rewrite(b, to) })
  }
  const weekday = d => ['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'][(+d - 1) % 7]
  /** Puts the chosen day and time into words such as "Tue 22 Dec, 10:00 AM". */
  function rewrite(root, { day, name, time }) {
    const walk = document.createTreeWalker(root, 4)
    for (let n = walk.nextNode(); n; n = walk.nextNode()) {
      n.data = n.data.replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun)\s\d+\sDec/, `${name}\u00a0${day}\u00a0Dec`)
      if (time) n.data = n.data.replace(/\d+:\d\d\s[AP]M/, time.replace(' ', '\u00a0'))
      if (n.data === 'Tue') n.data = name
      if (n.data === '22') n.data = day
    }
  }
  function shared(el) {
    const heart = el.closest('[data-save]')
    if (heart) {
      if (st.guest) { st.want = ''; go('S-017'); return true }
      const k = heart.dataset.save, on = !saved.has(k)
      on ? saved.add(k) : saved.delete(k)
      v.querySelectorAll(`[data-save="${k}"]`).forEach(h => { h.firstElementChild.classList.toggle('on', on); h.setAttribute('aria-pressed', on) })
      say(on ? 'Saved. Find it in Activity.' : 'Removed from saved.')
      return true
    }
    const nav = el.closest('.nav.v16>div')
    if (nav) { const f = TABS[app][label(nav)]; if (f) tab(f(st)); return true }
    const ib = el.closest('.ib,.ib18,.rd,.hl-b,.shx')
    if (ib) {
      const i = iconOf(ib)
      if (i === 'back' || i === 'x') { if (!back()) tab(home()); return true }
      if (ib.closest('.cd,.sheet') && ib.parentElement.nextElementSibling?.matches('[style*="repeat(7"]')) { say('Only December 2026 is in this sample.'); return true }
      if (i === 'heart') { if (st.guest) { st.want = ''; go('S-017') } else { const on = ib.classList.toggle('cH'); ib.querySelector('svg').setAttribute('fill', on ? 'currentColor' : 'none'); say(on ? 'Saved. Find it in Activity.' : 'Removed from saved.') } return true }
    }
    if (el.closest('.dim,.hm-dim')) { if (!back()) tab(home()); return true }
    const mark = el.closest('.sw,.cbx') || el.closest('.li,.row')?.querySelector('.sw,.cbx')
    if (mark) {
      const on = mark.classList.toggle('on')
      mark.setAttribute('aria-checked', on)
      if (mark.matches('.cbx')) { mark.classList.toggle('bgK', on); mark.innerHTML = on ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>' : '' }
      return true
    }
    for (let e = el, n = 0; e && e !== v && n < 6; e = e.parentElement, n++) {
      const r = e.matches('.radio') ? e : [...e.querySelectorAll('.radio')].length === 1 && e.querySelector('.radio')
      if (r) {
        ;[...phone().querySelectorAll('.radio')].forEach(x => { x.classList.toggle('on', x === r); x.setAttribute('aria-checked', x === r) })
        return true
      }
    }
    const cross = el.closest('.ph>span.cW')
    if (cross && /^P-03[78]$/.test(cur())) return removePhoto(cross.parentElement)
    if (day(el)) return true
    const c = el.closest('.ch,.sgp span,.r') || [el, el.parentElement, el.parentElement?.parentElement, el.parentElement?.parentElement?.parentElement].find(e => e?.matches?.('.sq,.opt,.col.ctr') && (group(e) || looks.has(e.parentElement)))
    if (c && choose(c)) { retitle(); return true }
    return false
  }
  /** Takes a photo out of the listing. When it was the cover, the next one becomes the cover. */
  function removePhoto(photo) {
    const next = photo.parentElement.querySelector(':scope>div>.ph.sq')
    if (next && !photo.parentElement.style.display) { photo.style.backgroundImage = next.style.backgroundImage; next.remove() } else photo.remove()
    const count = [...v.querySelectorAll('.tx')].find(e => /^\d+ of 12 photos$/.test(label(e)))
    if (count) count.textContent = count.textContent.replace(/^\d+/, n => n - 1)
    say('Photo removed.')
    return true
  }
  /** "New code in 0:24" counts down, then becomes a button. */
  function countDown(row) {
    const text = row?.firstElementChild
    if (!text) return
    clearInterval(tick)
    let left = 24
    const face = () => { text.className = 'c2 tx z15 fb W4 ml'; text.removeAttribute('role'); text.removeAttribute('tabindex'); text.innerHTML = `New code in <b class="ink cI tx z15 fb W6">0:${String(left).padStart(2, '0')}</b>` }
    face()
    tick = setInterval(() => {
      if (!text.isConnected) return clearInterval(tick)
      if (--left > 0) return face()
      clearInterval(tick)
      text.className = 'lk tx z15 fb W6'
      text.textContent = 'Send a new code'
      button(text, '')
    }, 1000)
  }
  function tapped(el) {
    if (tapsActivity(el)) { tab(activityOf(cur())); return true }
    if (tapsBack(el)) { if (!back()) tab(home()); return true }
    if (el.closest('.sgp span,.sw,.cbx,.radio,[data-save]') && !R[cur()]?.[label(el)]) return shared(el)
    for (let e = el; e && e !== v; e = e.parentElement) { const f = find(e); if (f !== undefined && act(f, e)) return true }
    return shared(el)
  }
  const onClick = ev => {
    if (ev.target.closest('[role=textbox]')) return
    if (tapped(ev.target)) ev.preventDefault()
  }
  const onKey = ev => {
    if (ev.target.closest('[role=textbox]')) { if (ev.key === 'Enter' && !ev.target.closest('.ta')) { ev.preventDefault(); ev.target.blur() } return }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('[tabindex]')) { ev.preventDefault(); tapped(ev.target) }
    if (ev.key === 'Escape' && v.querySelector('.dim,.hm-dim')) { ev.preventDefault(); if (!back()) tab(home()) }
  }
  v.addEventListener('click', onClick)
  v.addEventListener('keydown', onKey)

  if (start && screens[start]) { if (/^S-01[4-7]/.test(start)) st.guest = 1; stack = [start]; paint(start, false) }
  else { const first = app === 's' ? 'S-001' : 'P-001'; stack = [first]; paint(first, false); timer = setTimeout(() => !dead && tab(app === 's' ? 'S-002' : 'P-002'), 1300) }
  const api = {
    back: leave,
    setHeight() { const p = phone(); if (p) fit(p) },
    reset() { tab(app === 's' ? 'S-002' : 'P-002') },
    destroy() { dead = true; clearTimeout(timer); clearInterval(tick); v.removeEventListener('click', onClick); v.removeEventListener('keydown', onKey); v.replaceChildren(); vo.replaceChildren() },
    get current() { return cur() },
  }
  if (debug) window.__spacely = { ...api, pop: back, go, tab, find, meaning, state: st, get current() { return cur() }, get stack() { return [...stack] }, screens: Object.keys(screens) }
  return api
}
