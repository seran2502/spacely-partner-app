// Runs the screens as an app: draws one screen, finds what a tap means, and keeps the way back.
import { R, TABS, AUTO, FAQ } from './routes.js'
import { draw, fit, asset, kit } from './render.js'
import art from './data/art.json'
import { push, beforeLogin, spaceAt, toSpace, signedOut, addWayBack, addPhotos, tapsBack, tapsActivity, activityOf } from '../flow/flow.js'
import { forSpace, isSpacePage, nameOf, PAGE_OF } from '../flow/spaces.js'
import { withResults } from '../flow/results.js'
import { openStore } from '../flow/store.js'
import { CODE, codeBoxes } from '../flow/account.js'
import { make } from '../flow/dom.js'
import { seeker, seekerData } from '../flow/seeker.js'
import { partner, partnerData } from '../flow/partner.js'

const TAP = '.btn,.li,.ch,.lk,.ib,.ib18,.rd,.fab,.ws,.srch,.hm-s,.hm-f,.hm-c,.hm-l,.hl-x,.hl-b,.hl-g,.o,.vis0,.tile0,.live0,.lr16,.bx16,.tk19,.ac19,.ut>div,.sgp span,.rr,.cd,.inp,.shx,.sys19>div,.sys19 .tx,.r,.sw,.cbx,.radio,.av,.lr16,.pin,.ac,.sq,.opt,.row,.nx18,.f1.col,.col.ctr,.ph,.photo'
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
  const st = { guest: 0, flow: '', want: '', why: '' }
  /** What this device remembers, and what the open page is about: a space, an enquiry, a visit, a listing. */
  const store = openStore(app, app === 's' ? seekerData : partnerData), { d, save } = store
  const now = {}, about = {}, behind = new Map()
  const seen = {}
  const typed = {}
  const saved = () => d.saved || []
  let stack = [], timer = 0, tick = 0, dead = false
  const cur = () => stack[stack.length - 1]
  const phone = () => v.querySelector('.phone')
  const home = () => TABS[app].Home(st)
  const pieces = {}
  const x = {
    d, save, st, now, say, act, home, asset, codeBoxes, CODE, passwords,
    root: phone, below: () => stack[stack.length - 2], beforeLogin: () => st.kept || beforeLogin(stack),
    kit: () => kit({ guest: !!st.guest, my: model.mine() }),
    /** Draws the page again after a change and stays at the same place. */
    again() { paint(cur(), false, true) },
    forget() { store.clear(); store.keepPlace(null) },
    /** A part of another drawn screen. */
    piece: (id, q) => (pieces[id + q] ||= draw(app, screens[id][2]).querySelector(q).outerHTML),
  }
  const model = (app === 's' ? seeker : partner)(x)
  const page = id => { const to = model.page(id, id in about ? about[id] : now); return screens[to] ? to : id }
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches

  // ---------- drawing
  const scrolled = () => phone()?.querySelector(':scope>.scroll')
  /** from: the page an opening sheet is laid over. */
  function paint(id, anim = true, stay = false, from = null) {
    clearTimeout(timer)
    const top = stay ? scrolled()?.scrollTop : anim === 'back' ? about[id]?.scroll : 0
    if (from) behind.set(id, under(from))
    if (anim) vo.replaceChildren(...v.childNodes)
    now.space = spaceAt(id, now.space)
    const el = draw(app, htmlOf(id), { guest: st.guest || /^S-01[4-7]/.test(id), my: model.mine() })
    v.replaceChildren(el)
    passwords(el)
    try { model.fills[id]?.(el, id) } catch (e) { console.error(id, e) }
    fit(el)
    addPhotos(el, id, { space: now.space || 'amb', url: n => `url(${asset(n + '.webp')})`, seen, own: model.photos?.(id) })
    addWayBack(el, id, isSpacePage(id) ? nameOf(now.space) : '')
    prepare(id, el)
    layOver(el, behind.get(id))
    if (top) scrolled().scrollTop = top
    if (anim && !calm()) {
      v.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 150, easing: 'ease-out' })
      vo.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' }).onfinish = () => vo.replaceChildren()
    } else vo.replaceChildren()
    if (/^(S-007|P-006)$/.test(id)) countDown([...el.querySelectorAll('.row')].find(r => /^New code in/.test(label(r))))
    const a = AUTO[id]
    if (a) timer = setTimeout(() => act(a.to), a.after)
    about[id] = { ...now, scroll: top || 0 }
    keep()
    onScreen?.(id)
  }
  /** Reloading the page opens the same screen again. */
  const keep = () => store.keepPlace({ stack, about: Object.fromEntries(stack.map(id => [id, about[id]])), st: { guest: st.guest, flow: st.flow, want: st.want, why: st.why, by: st.by, draft: st.draft, tab: st.tab, order: st.order } })
  const SHEET = ':scope>.dim,:scope>.hm-dim'
  /** A copy of the page that is open now, without its own sheet. */
  function under(el) {
    const cut = el.querySelector(SHEET), list = [...el.children], part = cut ? list.slice(0, list.indexOf(cut)) : list
    const places = []
    const copies = part.filter(e => !e.matches('.tst')).map(e => {
      const c = e.cloneNode(true), from = [e, ...e.querySelectorAll('.scroll,.fl-tr,.row')], to = [c, ...c.querySelectorAll('.scroll,.fl-tr,.row')]
      from.forEach((f, i) => { if (f.scrollTop || f.scrollLeft) places.push([to[i], f.scrollTop, f.scrollLeft]) })
      return c
    })
    return { copies, places, cls: el.className, css: el.style.cssText }
  }
  function layOver(el, page) {
    const cut = el.querySelector(SHEET)
    if (!page || !cut) return
    while (cut.previousElementSibling) cut.previousElementSibling.remove()
    cut.before(...page.copies)
    el.className = page.cls
    page.copies.forEach(c => { c.inert = true })
    page.places.forEach(([e, t, l]) => { e.scrollTop = t; e.scrollLeft = l })
  }
  /** Drawn dots become a real password field, with an eye that shows the words. */
  function passwords(el) {
    for (const f of el.querySelectorAll('.fl2')) {
      const name = label(f.querySelector('label') || {}) || norm(f.querySelector('label')?.textContent), face = f.querySelector('.inp>.f1')
      if (!/password|Type it again/i.test(name) || !face || face.tagName === 'INPUT') continue
      const input = make('<input type="password" class="fl-in f1 tx z16 fb W4" autocomplete="off">')
      input.setAttribute('aria-label', name)
      input.value = /^[•●·]+$/.test(norm(face.textContent)) ? (/^New|again/.test(name) ? 'chennai2027' : 'spacely2026') : ''
      if (!input.value) input.placeholder = 'At least 8 characters'
      face.replaceWith(input)
      const line = input.parentElement, eye = line.querySelector('svg')
      input.addEventListener('focus', () => line.classList.add('fc')); input.addEventListener('blur', () => line.classList.remove('fc'))
      if (!eye) continue
      const b = make('<span class="fl-eye tap" role="button" tabindex="0" aria-label="Show password" aria-pressed="false"></span>')
      eye.replaceWith(b); b.append(eye)
      b.onclick = e => { e.stopPropagation(); const on = input.type === 'password'; input.type = on ? 'text' : 'password'; b.setAttribute('aria-pressed', on); b.classList.toggle('on', on) }
    }
  }

  /** The screen for the chosen space. Log in, share and report keep that space's own page behind them. */
  function htmlOf(id) {
    const own = screens[id][2], space = now.space
    if (!space || space === 'amb') return own
    if (!/^S-(017|029|031)$/.test(id)) return isSpacePage(id) ? own : forSpace(own, space)
    const behind = document.createElement('template'), top = document.createElement('template')
    behind.innerHTML = screens[PAGE_OF[space]][2]
    top.innerHTML = own
    const phone = top.content.firstElementChild
    for (const part of ['.scroll', '.cta']) phone.querySelector(`:scope>${part}`)?.replaceWith(behind.content.querySelector(part))
    return forSpace(phone.outerHTML, space)
  }

  // Names and roles for keyboard and screen reader, and fields that can be typed in.
  function prepare(id, el) {
    // under an open sheet or dialog the page cannot be used, also not with a keyboard
    const dim = el.querySelector(':scope>.dim')
    for (let e = dim?.previousElementSibling; e; e = e.previousElementSibling) e.inert = true
    // the heart on the page of a space is the same as on its card
    if (/^S-0(17|27|29|31)/.test(id)) for (const h of el.querySelectorAll('.scroll .rd')) if (iconOf(h) === 'heart') {
      const on = !st.guest && saved().includes(now.space || 'amb')
      h.dataset.save = now.space || 'amb'
      h.classList.remove('cH')
      h.innerHTML = `<svg class="hrt0 ${on ? 'on' : ''}" width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20.300l-7.600-7.500a4.950 4.950 0 0 1 7-7l.6.6.6-.6a4.950 4.950 0 0 1 7 7z"/></svg>`
    }
    el.querySelectorAll('[data-save]').forEach(h => {
      const on = !st.guest && saved().includes(h.dataset.save)
      h.firstElementChild.classList.toggle('on', on)
      button(h, on ? 'Remove from saved' : 'Save space')
      h.setAttribute('aria-pressed', on)
    })
    el.querySelectorAll('.inp,.srch').forEach((f, i) => {
      const box = f.matches('.ta') ? f : f.querySelector(':scope>.f1,:scope>.ph')
      if (!box || f.dataset.own || f.querySelector('input') || find(f, id) !== undefined) return
      box.contentEditable = 'plaintext-only'
      if (box.contentEditable !== 'plaintext-only') box.contentEditable = 'true'
      box.spellcheck = false
      box.setAttribute('role', 'textbox')
      box.setAttribute('aria-label', label(f.closest('.fl2')?.querySelector('label') || {}) || 'Text')
      const key = id + i
      if (typed[key] !== undefined && !model.own.has(id)) box.textContent = typed[key]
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
      } else if (meaning(e, id) !== undefined && !e.querySelector('[role=button]')) button(e, label(e) ? '' : { back: 'Back', x: 'Close', msg: 'Chats', chat: 'Chats', phone: 'Call', dots: 'More', target: 'My location', locf: 'My location', bell: 'Notifications', share: 'Share', search: 'Search', heart: 'Save space', send: 'Send message', camera: 'Change photo' }[iconOf(e)] || (e.parentElement.nextElementSibling?.matches('[style*="repeat(7"]') ? (e.previousElementSibling ? 'Next month' : 'Previous month') : 'Open'))
    })
    new Set([...el.querySelectorAll('.sq[role=button]')].filter(e => group(e)).map(e => e.parentElement)).forEach(pressed)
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
  const moveTo = id => { for (const k in now) delete now[k]; Object.assign(now, about[id]); delete now.scroll }
  const leaving = () => { const id = cur(), s = scrolled(); if (about[id] && s) about[id].scroll = s.scrollTop }
  function go(id, replace, keepSearch) {
    if (!keepSearch && model.preset[id]) id = model.search(model.preset[id]).go
    delete about[id]
    id = page(id)
    leaving()
    const el = phone(), opens = screens[id][2].includes('dim"') && el && !/^S-0(69|85)|^P-085/.test(cur())
    if (replace) stack.pop()
    // a page that has become this one meanwhile is returned to as well
    const at = /^P-0(41|50)$/.test(cur()) ? -1 : stack.findIndex(e => page(e) === id)
    if (at >= 0) stack.length = at
    push(stack, id)
    if (!signedOut(id) && id !== 'S-017') st.want = st.heart = ''
    if (!opens) behind.delete(id)
    paint(id, true, false, opens ? el : null)
  }
  /** The page on top may have become another one, for example after a visit was confirmed. */
  function top() {
    const id = cur(), to = page(id)
    moveTo(id)
    if (to === id) return id
    const at = stack.indexOf(to)
    if (at >= 0) stack.length = at + 1; else stack[stack.length - 1] = to
    about[to] = { ...about[id], ...about[to], scroll: 0 }
    return to
  }
  function back() { if (stack.length < 2) return false; stack.pop(); paint(top(), 'back'); return true }
  /** Back as the page wants it: a form with changes asks first. */
  const goBack = () => { const ask = model.routes[cur()]?.['@back']; return ask ? act(ask) : back() }
  /** Back from the phone or the browser: from another tab to Home first, then out of the app. */
  function leave() { if (goBack()) return true; if (signedOut(cur()) || cur() === page(home())) return false; tab(home()); return true }
  function tab(id) { delete about[id]; id = page(id); for (const k in now) delete now[k]; stack = [id]; paint(id) }
  function login(then) {
    const wait = app === 's' ? 'S-069' : 'P-085', kept = st.kept || beforeLogin(stack), want = st.want, heart = st.heart
    Object.assign(st, { guest: 0, want: '', kept: null, heart: '' })
    if (st.flow === 'reset') st.flow = ''
    d.in = true
    if (heart && !d.saved.includes(heart)) d.saved.unshift(heart)
    save()
    stack = [page(wait)]; paint(stack[0])
    timer = setTimeout(() => {
      // a guest who had to log in goes on with the space they had chosen
      if (kept) { stack = kept; if (want) { moveTo(cur()); go(want) } else paint(top()) } else tab(home())
      if (heart) say('Saved. Find it in Activity.')
      if (then) act(then)
    }, 650)
  }
  /** ms: how long the words stay. kind 'note': not a success but a hint. */
  function say(text, ms = 0, kind = '') {
    const p = phone()
    p.querySelectorAll('.tst').forEach(t => t.remove())
    const bar = p.querySelector('.cta,.nav')
    const note = kind === 'note' || /sample|separate app/.test(text), sign = note ? 'M12 10.500v9M12 5h0' : 'm5 12.500 4.500 4.500L19 7.500'
    p.insertAdjacentHTML('beforeend', `<div class="tst${note ? ' note' : ''} tx z15 fb W5" role="status" style="bottom:${bar ? p.offsetHeight - bar.offsetTop + 12 : 56}px"><span class="ic"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${sign}"/></svg></span><span class="f1"></span></div>`)
    const t = p.lastElementChild
    t.lastElementChild.textContent = text
    if (!calm()) t.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 160, easing: 'ease-out' })
    setTimeout(() => t.remove(), ms || 2800)
  }
  function act(t, el) {
    if (typeof t === 'function') t = t(st, el)
    if (t === null || t === undefined) return false
    if (t === 'done') return true
    if (t === '<') { if (!back()) tab(home()); return true }
    if (t === 'home') { tab(home()); return true }
    if (t === 'space') { paint(toSpace(stack, now.space)); return true }
    if (t === 'newcode') { countDown(el.closest('.row')); say('We sent a new code.'); return true }
    if (t === 'read') { v.querySelectorAll('.scroll i.bgH').forEach(d => d.remove()); el.style.visibility = 'hidden'; return true }
    if (t === 'faq') return faq(el)
    if (typeof t === 'string') { go(t); return true }
    if (t.set) Object.assign(st, t.set)
    if (t.flow) st.flow = t.flow
    const after = () => { if (t.then) act(t.then, el); return true }
    if (t.leave) { while (stack.length && t.leave.test(cur())) stack.pop(); if (stack.length) paint(top(), 'back'); else tab(home()); return after() }
    if (t.back) {
      const over = { ...now }
      stack.pop()
      if (!stack.length) stack = [home()]
      // the next page is about the same thing as the sheet that closes
      if (!t.then || t.then.say) paint(top(), 'back'); else Object.assign(now, over)
      return after()
    }
    if (t.login) { login(t.then); return true }
    if (t.fresh) { stack = [t.fresh]; paint(t.fresh); return after() }
    if (t.reset) { Object.assign(st, { guest: 0, flow: '', want: '', why: '', kept: null, draft: null }); tab(t.reset); return after() }
    if (t.draft) { tab('P-043'); return true }
    if (t.partner) { openPartner ? openPartner() : say('The Partner app is a separate app.'); return true }
    if (t.tab) { tab(t.tab); return after() }
    if (t.go) { if (typeof t.go === 'object') return act(t.go, el); go(t.go, t.replace, t.keep); return after() }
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
    const tap = e.matches(TAP)
    // what the app remembers decides first; 0 means that this is not a target here
    const own = model.routes[id] && lookUp(e, model.routes[id], true)
    if (own !== undefined) return own === 0 ? undefined : own
    if (e.dataset.go) return screens[e.dataset.go] ? e.dataset.go : undefined
    return tap && R[id] ? lookUp(e, R[id]) : undefined
  }
  function lookUp(e, map, any) {
    if (!any || e.matches(TAP)) {
      const text = label(e)
      if ((e.matches('.ib,.ib18,.rd') || (e.matches('.hl-g') && !text)) && map['@' + iconOf(e)] !== undefined) return map['@' + iconOf(e)]
      if (text.length < 190) {
        if (Object.hasOwn(map, text)) return map[text]
        for (const k in map) if (k[0] === '.' && e.matches(k)) return map[k]
        for (const k in map) if (k[0] === '~' && text.includes(k.slice(1))) return map[k]
      }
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
  function chooseMany(e) {
    look(e, phone().tileLook[SEL.test(e.className) ? 'off' : 'on'])
    button(e, '')
    pressed(e.parentElement)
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
  /** What every screen does: hearts, tabs, Back, switches and choices. Then the app takes in what was chosen. */
  function shared(el) { const id = cur(), ok = usual(el); if (ok && ok !== 'moved' && id === cur()) model.read[id]?.(phone()); return !!ok }
  function usual(el) {
    const heart = el.closest('[data-save]')
    if (heart) {
      const k = heart.dataset.save
      if (app === 'p') { say('Seekers use this. You are looking at a preview.', 0, 'note'); return 'moved' }
      if (st.guest) { Object.assign(st, { want: '', why: 'save', heart: k }); go('S-017'); return 'moved' }
      const on = !saved().includes(k)
      d.saved = on ? [k, ...d.saved] : d.saved.filter(s => s !== k)
      save()
      if (cur() === 'S-053') { if (page('S-053') === 'S-053') x.again(); else tab('S-053') }
      else v.querySelectorAll(`[data-save="${k}"]`).forEach(h => { h.firstElementChild.classList.toggle('on', on); h.setAttribute('aria-pressed', on); h.setAttribute('aria-label', on ? 'Remove from saved' : 'Save space') })
      say(on ? 'Saved. Find it in Activity.' : 'Removed from saved.')
      return 'moved'
    }
    const nav = el.closest('.nav.v16>div')
    if (nav) { const f = TABS[app][label(nav)]; if (f) tab(f(st)); return 'moved' }
    const ib = el.closest('.ib,.ib18,.rd,.hl-b,.shx')
    if (ib) {
      const i = iconOf(ib)
      if (i === 'back' || i === 'x') { if (!back()) tab(home()); return true }
      if (ib.closest('.cd,.sheet') && ib.parentElement.nextElementSibling?.matches('[style*="repeat(7"]')) { say('Only December 2026 is in this sample.'); return true }
      if (i === 'heart') { if (st.guest) { Object.assign(st, { want: '', why: 'save' }); go('S-017') } else { const on = ib.classList.toggle('cH'); ib.querySelector('svg').setAttribute('fill', on ? 'currentColor' : 'none'); say(on ? 'Saved. Find it in Activity.' : 'Removed from saved.') } return true }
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
    const c = el.closest('.ch,.sgp span,.r') || [el, el.parentElement, el.parentElement?.parentElement, el.parentElement?.parentElement?.parentElement].find(e => e?.matches?.('.sq,.opt,.col.ctr') && (group(e) || (phone().tileLook && e.matches('.sq.col.ctr'))))
    if (c && choose(c)) return true
    return false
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
    if (tapsActivity(el) && activityOf(cur())) { tab(activityOf(cur())); return true }
    if (tapsBack(el)) { if (!goBack()) tab(home()); return true }
    if (el.closest('.sgp span,.sw,.cbx,.radio,[data-save]') && find(el) === undefined) return shared(el)
    for (let e = el; e && e !== v; e = e.parentElement) { const f = find(e); if (f !== undefined && act(f, e)) return true }
    return shared(el)
  }
  const onClick = ev => {
    if (ev.target.closest('[role=textbox],input')) return
    if (tapped(ev.target)) ev.preventDefault()
  }
  const onKey = ev => {
    if (ev.target.closest('[role=textbox],input,textarea')) { if (ev.key === 'Enter' && !ev.target.closest('.ta,textarea')) { ev.preventDefault(); ev.target.blur() } return }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('[tabindex]')) { ev.preventDefault(); ev.target.click() }
    if (ev.key === 'Escape' && v.querySelector('.dim,.hm-dim')) { ev.preventDefault(); if (!back()) tab(home()) }
  }
  v.addEventListener('click', onClick)
  v.addEventListener('keydown', onKey)

  const place = start ? null : store.place()
  if (start && screens[start]) { if (/^S-01[4-7]/.test(start)) st.guest = 1; if (model.preset[start]) { model.search(model.preset[start]); start = 'S-022' } stack = [start]; model.open(start); paint(start, false) }
  else if (place?.stack?.length && place.stack.every(id => screens[id]) && !/^(S-001|P-001)$/.test(place.stack.at(-1))) {
    // the page was loaded again: go on where it was
    Object.assign(st, place.st); Object.assign(about, place.about); stack = place.stack
    if (/^(S-069|P-085)$/.test(cur())) tab(home()); else paint(top(), 'back')
  } else {
    if (!d.remember) d.in = false
    const first = app === 's' ? 'S-001' : 'P-001'
    stack = [first]; paint(first, false)
    timer = setTimeout(() => !dead && tab(d.in ? home() : app === 's' ? 'S-002' : 'P-002'), 1300)
  }
  const api = {
    back: leave,
    setHeight() { const p = phone(); if (p) fit(p) },
    reset() { tab(app === 's' ? 'S-002' : 'P-002') },
    destroy() { dead = true;  clearTimeout(timer); clearInterval(tick); v.removeEventListener('click', onClick); v.removeEventListener('keydown', onKey); v.replaceChildren(); vo.replaceChildren() },
    get current() { return cur() },
  }
  if (debug) window.__spacely = { ...api, pop: back, go, tab, find, meaning, state: st, data: d, now, act, get current() { return cur() }, get stack() { return [...stack] }, screens: Object.keys(screens) }
  return api
}
