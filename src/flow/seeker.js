// Spacely: what a seeker saves, asks and books, and how the drawn screens show it.
import art from '../skin/data/art.json'
import { bigCard, mapCard } from '../skin/parts.js'
import { badge } from '../design/icons.js'
import { account } from './account.js'
import { chatList, chatPage, chatField, today, NOW } from './chat.js'
import { PAGE_OF, nameOf, facts } from './spaces.js'
import * as S from './search.js'
import { all, by, first, put, row, swap, nb, esc, make, count, when, plus, TODAY, dayTile, calendar, stepper, track, editable, field, box, value, fill, check, fail, chosen, pickedText, radio, badgeHtml, textOf, isEmail, isPhone, rupees, norm } from './dom.js'

const PLACE = {
  amb: 'Plot 14, 3rd Main Road, Ambattur Industrial Estate, Chennai 600058', gui: 'Block 8, Guindy Industrial Estate, Chennai 600032', red: 'Shed 5, GNT Road, Red Hills, Chennai 600052',
  mad: 'Bay 3, Madhavaram High Road, Chennai 600060', bay: 'Plot 22, 2nd Main Road, Ambattur, Chennai 600053', vel: '2nd floor, 100 Feet Road, Velachery, Chennai 600042',
  tna: '6 Usman Road, T. Nagar, Chennai 600017', per: 'Unit 9, Perungudi Industrial Estate, Chennai 600096',
}

/** What a new device starts with: Priya has three saved spaces, three enquiries and five visits. */
export const seekerData = () => ({
  account: { name: 'Priya Sharma', business: 'Sharma Distributors', email: 'priya@sharmadistributors.example', phone: '+91 98401 55210' },
  in: false, language: 'English', switches: {}, remember: true, seen: false,
  saved: [...art.saved], recent: [['amb', 1], ['gui', 1], ['red', 0], ['ora', 0]], area: 'Ambattur',
  filter: { ...S.NONE }, sort: 'Best match',
  past: [
    { t: 'Ambattur warehouse', s: '1,500+ sq. ft.', f: { area: 'Ambattur', kinds: ['Warehouse'], size: 1500 } },
    { t: 'Cold storage near Red Hills', s: 'Up to ₹20,000', f: { area: 'Red Hills', kinds: ['Cold storage'], rent: 20000 } },
    { t: 'Guindy commercial', s: 'Any size', f: { area: 'Guindy', kinds: ['Commercial'] } },
  ],
  forms: {},
  enquiries: [
    { id: 1, space: 'amb', date: '2026-12-18', at: '18 Dec, 4:20 PM', size: 1800, use: 'Storage', move: '2027-01-01', months: 3, by: 'WhatsApp', msg: 'We store packaged food for 3 months. Is the loading dock open on Sundays?', status: 'replied', reply: '19 Dec, 9:05 AM', text: 'Yes, the loading dock is open on Sundays, 8 AM to 2 PM. 1,800 sq. ft. for 3 months works. Would you like to visit?' },
    { id: 2, space: 'gui', date: '2026-12-16', at: '16 Dec, 11:10 AM', size: 2400, use: 'Selling', move: '2027-01-04', months: 6, by: 'Email', msg: 'We need a showroom for 6 months. Is parking open on Sundays?', status: 'replied', reply: '16 Dec, 5:30 PM', text: 'Yes, parking is open all week. Come and see the space.' },
    { id: 3, space: 'red', date: '2026-12-16', at: '16 Dec, 3:45 PM', size: 1200, use: 'Storage', move: '2027-01-01', months: 3, by: 'WhatsApp', msg: 'We store packaged food for 3 months. Is the yard open on Sundays?', status: 'replied', reply: '17 Dec, 10:15 AM', text: 'Yes, the yard is open every day until 8 PM.' },
  ],
  visits: [
    { id: 1, space: 'amb', date: '2026-12-22', time: '10:00 AM', note: 'I’d like to see the loading dock.', status: 'requested' },
    { id: 2, space: 'gui', date: '2026-12-23', time: '2:00 PM', note: 'Can I see the power backup?', status: 'confirmed' },
    { id: 3, space: 'red', date: '2026-12-22', time: '10:00 AM', note: 'I’d like to see the yard.', status: 'newtime', to: ['2026-12-26', '11:30 AM'], why: 'I’m at another site on Tuesday morning.' },
    { id: 4, space: 'ora', date: '2026-12-14', time: '11:00 AM', note: '', status: 'completed', stars: 0 },
    { id: 5, space: 'vel', date: '2026-12-11', time: '3:00 PM', note: '', status: 'cancelled', off: '2026-12-10' },
  ],
  chats: [
    { space: 'amb', time: NOW, list: [['Fri 18 Dec'], ['me', 'We store packaged food for 3 months. Is the loading dock open on Sundays?', '4:20 PM'], ['Sat 19 Dec'], ['', 'Yes, the loading dock is open on Sundays, 8 AM to 2 PM. 1,800 sq. ft. for 3 months works. Would you like to visit?', '9:05 AM'], ['me', 'Yes please. Is Tuesday morning okay?', '9:12 AM'], ['Today'], ['visit']] },
    { space: 'gui', time: '7:41 AM', isNew: true, list: [['Wed 16 Dec'], ['me', 'We need a showroom for 6 months. Is parking open on Sundays?', '11:10 AM'], ['', 'Yes, parking is open all week. Come and see the space.', '5:30 PM'], ['Today'], ['visit'], ['', 'See you Wednesday at 2.', '7:41 AM']] },
    { space: 'red', time: 'Thu', isNew: true, list: [['Wed 16 Dec'], ['me', 'We store packaged food for 3 months. Is the yard open on Sundays?', '3:45 PM'], ['Thu 17 Dec'], ['', 'Yes, the yard is open every day until 8 PM.', '10:15 AM'], ['visit'], ['', 'Can we do Saturday 11:30 instead?', '10:20 AM']] },
  ],
})

