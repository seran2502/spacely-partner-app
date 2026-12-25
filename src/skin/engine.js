// Runs the screens as an app: draws one screen, finds what a tap means, and keeps the way back.
import { R, TABS, AUTO, FAQ } from './routes.js'
import { draw, fit } from './render.js'
import { TOP_NAVS } from './navs.js'
import art from './data/art.json'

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

export function startApp({ app, v, vo, version, screens, onScreen, openPartner, start, debug }) {
  let V = version
  const st = { guest: 0, first: 0, flow: '' }
  const typed = {}
  const saved = new Set(art.saved)
  let stack = [], timer = 0, dead = false
  const cur = () => stack[stack.length - 1]
  const phone = () => v.querySelector('.phone')
  const home = () => TABS[app].Home(st)
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches

  // ---------- drawing
  function paint(id, anim = true) {
    clearTimeout(timer)
    if (anim) vo.replaceChildren(...v.childNodes)
    const el = draw(V, app, screens[id][2], { section: screens[id][1], guest: st.guest || /^S-01[4-7]/.test(id) })
    v.replaceChildren(el)
    // the visit just asked for keeps the day and time that were chosen
    if (st.visit && /^S-04[34]$/.test(id)) rewrite(el, st.visit)
    fit(el)
    prepare(id, el)
    if (anim && !calm()) {
      v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' })
      vo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' }).onfinish = () => vo.replaceChildren()
    } else vo.replaceChildren()
    const a = AUTO[id]
    if (a) timer = setTimeout(() => act(a.to), a.after)
    onScreen?.(id)
  }

  // Names and roles for keyboard and screen reader, and fields that can be typed in.
  function prepare(id, el) {
    el.querySelectorAll('[data-save]').forEach(h => {
      const on = !st.guest && saved.has(h.dataset.save)
      h.firstElementChild.classList.toggle('on', on)
      button(h, on ? 'Remove from saved' : 'Save space')
      h.setAttribute('aria-pressed', on)
    })
    el.querySelectorAll('.inp').forEach((f, i) => {
      const box = f.matches('.ta') ? f : f.querySelector(':scope>.f1')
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
    el.querySelectorAll('.nav.v16>div').forEach(e => { button(e, ''); if (e.classList.contains('on')) e.setAttribute('aria-current', 'page') })
    el.querySelectorAll('[data-menu]').forEach(e => button(e, e.dataset.menu === 'open' ? '' : 'Close menu'))
    el.querySelector('[data-menu=open]')?.setAttribute('aria-expanded', 'false')
    if (top) [...el.children].forEach(c => { if (c !== top && !c.contains(top)) c.inert = !c.matches('.dim,.hm-dim') })
  }
  function button(e, name) {
    e.setAttribute('role', 'button')
    e.tabIndex = 0
    e.classList.add('tap')
    if (name) e.setAttribute('aria-label', name)
  }

  // ---------- menus and swipes
  const menuOpen = () => phone()?.classList.contains('menu-open')
  function menu(open) {
    const p = phone()
    p.classList.toggle('menu-open', open)
    p.querySelector('[data-menu=open]').setAttribute('aria-expanded', open)
    ;[...p.children].forEach(c => { if (!c.matches('.nav')) c.inert = open })
    p.querySelector(open ? '[data-menu=close]' : '[data-menu=open]').focus({ preventScroll: true })
  }
  let from = null
  const onDown = ev => {
    from = null
    if (V.parts.nav !== 'swipe' || !phone()?.querySelector(':scope>.nav') || phone().querySelector('.dim,.sheet')) return
    // rows that slide keep their own sideways drag
    for (let e = ev.target; e && e !== v; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return
    from = { x: ev.clientX, y: ev.clientY, id: ev.pointerId }
  }
  let swiped = 0
  const onUp = ev => {
    if (!from || from.id !== ev.pointerId) return
    const dx = ev.clientX - from.x, dy = ev.clientY - from.y
    from = null
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.8) return
    const tabs = [...phone().querySelectorAll('.nav.v16>div')], next = tabs[tabs.findIndex(t => t.classList.contains('on')) + (dx < 0 ? 1 : -1)]
    if (!next) return
    swiped = ev.timeStamp
    shared(next)
    if (!calm()) phone().animate([{ transform: `translateX(${dx < 0 ? 60 : -60}px)`, opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 260, easing: 'cubic-bezier(.2,.8,.2,1)' })
  }

  // ---------- moving around
  function go(id, replace) { if (replace) stack.pop(); stack.push(id); paint(id) }
  function back() { if (stack.length < 2) return false; stack.pop(); paint(cur()); return true }
  function tab(id) { stack = [id]; paint(id) }
  function login(then) {
    st.guest = 0; st.flow = ''
    const wait = app === 's' ? 'S-069' : 'P-085'
    stack = [wait]; paint(wait)
    timer = setTimeout(() => { tab(home()); if (then) go(then) }, 650)
  }
  function say(text) {
    const p = phone()
    p.querySelectorAll('.tst').forEach(t => t.remove())
    const bar = p.querySelector(TOP_NAVS.has(V.parts.nav) || V.parts.nav === 'rail' ? '.cta' : '.cta,.nav')
    p.insertAdjacentHTML('beforeend', `<div class="tst bgK cW tx z15 fb W5" role="status" style="bottom:${bar ? p.offsetHeight - bar.offsetTop + 12 : 56}px;padding:10px 16px!important"><span class="f1">${text}</span></div>`)
    const t = p.lastElementChild
    if (!calm()) t.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'ease-out' })
    setTimeout(() => t.remove(), 2600)
  }
  function act(t, el) {
    if (typeof t === 'function') t = t(st, el)
    if (t === null || t === undefined) return false
    if (t === 'done') return true
    if (t === '<') { if (!back()) tab(home()); return true }
    if (t === 'home') { tab(home()); return true }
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
    if (e.matches('.ib,.ib18,.rd') && map['@' + iconOf(e)] !== undefined) return map['@' + iconOf(e)]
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
  function choose(e) {
    const g = group(e)
    if (!g) { if (e.matches('.ch')) { e.classList.toggle('on'); return true } return false }
    if (g.on.length === 1) {
      if (g.on[0] === e) return true
      const a = read(e), b = read(g.on[0]), tick = g.on[0].querySelector(':scope>.bgK')
      look(e, b); look(g.on[0], a)
      if (tick) e.append(tick)
    } else {
      const other = g.all.find(c => g.on.includes(c) !== g.on.includes(e))
      if (other) look(e, read(other))
    }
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
      if (st.guest) { go('S-017'); return true }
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
      if (i === 'heart') { if (st.guest) go('S-017'); else { const on = ib.classList.toggle('cH'); ib.querySelector('svg').setAttribute('fill', on ? 'currentColor' : 'none'); say(on ? 'Saved. Find it in Activity.' : 'Removed from saved.') } return true }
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
    if (day(el)) return true
    const c = el.closest('.ch,.sgp span,.r') || [el, el.parentElement, el.parentElement?.parentElement, el.parentElement?.parentElement?.parentElement].find(e => e?.matches?.('.sq,.opt,.col.ctr') && group(e))
    if (c && choose(c)) { retitle(); return true }
    return false
  }
  function tapped(el) {
    if (el.closest('.sgp span,.sw,.cbx,.radio,[data-save]') && !R[cur()]?.[label(el)]) return shared(el)
    for (let e = el; e && e !== v; e = e.parentElement) { const f = find(e); if (f !== undefined && act(f, e)) return true }
    return shared(el)
  }
  const onClick = ev => {
    if (ev.target.closest('[role=textbox]')) return
    if (ev.timeStamp - swiped < 60) return
    const m = ev.target.closest('[data-menu]')
    if (m || (menuOpen() && !ev.target.closest('.nav'))) { menu(m?.dataset.menu === 'open'); return }
    if (tapped(ev.target)) ev.preventDefault()
  }
  const onKey = ev => {
    if (ev.target.closest('[role=textbox]')) { if (ev.key === 'Enter' && !ev.target.closest('.ta')) { ev.preventDefault(); ev.target.blur() } return }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('[tabindex]')) { ev.preventDefault(); if (ev.target.dataset.menu) menu(ev.target.dataset.menu === 'open'); else tapped(ev.target) }
    if (ev.key === 'Escape' && menuOpen()) { ev.preventDefault(); menu(false); return }
    if (ev.key === 'Escape' && v.querySelector('.dim,.hm-dim')) { ev.preventDefault(); if (!back()) tab(home()) }
  }
  v.addEventListener('click', onClick)
  v.addEventListener('keydown', onKey)
  v.addEventListener('pointerdown', onDown)
  v.addEventListener('pointerup', onUp)

  if (start && screens[start]) { if (/^S-01[4-7]/.test(start)) st.guest = 1; stack = [start]; paint(start, false) }
  else { const first = app === 's' ? 'S-001' : 'P-001'; stack = [first]; paint(first, false); timer = setTimeout(() => !dead && tab(app === 's' ? 'S-002' : 'P-002'), 1300) }
  const api = {
    back,
    setHeight() { const p = phone(); if (p) fit(p) },
    /** Redraws the same screen in another version. */
    setVersion(next) { V = next; const y = phone()?.querySelector('.scroll')?.scrollTop || 0; paint(cur()); const s = phone().querySelector('.scroll'); if (s) s.scrollTop = y },
    reset() { tab(app === 's' ? 'S-002' : 'P-002') },
    destroy() { dead = true; clearTimeout(timer); v.removeEventListener('click', onClick); v.removeEventListener('keydown', onKey); v.removeEventListener('pointerdown', onDown); v.removeEventListener('pointerup', onUp); v.replaceChildren(); vo.replaceChildren() },
    get current() { return cur() },
  }
  if (debug) window.__spacely = { ...api, go, tab, find, meaning, state: st, get current() { return cur() }, screens: Object.keys(screens) }
  return api
}