export function seeker(x) {
  const { d, save, st, say, now } = x, u = () => x.kit(), names = k => (k === 'ora' ? { n: 'Oragadam Industrial Shed', who: 'Suresh N.', f: 'Suresh' } : facts(k))
  const acc = account(x, {
    login: ['S-003', 'S-004', 'S-013'], wrongLogin: 'S-004', code: 'S-007', codeRight: 'S-008', codeWrong: 'S-009', codeEnded: 'S-010', reset: 'S-011', mobile: 'S-081',
    newPassword: 'S-012', passwordDone: 'S-013', changePassword: 'S-063', language: 'S-065', switches: 'S-064',
  })
  const R = { ...acc.routes }, F = { ...acc.fills }, read = { ...acc.read }
  const route = (id, map) => id.split(' ').forEach(i => { R[i] = { ...R[i], ...map } })
  const show = (ids, fn) => ids.split(' ').forEach(i => { const a = F[i]; F[i] = a ? el => { a(el); fn(el, i) } : el => fn(el, i) })
  const id = list => Math.max(0, ...list.map(e => e.id)) + 1

  // ---------- sign up
  const signUp = () => {
    const el = x.root(), name = field(el, 'Full name'), mail = field(el, 'Email'), pass = field(el, 'Password'), box = el.querySelector('.cbx')
    if (!check([[name, value(name).length < 2, 'Enter your name'], [mail, !isEmail(value(mail)), 'Enter a full email, like name@company.com'], [pass, value(pass).length < 8, 'Use at least 8 characters']])) return 'done'
    if (!box.classList.contains('on')) { say('Tick the box to agree to the terms and the privacy policy.', 0, 'note'); return 'done' }
    st.draft = { name: value(name), email: value(mail) }
    return { go: 'S-007', set: { flow: 'signup', by: 'email' } }
  }
  route('S-005 S-006', { 'Sign up': signUp })
  show('S-005 S-006', el => { if (st.draft) { fill(field(el, 'Full name'), st.draft.name); fill(field(el, 'Email'), st.draft.email) } })
  route('S-081', { 'Send code': () => {
    const f = field(x.root(), 'Mobile number'), n = value(f)
    if (!check([[f, !isPhone(n), 'Enter a 10-digit mobile number']])) return 'done'
    d.account.phone = '+91 ' + n.replace(/\D/g, '').slice(-10).replace(/(.{5})/, '$1 ')
    save()
    return { go: 'S-007', set: { by: 'text', flow: 'signup' } }
  }, 'Use email instead': 'S-005' })
  R['S-008'] = { Continue: () => {
    if (st.flow === 'reset') return 'S-012'
    if (st.flow !== 'signup') return { login: 1 }
    // a new account starts empty
    Object.assign(d, { account: { ...d.account, business: '', ...st.draft }, saved: [], recent: [], enquiries: [], visits: [], chats: [], forms: {}, past: [], fresh: true })
    d.in = true; st.guest = 0; st.kept = x.beforeLogin()
    save()
    return { fresh: 'S-082' }
  } }
  show('S-082', el => { fill(field(el, 'Business name'), d.account.business) })
  route('S-082', { 'Save and continue': () => { const f = field(x.root(), 'Business name'); if (!check([[f, !value(f), 'Enter your business name, or tap Skip']])) return 'done'; d.account.business = value(f); save(); return 'S-083' }, Skip: 'S-083' })
  const welcome = { say: 'Account created. You can save spaces and send enquiries now.' }
  route('S-083', { 'Use my location': { login: 1, then: 'S-077' }, 'Choose an area': { login: 1, then: 'S-019' } })
  const settle = back => () => { const t = st.flow === 'signup' ? welcome : undefined; st.flow = ''; return back ? { back: 1, then: t } : { leave: /^S-0(19|77)$/, then: t } }
  route('S-077', { 'Allow while using the app': () => { d.area = 'Ambattur'; save(); return settle()() }, 'Allow once': () => { d.area = 'Ambattur'; save(); return settle()() }, 'Don’t allow': settle(1) })

  // ---------- home and area
  const next = () => d.visits.filter(v => v.status === 'confirmed' || v.status === 'requested' || v.status === 'newtime').sort((a, b) => (a.status === 'confirmed' ? 0 : 1) - (b.status === 'confirmed' ? 0 : 1) || a.date.localeCompare(b.date))[0]
  /** What the home page and the cards need to know. */
  const mine = () => {
    const near = S.nearest(d.area), v = st.guest ? null : next(), w = v && when(v.date)
    return {
      saved: st.guest ? [] : d.saved, area: d.area, km: S.kmOf(d.area), top: near[0], near: near.filter(k => k !== near[0]).slice(0, 3), unread: !d.seen && !d.fresh,
      visit: v && { k: v.space, wd: w.wd, day: w.day, title: { confirmed: 'Visit confirmed', requested: 'Visit requested', newtime: 'New time suggested' }[v.status], line: `${v.time} with ${names(v.space).f}`, where: names(v.space).n },
    }
  }
  const setArea = a => () => { d.area = a; save(); return settle()() }
  route('S-019', { 'Use my current location': 'S-077', '.li': (_, e) => setArea(textOf(e.querySelector('.w5,.W5')))(), '.pin': (_, e) => setArea(textOf(e))() })
  show('S-019', el => {
    radio(all(el, '.radio'), r => textOf(r.closest('.li').querySelector('.W5')) === d.area)
    all(el, '.li').forEach(l => { const a = textOf(l.querySelector('.W5')), pins = Object.keys(S.PIN).filter(p => S.PIN[p] === a); l.append(make(`<span hidden>${pins.join(' ')}</span>`)) })
    all(el, '.pin').forEach(p => { const on = textOf(p) === d.area; p.classList.toggle('on', on) })
  })
  route('S-014 S-018 S-069 S-085', { '.vis0': () => openVisit(next()) })

  // ---------- results, filters and sorting
  const f = () => d.filter
  const found = (g = f()) => S.results(g, d.sort, d.area)
  const where = () => f().q || f().area || 'All of Chennai'
  const chips = (el, sheet) => {
    const row = el.querySelector('.hm-fs')
    if (!row) return
    const X = '<path d="M18 6 6 18M6 6l12 12"></path>', DOWN = '<path d="m6 9 6 6 6-6"></path>'
    const html = [['size', 'Size'], ['rent', 'Rent'], ['kinds', 'Type'], ['move', 'Move in'], ['fac', 'Facilities'], ['checked', 'Checks']].map(([k, name]) => {
      const t = S.label[k](f())
      if (!t && (k === 'fac' || k === 'checked')) return ''
      return `<span class="hm-f ${t ? 'on bgA W6' : 'bgW W5'} tx z15 fb ml" data-part="${k}">${nb(esc(t || name))}<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t ? X : DOWN}</svg></span>`
    }).join('')
    row.innerHTML = html + (S.howMany(f()) || f().q ? '<span class="hm-c tx z15 fb W6 ml">Clear all</span>' : '')
    put(el.querySelector('.hm-s .ell'), where())
    const n = el.querySelector('.fc19'), many = S.howMany(f()) - (f().area && !f().q ? 1 : 0)
    if (n) many > 0 ? (n.textContent = many) : n.remove()
  }
  const cards = keys => keys.map(k => bigCard(u(), u().space(k), { boost: art.spaces[k].pro && !d.sort.startsWith('L') })).join('')
  const list = el => {
    const ls = all(el, '.hm-ls'), keys = found(), head = el.querySelector('.hl-h')
    if (!ls.length) return
    all(el, '.hm-no,.hl-h').forEach(e => { if (e !== head) e.remove() })
    all(el, '.scroll .hm>.btn,.scroll .hm>div:not([class])').forEach(e => e.remove())
    ls.slice(1).forEach(e => e.remove())
    chips(el)
    const col = head.querySelector('.col')
    if (keys.length) {
      col.innerHTML = `<span class="a tx z16 fb W6">${S.spaces(keys.length)} in ${esc(f().area || 'Chennai')}</span><span class="o tx z14 fb W5 ml" style="gap:4px!important">${S.SORTS[d.sort]}<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></span>`
    } else {
      const gone = f().area === 'Oragadam' && S.howMany(f()) === 1, parts = ['kinds', 'size', 'rent', 'move', 'fac', 'checked'].map(k => S.label[k](f())).filter(Boolean).join(', ')
      head.before(make(`<div class="hm-no" style="padding-left:20px!important;padding-right:20px!important"><div class="a tx z18 fh W6">${gone ? 'No free space here yet' : 'No space matches yet'}</div><div class="b c2 tx z15 fb W4 ml">${nb(esc(gone ? 'Nothing is free in Oragadam right now.' : f().q ? `Nothing matches “${f().q}”${parts ? ` with ${parts}` : ''}.` : `Nothing in ${f().area || 'Chennai'} fits: ${parts}.`))}</div></div>`))
      col.innerHTML = '<span class="a tx z16 fb W6">Closest matches</span>'
    }
    ls[0].innerHTML = cards(keys.length ? keys : S.closest(f(), d.area))
  }
  const LISTS = 'S-022 S-022b S-022A S-022G S-022R S-022P S-022M S-022L S-022S S-024 S-024O S-025 S-026 S-076'
  show(LISTS, list)
  /** Pages that are drawn with filters lead to the one results page with those filters set. */
  const PRESET = { 'S-022': {}, 'S-022b': {}, 'S-022L': { sort: 'Lowest rent' }, 'S-022S': { sort: 'Largest space' }, 'S-022A': { area: 'Ambattur' }, 'S-022G': { area: 'Guindy' }, 'S-022R': { area: 'Red Hills' }, 'S-022P': { area: 'Perungudi' }, 'S-022M': { area: 'Madhavaram' }, 'S-024': { area: 'Perungudi', size: 5000, rent: 15000 }, 'S-024O': { area: 'Oragadam' } }
  const look = (g = {}) => { const { sort = 'Best match', ...rest } = g; d.filter = { ...S.NONE, ...rest }; d.sort = sort; save() }
  const search = g => { look(g); return { go: 'S-022', keep: 1 } }
  const same = go => ({ go, keep: 1 })
  const part = p => { st.part = p; st.draftFilter = null; return 'S-025' }
  const lists = {
    '.hl-x': () => part('kinds'), 'Clear all': () => { look({}); x.again(); return 'done' }, Map: 'S-087', '.o': 'S-026', '.hm-s': 'S-020',
    '.hm-f': (_, e) => { const k = e.dataset.part; if (!e.classList.contains('on')) return part(k); Object.assign(d.filter, S.clear[k]); save(); x.again(); return 'done' },
  }
  route('S-022 S-087', lists)
  route('S-087', { List: { go: 'S-022', keep: 1, replace: 1 } })
  const kindOf = { 'S-023': 'Warehouse', 'S-023C': 'Cold storage', 'S-023O': 'Office', 'S-023P': 'Parking', 'S-023I': 'Industrial', 'S-023M': 'Commercial' }
  for (const k in kindOf) route(k, { Filters: () => { look({ kinds: [kindOf[k]] }); return part('size') } })

  // the filter sheet: the names on the left, the choices of one of them on the right
  const PARTS = [['kinds', 'Type', 'Any'], ['area', 'Location', 'All of Chennai'], ['size', 'Size', 'Any'], ['rent', 'Rent', 'Any'], ['move', 'Move in', 'Any date'], ['fac', 'Facilities', 'Any'], ['checked', 'Checks', 'Any']]
  const line = (text, on, many) => `<div class="row g12" style="min-height:46px" role="${many ? 'checkbox' : 'radio'}" aria-checked="${on}" tabindex="0" data-pick><div class="${many ? `cbx ${on ? 'on bgK' : 'bgW'}` : `radio ${on ? 'on' : ''} bgW`}">${many && on ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.500 4.500L19 7.500"/></svg>' : ''}</div><span class="p1 tx z15 fb W${on ? 6 : 4}">${nb(esc(text))}</span></div>`
  show('S-025', el => {
    const sheet = el.querySelector('.sheet'), side = sheet.querySelector('.bgS'), pane = side.nextElementSibling, chart = pane.querySelector('svg'), legend = chart.nextElementSibling
    const g = st.draftFilter ||= { ...f(), kinds: [...f().kinds], fac: [...f().fac] }
    let open = st.part || 'kinds'
    const toggle = (list, v) => (list.includes(v) ? list.filter(e => e !== v) : [...list, v])
    const options = {
      kinds: () => S.KINDS.map(k => [k, g.kinds.includes(k), () => { g.kinds = toggle(g.kinds, k) }, 1]),
      area: () => [['All of Chennai', !g.area, () => { g.area = '' }], ...S.AREAS.map(a => [a, g.area === a, () => { g.area = a }])],
      size: () => [['Any size', 0, 0], ['Under 1,000 sq. ft.', 0, 1000], ['1,000+ sq. ft.', 1000, 0], ['1,500+ sq. ft.', 1500, 0], ['3,000+ sq. ft.', 3000, 0]].map(([t, a, b]) => [t, g.size === a && g.under === b, () => { g.size = a; g.under = b }]),
      rent: () => [0, 20000, 30000, 40000].map(n => [n ? `Up to ${rupees(n)}` : 'Any rent', g.rent === n, () => { g.rent = n }]),
      move: () => [['Any date', ''], ['Now', 'now'], ['By 1 Jan 2027', '2027-01-01'], ['By 15 Jan 2027', '2027-01-15']].map(([t, v]) => [t, g.move === v, () => { g.move = v }]),
      fac: () => S.FACILITIES.map(k => [k, g.fac.includes(k), () => { g.fac = toggle(g.fac, k) }, 1]),
      checked: () => [['Papers verified', g.checked, () => { g.checked = !g.checked }, 1]],
    }
    const draw = () => {
      side.innerHTML = PARTS.map(([k, name, none]) => {
        const on = k === open, t = S.label[k](g)
        return `<div class="col ${on ? 'bgW' : ''}" role="tab" aria-selected="${on}" tabindex="0" data-part="${k}" style="height:66px;justify-content:center;padding:0 8px 0 16px;position:relative">${on ? '<i class="bgK cW" style="position:absolute;left:0;top:10px;bottom:10px;width:4px;border-radius:0 4px 4px 0"></i>' : ''}<span class="w6 tx z15 fb W6">${name}</span><span class="p3 ell ${t ? 'W6' : 'c2 W4'} tx z13 fb">${nb(esc(t || none))}</span></div>`
      }).join('')
      const list = options[open]()
      pane.innerHTML = `<div class="c2 tx z14 fb W5 ml" style="margin-bottom:6px">${{ rent: 'Monthly rent', checked: 'What we have checked', fac: 'The space has', kinds: 'Kind of space', area: 'Area', size: 'Free space', move: 'Free from' }[open]}</div>`
      if (open === 'rent') {
        const x1 = g.rent ? 230 * (g.rent - 5000) / 55000 : 230
        pane.append(make(`<div class="num tx z20 fh W6">${g.rent ? nb('Up to ' + rupees(g.rent)) : 'Any rent'}</div>`), chart, legend)
        const rects = [...chart.querySelectorAll('rect')], bars = rects.filter(r => r.getAttribute('height') !== '5'), rail = rects.filter(r => r.getAttribute('height') === '5')
        bars.forEach(b => b.setAttribute('fill', +b.getAttribute('x') + 8 <= x1 ? 'var(--acc)' : 'var(--sf)'))
        rail[1]?.setAttribute('width', x1)
        chart.querySelector('circle').setAttribute('cx', x1)
        chart.style.cursor = 'pointer'
        chart.onclick = e => { e.stopPropagation(); const r = chart.getBoundingClientRect(), n = 5000 + Math.round((55000 * (e.clientX - r.left)) / r.width / 5000) * 5000; g.rent = n >= 60000 ? 0 : Math.max(5000, n); draw() }
      }
      pane.insertAdjacentHTML('beforeend', `<div ${list[0][3] ? 'role="group"' : 'role="radiogroup"'}>${list.map(([t, on, , many]) => line(t, on, many)).join('')}</div>`)
      all(pane, '[data-pick]').forEach((e, i) => { e.onclick = ev => { ev.stopPropagation(); list[i][2](); draw(); all(pane, '[data-pick]')[i]?.focus({ preventScroll: true }) } })
      const n = found(g).length
      put(all(sheet, '.btn.pri').at(-1), `Show ${S.spaces(n)}`)
    }
    side.onclick = e => { const p = e.target.closest('[data-part]'); if (p) { e.stopPropagation(); open = st.part = p.dataset.part; draw() } }
    side.setAttribute('role', 'tablist')
    x.clearPart = everything => { Object.assign(g, everything ? { ...S.NONE, q: g.q } : S.clear[open]); draw() }
    draw()
  })
  route('S-025', { '~Show': () => { d.filter = st.draftFilter; st.draftFilter = null; save(); return { go: 'S-022', keep: 1, replace: 1 } }, Clear: () => { x.clearPart(); return 'done' }, 'Clear all': () => { x.clearPart(1); return 'done' } })
  show('S-026', el => all(el, '.sheet .r').forEach(r => { const on = textOf(r) === d.sort; r.classList.toggle('on', on); r.setAttribute('aria-checked', on) }))
  route('S-026', Object.fromEntries(Object.keys(S.SORTS).map(s => [s, () => { d.sort = s; save(); return { go: 'S-022', keep: 1, replace: 1 } }])))

  show('S-087', el => {
    chips(el)
    const keys = found(), pins = all(el, '.pin'), AT = { amb: [22, 361], red: [40, 240], mad: [74, 274], gui: [51, 546], bay: [17, 436], vel: [58, 640], tna: [66, 470], per: [82, 598] }
    pins[0].before(...keys.map((k, i) => { const p = pins[i ? 1 : 0].cloneNode(true); p.style.left = AT[k][0] + '%'; p.style.top = AT[k][1] + 'px'; put(p.querySelector('b'), art.spaces[k].r); p.dataset.go = PAGE_OF[k]; p.setAttribute('aria-label', `${nameOf(k)}, ${art.spaces[k].r} a month`); return p }))
    pins.forEach(p => p.remove())
    const strip = el.querySelector('.hs.g10')
    strip.innerHTML = keys.map(k => mapCard(u(), u().space(k))).join('') || `<div class="cd bgW tx z15 fb W5" style="padding:16px;border-radius:16px">No space matches these filters.</div>`
  })

  // ---------- typing a search
  route('S-020', {
    '.srch': 'S-021', '.ws': 'S-021', '.hm-s': 'S-021',
    '.ch': (_, e) => search({ area: textOf(e) }),
    '.bx16': (_, e) => { const p = d.past[+e.dataset.n]; return search(p.f) },
    Clear: () => { d.past = []; save(); x.again(); return 'done' },
  })
  show('S-020', el => {
    const rows = all(el, '.bx16'), box = rows[0]?.parentElement
    if (!box) return
    if (!d.past.length) { box.previousElementSibling.remove(); box.remove(); return }
    const one = rows[0]
    box.replaceChildren(...d.past.map((p, i) => {
      const r = one.cloneNode(true), [a, b] = r.querySelectorAll('.f1 span')
      put(a, p.t); put(b, p.s); r.dataset.n = i
      const cross = r.lastElementChild, x1 = make('<span class="ib fl-x" role="button" tabindex="0"></span>')
      x1.setAttribute('aria-label', `Remove ${p.t}`)
      cross.replaceWith(x1); x1.append(cross)
      x1.onclick = e => { e.stopPropagation(); d.past.splice(i, 1); save(); x.again() }
      return r
    }))
  })
  const typedSearch = q => {
    q = norm(q)
    if (!q) return 'done'
    const area = Object.values(S.PIN).find(a => a.toLowerCase() === q.toLowerCase()) || S.PIN[q], kind = S.KINDS.find(k => k.toLowerCase() === q.toLowerCase().replace(/s$/, ''))
    const g = area ? { area } : kind ? { kinds: [kind] } : { q }
    remember(q, g)
    return search(g)
  }
  const remember = (t, g) => { d.past = [{ t, s: S.spaces(S.results({ ...S.NONE, ...g }, '', d.area).length), f: g }, ...d.past.filter(p => p.t.toLowerCase() !== t.toLowerCase())].slice(0, 4); save() }
  show('S-021', el => {
    const srch = el.querySelector('.srch'), face = srch.querySelector('.f1'), out = el.querySelector('.scroll .ct'), rows = all(out, '.row.g12'), T = { area: rows[0], space: rows[2] }, head = first(out, 'Areas'), line = out.querySelector('.hr'), more = out.querySelector('.lk')
    const input = make(`<input class="fl-in tx z15 fb W6" type="search" enterkeyhint="search" aria-label="Area, type or landmark" placeholder="Area, type or landmark">`)
    input.value = st.typing || ''
    face.replaceWith(input)
    const cross = srch.lastElementChild
    cross.setAttribute('role', 'button'); cross.setAttribute('aria-label', 'Clear the search'); cross.tabIndex = 0
    cross.onclick = e => { e.stopPropagation(); input.value = ''; draw(); input.focus() }
    const mark = (t, q) => { const i = q ? t.toLowerCase().indexOf(q.toLowerCase()) : -1; return i < 0 ? esc(t) : `${esc(t.slice(0, i))}<b>${esc(t.slice(i, i + q.length))}</b>${esc(t.slice(i + q.length))}` }
    const draw = () => {
      const q = st.typing = input.value, s = S.suggest(q), parts = []
      cross.style.visibility = q ? '' : 'hidden'
      const add = (title, items) => { if (!items.length) return; const h = head.cloneNode(); h.textContent = title; if (parts.length) h.style.setProperty('padding-top', '20px', 'important'); parts.push(h); items.forEach((r, i) => parts.push(...(i ? [line.cloneNode()] : []), r)) }
      const item = (tpl, t, sub, act) => { const r = tpl.cloneNode(true), [a, b] = r.querySelectorAll('.f1>span'); a.innerHTML = mark(t, q.trim()); put(b, sub); r.dataset.own = 1; r.tabIndex = 0; r.setAttribute('role', 'button'); r.classList.add('tap'); r.onclick = e => { e.stopPropagation(); x.act(act()) }; return r }
      add('Areas', s.areas.map(a => item(T.area, a, S.inArea(a) ? `Chennai, ${S.spaces(S.inArea(a))}` : 'No free space now', () => { remember(a, { area: a }); return search({ area: a }) })))
      add('Kinds of space', s.kinds.map(k => { const n = S.KEYS.filter(e => art.spaces[e].ty === k).length; return item(T.area, k, S.spaces(n), () => { remember(k, { kinds: [k] }); return search({ kinds: [k] }) }) }))
      add('Spaces', s.keys.map(k => { const sp = art.spaces[k], r = item(T.space, sp.n, `${sp.sz.toLocaleString('en-IN')} sq. ft., ${sp.r} / month`, () => PAGE_OF[k]); r.querySelector('.ph').style.backgroundImage = u().photo(sp.ph); return r }))
      if (q.trim() && parts.length) { const m = more.cloneNode(true); put(m.querySelector('.f1'), `See all results for “${q.trim()}”`); m.dataset.own = 1; m.tabIndex = 0; m.setAttribute('role', 'button'); m.onclick = e => { e.stopPropagation(); x.act(typedSearch(input.value)) }; parts.push(m) }
      if (!parts.length) parts.push(make(`<div class="hm-no" style="padding:20px 0"><div class="a tx z18 fh W6">Nothing found for “${esc(q.trim())}”</div><div class="b c2 tx z15 fb W4">Check the spelling, or try an area or a kind of space, such as Guindy or office.</div></div>`))
      out.replaceChildren(...parts)
    }
    input.oninput = draw
    input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); x.act(typedSearch(input.value)) } }
    draw()
    setTimeout(() => input.isConnected && input.focus(), 180)
  })

  // ---------- a space
  show('S-027 S-027S S-027G S-027R S-027M S-027C S-027O S-027K S-027I', (el, page) => {
    const k = now.space || 'amb'
    swap(el, new RegExp(`(?<![\\d.])${facts(k).km.replace('.', '\\.').replace(' ', '\\s')}(?=\\s|$|,)`, 'g'), S.kmOf(d.area)[k])
    if (!st.guest || page) { d.recent = [[k, 1], ...d.recent.filter(r => r[0] !== k)].slice(0, 8); save() }
  })
  show('S-088', el => {
    const hm = el.querySelector('.scroll .hm'), heads = all(hm, '.hm-h')
    if (!d.recent.length) { hm.innerHTML = empty('No spaces viewed yet', 'Spaces you open show up here.'); el.querySelector('.ab .lk')?.remove(); return }
    const part = (name, on) => { const keys = d.recent.filter(r => !!r[1] === on).map(r => r[0]); if (!keys.length) return ''; const h = heads[0].cloneNode(true); h.querySelector('span').textContent = name; return h.outerHTML + `<div class="hm-ls" style="padding-left:20px!important;padding-right:20px!important">${cards(keys)}</div>` }
    hm.innerHTML = part('Today', true) + part('Last week', false)
  })
  const empty = (t, b) => `<div class="fl-none"><div class="tx z20 fh W6">${t}</div><div class="c2 tx z15 fb W4">${b}</div><div class="btn pri fw bgK cW tx z16 fb W6 ml">Browse spaces</div></div>`
  route('S-088', { Clear: () => { d.recent = []; save(); x.again(); return 'done' }, 'Browse spaces': 'home' })
  show('S-053', el => {
    const ls = el.querySelector('.hm-ls'), notes = new Map(all(ls, '.card').filter(c => c.querySelector('.more')).map(c => [c.dataset.k, c.querySelector('.more').innerHTML]))
    put(el.querySelector('.hl-h .a'), `${d.saved.length} saved ${d.saved.length === 1 ? 'space' : 'spaces'}`)
    ls.innerHTML = d.saved.map(k => bigCard(u(), u().space(k), { more: notes.get(k) })).join('')
  })
  const WHY = { save: ['Log in to save this space', 'S-017'], visit: ['Log in to request a visit'], chat: ['Log in to chat with the partner'], call: ['Log in to call the partner'] }
  show('S-017', el => { if (WHY[st.why]) put(by(el, 'Log in to send an enquiry'), WHY[st.why][0]) })

  // ---------- an enquiry
  const START = { gui: 2400 }
  const form = k => (d.forms[k] ||= { size: START[k] || +facts(k).need.replace(/,/g, ''), use: 'Storage', move: k === 'gui' ? '2027-01-04' : S.freeFrom(k) || '2027-01-01', months: 3, msg: (k === 'gui' ? facts('amb').ask.replace('loading dock', 'parking').replace('Is the parking', 'Is parking') : facts(k).ask).replace('loading dock', facts(k).place), by: 'WhatsApp' })
  const free = k => +facts(k).sz.replace(/,/g, '')
  const groupOf = (el, title) => { const h = first(el, title); return h ? h.closest('.cd') : null }
  const formPage = (el, live) => {
    const k = now.space || 'amb', g = form(k), max = free(k), size = groupOf(el, 'Space you need'), use = groupOf(el, 'What will you use it for?'), time = groupOf(el, 'When and how long?'), msg = all(el, '.cd').find(c => /^Message to/.test(textOf(c))), rep = all(el, '.cd').find(c => /^How should/.test(textOf(c)))
    all(el, '.cd .et').forEach(e => e.remove())
    size.querySelector('.step').className = 'step bgS'
    const sum = () => {
      const over = g.size > max || g.size < 100, foot = el.querySelector('.cta .f1.col')
      put(foot.children[0], `${g.size.toLocaleString('en-IN')} sq. ft., ${count(g.months, 'month')}`)
      put(foot.children[1], `From ${when(g.move).long}`)
      track(size.querySelector('.trk'), { share: g.size / max, set: s => { g.size = Math.max(100, Math.round((s * max) / 100) * 100); redo() } })
      size.querySelector('.et')?.remove()
      if (over) size.append(make(`<span class="et cE tx z14 fb W5 ml" role="alert" style="margin-top:10px">${nb(g.size > max ? `Only ${max.toLocaleString('en-IN')} sq. ft. is free. Enter ${max.toLocaleString('en-IN')} or less.` : 'Enter at least 100 sq. ft.')}</span>`))
      save()
      return over
    }
    const redo = () => { stepper(size.querySelector('.step'), { value: g.size, min: 100, max, change: v => { g.size = v; sum() } }); sum() }
    redo()
    chosen(all(use, '.sq.col'), e => textOf(e) === g.use)
    put(box(field(time, 'Move-in date')), when(g.move).long)
    chosen(all(time, '.sgp span'), e => parseInt(textOf(e)) === g.months)
    const ta = msg.querySelector('.ta'), left = msg.lastElementChild
    ta.textContent = g.msg
    const length = () => { g.msg = ta.textContent.slice(0, 300); put(left, `${g.msg.length} / 300`); if (ta.textContent.length > 300) { ta.textContent = g.msg; ta.blur() } save() }
    length()
    ta.addEventListener('input', length)
    chosen(all(rep, '.sq.row'), e => textOf(e) === g.by)
    if (live) read[live] = () => { g.use = pickedText(all(use, '.sq.col')); g.months = parseInt(pickedText(all(time, '.sgp span'))) || g.months; g.by = pickedText(all(rep, '.sq.row')); sum() }
  }
  show('S-034 S-035 S-089 S-090', (el, page) => formPage(el, page))
  show('S-074', el => {
    formPage(el)
    const k = now.space || 'amb', g = form(k), btn = el.querySelector('.sheet .btn.pri')
    st.move = g.move
    calendar(el.querySelector('.sheet'), { value: g.move, min: S.freeFrom(k) || TODAY, pick: v => { st.move = v; name() } })
    const name = () => put(btn, `Choose ${when(st.move).wd} ${when(st.move).long}`)
    name()
  })
  route('S-074', { '~Choose': () => { form(now.space || 'amb').move = st.move; save(); return '<' } })
  const send = () => {
    const el = x.root(), k = now.space || 'amb', g = form(k)
    if (el.querySelector('.cta').previousElementSibling && (g.size > free(k) || g.size < 100)) { groupOf(el, 'Space you need').scrollIntoView({ block: 'center' }); say('Check the space you need.', 0, 'note'); return 'done' }
    if (!g.msg.trim()) { const ta = el.querySelector('.ta'); fail(ta.parentElement, 'Write a short message to the partner'); ta.scrollIntoView({ block: 'center' }); return 'done' }
    const e = { id: id(d.enquiries), space: k, date: TODAY, at: `21 Dec, ${NOW}`, isNew: true, ...g, msg: norm(g.msg), status: 'sent' }
    d.enquiries.unshift(e)
    chatWith(k).list.push(...(today(chatWith(k))), ['me', e.msg, NOW])
    chatWith(k).time = NOW
    delete d.forms[k]
    now.enquiry = e.id
    save()
    return { go: 'S-036', replace: 1 }
  }
  route('S-034 S-035 S-089 S-090', { 'Send enquiry': send, '.inp:has([data-i="cal"])': 'S-074' })
  route('S-078', { 'Try again': () => ({ back: 1, then: send() }), Close: '<' })

  const enquiry = () => d.enquiries.find(e => e.id === now.enquiry)
  const active = k => d.visits.find(v => v.space === k && /requested|confirmed|newtime/.test(v.status))
  const pageOfEnquiry = e => ({ sent: 'S-037', replied: 'S-041', cancelled: 'S-040' })[e.status]
  const openEnquiry = e => { now.enquiry = e.id; now.space = e.space; return pageOfEnquiry(e) }
  const visitWord = k => { const v = active(k); return v ? `${when(v.date).date}, ${v.time}` : 'Not booked yet' }
  show('S-036 S-037 S-038 S-039 S-040 S-041', (el, page) => {
    const e = enquiry()
    if (!e) return
    const F1 = names(e.space).f
    row(el, page === 'S-036' ? 'Space' : 'Space needed', `${e.size.toLocaleString('en-IN')} sq. ft.`)
    const move = all(el, '.sm19 span,.kv span').find(s => textOf(s) === 'Move in')
    put(move?.nextElementSibling, when(e.move).long + (page === 'S-036' ? `, for ${count(e.months, 'month')}` : ''))
    row(el, 'Rental period', count(e.months, 'month')); row(el, 'Use', e.use); row(el, 'Reply by', e.by)
    put(by(el, /^“We store packaged food/), `“${e.msg}”`)
    swap(el, /18\sDec,\s4:20\sPM/g, e.at)
    swap(el, /Fri\s18\sDec/g, when(e.date).short)
    swap(el, /19\sDec,\s9:05\sAM/g, e.reply || '')
    const said = by(el, /^Yes, the/)
    if (said && e.text) put(said, e.text)
    const v = active(e.space)
    if (v) {
      swap(el, 'Not booked yet', visitWord(e.space))
      const b = all(el, '.btn').find(b => textOf(b) === 'Request a visit')
      if (b) put(b, 'See visit')
      swap(el, 'Next, see the space in person.', { confirmed: 'Your visit is booked.', requested: `${F1} still has to confirm your visit.`, newtime: `${F1} suggested another time for your visit.` }[v.status])
    }
    if (e.reminded) { const b = all(el, '.btn').find(b => /^Remind/.test(textOf(b))); if (b) { b.classList.add('dis'); put(b, 'Reminder sent today') } }
  })
  const visitFrom = () => { const v = active(now.space || 'amb'); return v ? openVisit(v) : 'S-042' }
  route('S-036', { 'See visit': () => { const v = visitFrom(); return { go: v, replace: 1 } } })
  route('S-037 S-041', { 'See visit': visitFrom })
  route('S-037', { '~Remind ': () => { const e = enquiry(); if (e) { e.reminded = true; save() } return { go: 'S-038', replace: 1 } }, 'Reminder sent today': { say: 'You can send another reminder tomorrow.' } })
  route('S-038', { 'Reminder sent today': { say: 'You can send another reminder tomorrow.' } })
  route('S-039', { 'Cancel enquiry': () => { const e = enquiry(); if (e) { e.status = 'cancelled'; save() } return { back: 1, then: { go: 'S-040', replace: 1 } } } })
  const spacePage = () => PAGE_OF[now.space || 'amb']
  const ask = { amb: 'S-034', gui: 'S-089', red: 'S-090' }, book = { amb: 'S-042', gui: 'S-091', red: 'S-092' }
  const askPage = () => ask[now.space || 'amb'] || 'S-034', bookPage = () => book[now.space || 'amb'] || 'S-042'
  route('S-036', { 'Request a visit': () => ({ go: bookPage(), replace: 1 }) })
  route('S-041 S-051 S-050', { 'Request a visit': bookPage, 'Request a new visit': bookPage, 'Request another time': bookPage })
  route('S-040', { 'Send a new enquiry': askPage })
  // the card of the space opens its page, whichever space it is
  route('S-037 S-038 S-040 S-041 S-044 S-044b S-046 S-048 S-048b S-048G S-050 S-051', { '.cd:has(.ph.sq)': spacePage, '.row:has(>.ph.sq)': spacePage })

  // ---------- a visit
  const visit = () => d.visits.find(v => v.id === now.visit) || null
  const pageOfVisit = v => ({ requested: v.moved ? 'S-044b' : 'S-044', confirmed: v.accepted ? 'S-048b' : v.space === 'gui' ? 'S-048G' : 'S-048', newtime: 'S-046', cancelled: 'S-051', completed: 'S-052' })[v.status]
  const openVisit = v => { now.visit = v.id; now.space = v.space; return pageOfVisit(v) }
  const said = v => `${when(v.date).short}, ${v.time}`
  show('S-043 S-044 S-044b S-048 S-048b S-048G S-049 S-051', (el, page) => {
    const v = visit()
    if (!v) return
    if (page === 'S-051' || page === 'S-049') {
      const tile = el.querySelector('.sq.col.ctr'); if (tile) { dayTile(tile, v.date); put(first(el, /^\d+:\d\d [AP]M$/), v.time) }
      swap(el, /21\sDec/g, when(v.off || TODAY).date)
    }
    swap(el, /\b\w{3}\s\d+\s(Dec|Jan|Feb|Mar),\s\d+:\d\d\s[AP]M/g, said(v))
    const note = first(el, 'Your note')
    if (note) v.note ? put(note.nextElementSibling, v.note) : note.closest('.cd').remove()
    put(by(el, /^Plot 14, 3rd Main Road/), PLACE[v.space])
    if (/^S-048/.test(page)) { const km = S.kmOf(d.area)[v.space]; swap(el, /[\d.]+\skm\saway/g, `${km} away`) }
  })
  show('S-043', el => { const v = visit(); if (v) { row(el, 'When', said(v)) } })
  const twoTiles = (el, a, b) => { const t = all(el, '.sq.col.ctr').slice(0, 2); [a, b].forEach(([date, time], i) => { dayTile(t[i], date); put(t[i].nextElementSibling.lastElementChild, time) }) }
  show('S-046 S-047', el => {
    const v = visit()
    if (!v?.to) return
    twoTiles(el, [v.date, v.time], v.to)
    const to = `${when(v.to[0]).short}, ${v.to[1]}`
    swap(el, /Tue\s22\sDec,\s10:00\sAM/g, said(v)); swap(el, /instead of Tue\s22\sDec/g, `instead of ${when(v.date).short}`)
    swap(el, /Thu\s24\sDec,\s11:30\sAM/g, to)
    put(by(el, /^“I’m at another/), `“${v.why}”`)
  })
  route('S-046', { '~Accept ': 'S-047', 'Pick another time': 'S-045' })
  const accept = () => { const v = visit(); if (v) { [v.date, v.time] = v.to; delete v.to; v.status = 'confirmed'; v.accepted = true; save() } return { back: 1, then: { go: 'S-048b' } } }
  route('S-047', { '~Accept ': accept, 'Pick another time': { back: 1, then: 'S-045' } })
  route('S-049', { 'Cancel visit': () => { const v = visit(); if (v) { v.status = 'cancelled'; v.off = TODAY; save() } return { back: 1, then: { go: 'S-051', replace: 1 } } } })

  // picking a day and a time
  const picker = (el, page, start, words, min = plus(TODAY, 1)) => {
    const key = page + (now.space || 'amb')
    if (st.pick?.key !== key) st.pick = { key, date: start[0], time: start[1], note: start[2] || '' }
    const p = st.pick, chips = all(el, '.ch').filter(c => /^\d+:\d\d/.test(textOf(c))), btn = all(el, '.cta .btn.pri').at(-1), head = by(el, /^Times on/)
    const name = () => { put(btn, `${words} ${when(p.date).short}, ${p.time}`); put(head, `Times on ${when(p.date).short}`); if (page === 'S-045') { const t = all(el, '.sq.col.ctr')[1]; dayTile(t, p.date); put(t.nextElementSibling.lastElementChild, p.time) } }
    calendar(el, { value: p.date, min, pick: v => { p.date = v; name() } })
    chosen(chips, c => textOf(c) === p.time)
    const ta = el.querySelector('.ta')
    if (ta) { ta.textContent = p.note; ta.addEventListener('input', () => { p.note = ta.textContent }) }
    read[page] = () => { p.time = pickedText(chips) || p.time; name() }
    name()
  }
  const NOTE = k => ({ gui: 'Can I see the power backup?', amb: 'I’d like to see the loading dock.' })[k] || `I’d like to see the ${facts(k).place}.`
  show('S-042 S-091 S-092', (el, page) => { const k = now.space || 'amb'; picker(el, page, [...(k === 'gui' ? ['2026-12-23', '2:00 PM'] : ['2026-12-22', '10:00 AM']), NOTE(k)], 'Request') })
  const request = () => {
    const k = now.space || 'amb', p = st.pick, old = active(k)
    if (old) { old.status = 'cancelled'; old.off = TODAY }
    const v = { id: id(d.visits), space: k, date: p.date, time: p.time, note: norm(p.note), status: 'requested' }
    d.visits.unshift(v)
    const c = chatWith(k); c.list = c.list.filter(m => m[0] !== 'visit'); c.list.push(...today(chatWith(k)), ['visit']); c.time = NOW
    now.visit = v.id; st.pick = null
    save()
    return { go: 'S-043', replace: 1 }
  }
  route('S-042 S-091 S-092', { '.btn.pri': request })
  R['S-043'] = { 'View visit': () => { const v = visit(); return { go: v ? pageOfVisit(v) : 'S-044', replace: 1 } } }
  show('S-045', el => {
    const v = visit() || active(now.space || 'amb')
    if (!v) return
    now.visit = v.id
    twoTiles(el, [v.date, v.time], [plus(v.date, 1), '11:30 AM'])
    picker(el, 'S-045', [plus(v.date, 1), '11:30 AM'], 'Ask for')
  })
  route('S-045', { '.btn.pri': () => {
    const v = visit(), p = st.pick
    if (v) { if (v.date === p.date && v.time === p.time) { say('This is the time you already have. Pick another one.', 0, 'note'); return 'done' } Object.assign(v, { date: p.date, time: p.time, status: 'requested', moved: true }); delete v.to; delete v.accepted; st.pick = null; save() }
    return { go: 'S-044b', replace: 1 }
  } })
  // rating a visit
  show('S-052', el => {
    const v = visit() || d.visits.find(v => v.status === 'completed'), stars = all(el, '.row svg').filter(s => s.getAttribute('width') === '42'), text = by(el, '4 of 5')
    if (!v) return
    const draw = () => { stars.forEach((s, i) => { const on = i < v.stars; s.setAttribute('fill', on ? 'var(--ink)' : 'var(--sw)'); s.setAttribute('stroke', on ? 'var(--ink)' : 'var(--ol)'); s.parentElement.setAttribute('aria-pressed', on) }); put(text, v.stars ? `${v.stars} of 5` : 'Tap a star') }
    stars.forEach((s, i) => { const b = make(`<span class="fl-star tap" role="button" tabindex="0" aria-label="${count(i + 1, 'star')}"></span>`); s.replaceWith(b); b.append(s); b.onclick = e => { e.stopPropagation(); v.stars = i + 1; save(); draw() } })
    draw()
  })
  const judge = (word, then) => () => { const v = visit() || d.visits.find(v => v.status === 'completed'); if (v) { v.after = word; save() } return then() }
  route('S-052', { 'Still interested': judge('yes', () => ({ ...search({ kinds: ['Industrial'] }), then: { say: 'Oragadam is taken. These spaces are similar.' } })), 'Not for me': judge('no', () => ({ say: 'Thanks. We won’t suggest this space again.' })), 'See similar spaces': () => search({ kinds: ['Industrial'] }) })
  route('S-050', { 'See similar spaces': () => search({}) })

  // ---------- Activity
  const card = (tpl, put1, note, buttons) => { const c = tpl.cloneNode(true); put1(c); const b = c.querySelector('.badge'); if (b) { const n = make(badgeHtml(...note)); b.replaceWith(n); badge(n) } const r = c.querySelector(':scope>.row:last-child:not(:first-child)'); r?.remove(); if (buttons) c.append(make(`<div class="row g8" style="margin-top:14px">${buttons.map(([t, main]) => `<div class="btn ${main ? 'pri bgK cW' : 'sec bgW'} sm f1 tx z15 fb W6 ml">${t}</div>`).join('')}</div>`)); return c }
  show('S-054', el => {
    const tpl = el.querySelector('.ct>.cd')
    tpl.parentElement.replaceChildren(...d.enquiries.map(e => {
      const v = active(e.space), who = names(e.space)
      const [mark, kind, btn, main] = e.status === 'cancelled' ? ['Cancelled', 'quiet', 'See enquiry'] : v?.status === 'confirmed' ? ['Visit booked', 'good', 'See visit'] : v?.status === 'newtime' ? ['New time suggested', 'wait', 'See new time', 1] : v ? ['Visit requested', 'wait', e.status === 'replied' ? 'Read reply' : 'See enquiry'] : e.status === 'replied' ? ['Replied', 'good', 'Read reply', 1] : ['Waiting for reply', 'wait', 'See enquiry']
      const c = card(tpl, c => { c.querySelector('.ph').style.backgroundImage = u().photo(art.spaces[e.space].ph); const [a, b] = c.querySelectorAll('.f1.col>span'); put(a, who.n); put(b, e.status === 'replied' && v?.status !== 'confirmed' ? `${who.who} replied, ${e.reply.split(',')[0]}` : `Sent to ${who.who}, ${when(e.date).date}`) }, [mark, kind], [[btn, main]])
      c.dataset.enquiry = e.id
      return c
    }))
  })
  const openCard = (_, b) => {
    const c = b.closest('.cd');  const e = d.enquiries.find(e => e.id === +c.dataset.enquiry); if (!e) return null; const v = active(e.space); return e.status !== 'cancelled' && v && v.status !== 'requested' ? openVisit(v) : openEnquiry(e)
  }
  route('S-054', { '.cd': openCard, 'Read reply': openCard, 'See visit': openCard, 'See new time': openCard, 'See enquiry': openCard, '~Ambattur Warehouse': 0, '~Guindy Commercial': 0, '~Red Hills Cold': 0 })
  const coming = v => /requested|confirmed|newtime/.test(v.status)
  const on = v => (v.status === 'newtime' ? v.to : [v.date, v.time]), order = (a, b) => on(a)[0].localeCompare(on(b)[0]) || /PM/.test(on(a)[1]) - /PM/.test(on(b)[1]) || parseFloat(on(a)[1]) - parseFloat(on(b)[1])
  show('S-055 S-056', (el, page) => {
    const up = page === 'S-055', tpl = all(el, '.ct>.cd')[0], chips = all(el, '.ct>.row .ch'), ups = d.visits.filter(coming).sort(order), old = d.visits.filter(v => !coming(v)).sort((a, b) => order(b, a))
    put(chips[0], `Upcoming ${ups.length}`); put(chips[1], `Past ${old.length}`)
    const list = up ? ups : old, box = tpl.parentElement
    all(el, '.ct>.cd').forEach(c => c.remove())
    if (!list.length) box.append(make(empty(up ? 'No upcoming visits' : 'No past visits', up ? 'Request a visit from any space page.' : 'Visits show up here after their day.')))
    box.append(...list.map(v => {
      const who = names(v.space), [mark, kind, btns] = { requested: ['Requested', 'wait'], confirmed: ['Confirmed', 'good', [['Directions']]], newtime: ['New time suggested', 'wait', [['Accept', 1]]], completed: ['Completed', 'good', [[v.stars ? `You gave ${v.stars} of 5` : 'Rate the visit', !v.stars]]], cancelled: ['Cancelled', 'quiet'] }[v.status]
      const [date, time] = v.status === 'newtime' ? v.to : [v.date, v.time]
      const c = card(tpl, c => { const t = c.querySelector('.sq.col.ctr'); dayTile(t, date); t.classList.remove('bgY', 'bgS', 'bgL'); t.classList.add(kind === 'wait' ? 'bgY' : up ? 'bgS' : 'bgL'); const [a, b] = c.querySelectorAll('.f1.col>span'); put(a, who.n); put(b, `${time}, ${who.who}`) }, [mark, kind], btns)
      c.dataset.visit = v.id
      return c
    }))
  })
  const visitCard = (_, c) => { const v = d.visits.find(v => v.id === +c.dataset.visit); return v ? openVisit(v) : null }
  const inCard = then => (_, b) => { const c = b.closest('[data-visit]'), v = d.visits.find(v => v.id === +c?.dataset.visit); if (!v) return null; openVisit(v); return then(v) }
  route('S-055 S-056', { '.cd': visitCard, 'Browse spaces': 'home', '~Ambattur Warehouse': 0, '~Guindy Commercial': 0, '~Red Hills Cold': 0, '~Oragadam': 0, '~Velachery': 0 })
  route('S-055', { Accept: inCard(() => 'S-047'), Directions: inCard(v => ({ say: `Opening directions to ${nameOf(v.space)}.` })) })
  route('S-056', { 'Rate the visit': inCard(() => 'S-052') })
  route('S-044 S-044b S-048 S-048b S-048G', { Directions: () => ({ say: `Opening directions to ${names(now.space || 'amb').n}.` }) })

  // ---------- notifications
  show('S-032', el => { if (d.seen) { all(el, '.scroll i.bgH').forEach(i => i.remove()); el.querySelector('.ab .lk')?.remove() } })
  const mine1 = n => () => { const v = d.visits.find(v => v.id === n); return v ? openVisit(v) : null }, sent1 = n => () => { const e = d.enquiries.find(e => e.id === n); return e ? openEnquiry(e) : null }
  route('S-032', { 'Mark all read': () => { d.seen = true; save(); x.again(); return 'done' }, '~Visit confirmed for': mine1(2), '~Arjun K. replied': sent1(1), '~Your enquiry was sent': sent1(1), '~Ravi S. suggested': mine1(3) })

  // ---------- chats
  const chatWith = k => { let c = d.chats.find(c => c.space === k); if (!c) d.chats.unshift((c = { space: k, time: NOW, list: [] })); return c }
  const lastWords = c => { const m = c.list.at(-1), v = active(c.space); if (!m) return 'No messages yet'; return m[0] === 'visit' ? (v ? `You asked to visit on ${said(v)}` : 'Visit cancelled') : m[0] === 'me' ? `You: ${m[1]}` : `“${m[1]}”` }
  const face = (av, k) => { const w = facts(k); av.className = 'av bgS tx z17 fh W6 ml'; av.style.backgroundImage = { AK: `url(${x.asset('av_ak.webp')})`, SN: `url(${x.asset('av_sn.webp')})` }[w.k] || 'none'; av.textContent = /AK|SN/.test(w.k) ? '' : w.k }
  show('S-093', el => chatList(el, d.chats, (r, c) => {
    face(r.querySelector('.av'), c.space)
    r.querySelector('.ph').style.backgroundImage = u().photo(art.spaces[c.space].ph)
    r.dataset.chat = c.space
    return { name: facts(c.space).who, last: lastWords(c) }
  }))
  route('S-093', { '.row': (_, r) => { const k = r.dataset.chat; if (!k) return null; now.space = k; return 'S-094' }, '~Arjun K.': 0, '~Meena R.': 0, '~Ravi S.': 0 })
  const STATE = { requested: 'Visit requested', confirmed: 'Visit confirmed', newtime: 'New time suggested' }
  const talk = el => {
    const k = now.space || 'amb', c = chatWith(k), v = active(k), [date, time] = v ? (v.status === 'newtime' ? v.to : [v.date, v.time]) : []
    c.isNew = false
    save()
    chatPage(el, c, v && { title: STATE[v.status], date, time }, 'Ask about size, rent or dates.')
  }
  const tell = text => { const c = chatWith(now.space || 'amb'); c.list.push(...today(c), ['me', text, NOW]); c.time = NOW; d.chats = [c, ...d.chats.filter(e => e !== c)]; save(); talk(x.root()); return 'done' }
  show('S-094', el => {
    talk(el)
    if (!active(now.space || 'amb')) put(all(el, '.ch').find(c => textOf(c) === 'Reschedule visit'), 'Request a visit')
    x.sendTyped = chatField(el, tell)
  })
  route('S-094', {
    'See visit': () => { const v = active(now.space || 'amb'); return v ? openVisit(v) : null }, 'Reschedule visit': () => { now.visit = active(now.space || 'amb')?.id; return 'S-045' }, 'Request a visit': bookPage, '@send': () => { x.sendTyped(); return 'done' },
    'Share my requirement': () => { const e = d.enquiries.find(e => e.space === (now.space || 'amb') && e.status !== 'cancelled'), g = e || form(now.space || 'amb'); return tell(`I need ${g.size.toLocaleString('en-IN')} sq. ft. from ${when(g.move).long} for ${count(g.months, 'month')}. Is that okay?`) },
    'Ask about rent': () => tell('Is the rent negotiable for a longer stay?'), '@phone': () => ({ say: `Calling ${names(now.space || 'amb').who}` }),
  })
  route('S-027 S-027S S-027G S-027R S-027M S-027C S-027O S-027K S-027I S-031 S-037 S-038 S-041 S-044 S-044b S-046 S-048 S-048b S-048G S-051', { '@phone': () => { if (st.guest) { st.why = 'call'; return 'S-017' } return { say: `Calling ${names(now.space || 'amb').who}` } } })

  // ---------- account
  const FIELDS = [['Full name', 'name'], ['Business name', 'business'], ['Email', 'email'], ['Mobile', 'phone']]
  show('S-060', el => {
    const a = d.account
    put(by(el, 'Priya Sharma'), a.name); put(by(el, '+91 98401 55210'), a.phone)
    const mail = all(el, 'span').find(s => /^priya@/.test(textOf(s))); if (mail) mail.innerHTML = esc(a.email).replace('@', '@<wbr>')
    const l = all(el, '.li').find(l => /^Language/.test(textOf(l))); put(l.querySelector('.v') || l.lastElementChild, d.language)
  })
  show('S-016', el => { const l = all(el, '.li').find(l => /^Language/.test(textOf(l))); if (l) put(l.querySelector('.v') || l.lastElementChild, d.language) })
  const typedAccount = el => Object.fromEntries(FIELDS.map(([n, k]) => [k, value(field(el, n))]))
  show('S-062 S-072 S-073 S-095', el => FIELDS.forEach(([n, k]) => fill(field(el, n), (st.edit || d.account)[k])))
  const keep = () => {
    const el = x.root(), a = typedAccount(el)
    if (!check([[field(el, 'Full name'), a.name.length < 2, 'Enter your name'], [field(el, 'Business name'), !a.business, 'Enter your business name'], [field(el, 'Email'), !isEmail(a.email), 'Enter a full email, like name@company.com'], [field(el, 'Mobile'), !isPhone(a.phone), 'Enter a 10-digit mobile number']])) return 'done'
    Object.assign(d.account, a); st.edit = null; save()
    return { go: 'S-073', replace: 1 }
  }
  route('S-062 S-072 S-073', { 'Save changes': keep, Retry: keep, '@back': () => { const a = typedAccount(x.root()); if (FIELDS.every(([, k]) => a[k] === norm(d.account[k]))) return '<'; st.edit = a; return 'S-095' } })
  route('S-095', { 'Save changes': () => { const ok = keep(); return ok === 'done' ? '<' : { back: 1, then: ok } }, 'Leave anyway': () => { st.edit = null; return { back: 1, then: '<' } }, 'Keep editing': '<' })
  route('S-061', { 'Log out': () => { d.in = false; save(); return { reset: 'S-002' } } })
  show('S-079', el => {
    put(by(el, /^Enter the 6-digit code/), `Enter the 6-digit code we sent to +91\u00a0•••••\u00a0••${d.account.phone.slice(-3)}`)
    x.codeInput = x.codeBoxes(el, {})
    setTimeout(() => x.codeInput?.isConnected && say(`This is a sample. The code is ${x.CODE}.`, 6000), 400)
  })
  route('S-079', { '.sq': () => { x.codeInput?.focus(); return 'done' }, 'Delete account': () => {
    if (x.codeInput?.value !== x.CODE) { say(x.codeInput?.value.length === 6 ? 'That code isn’t right. Check it and try again.' : 'Enter the 6-digit code first.', 0, 'note'); return 'done' }
    x.forget(); return { reset: 'S-002', then: { say: 'Account deleted.' } }
  } })

  /** The page to show instead of another one, because of what is remembered. */
  const VISITS = /^S-(044b?|046|048[bG]?|05[12])$/, ENQ = /^S-(037|038|040|041)$/
  const page = (p, about) => {
    if (VISITS.test(p)) { const v = d.visits.find(v => v.id === about?.visit); return v ? pageOfVisit(v) : p }
    if (ENQ.test(p)) { const e = d.enquiries.find(e => e.id === about?.enquiry); return !e || (p === 'S-038' && e.status === 'sent') ? p : pageOfEnquiry(e) }
    if (st.guest) return p
    if (p === 'S-032' && d.fresh) return 'S-033'
    if (p === 'S-053' || p === 'S-057') return d.saved.length ? 'S-053' : 'S-057'
    if (p === 'S-054' || p === 'S-058') return d.enquiries.length ? 'S-054' : 'S-058'
    if (p === 'S-059' || p === 'S-055') return d.visits.length ? 'S-055' : 'S-059'
    return p
  }
  const open = p => { now.visit = { 'S-046': 3, 'S-047': 3, 'S-048G': 2, 'S-052': 4 }[p]; now.space = d.visits.find(v => v.id === now.visit && v.space !== 'ora')?.space; if (/^S-04[01]$/.test(p)) now.enquiry = 1 }
  return { open, routes: R, fills: F, read, page, mine, saved: d.saved, preset: PRESET, search, own: new Set(['S-034', 'S-035', 'S-089', 'S-090', 'S-074', 'S-042', 'S-091', 'S-092', 'S-062', 'S-072', 'S-073', 'S-095', 'S-003', 'S-004', 'S-013', 'S-005', 'S-006', 'S-082']) }
}
