// Spacely Partner: listings, enquiries, visits and payments, and how the drawn screens show them.
import { badge } from '../design/icons.js'
import { account } from './account.js'
import { chatList, chatPage, chatField, today, NOW } from './chat.js'
import { all, by, first, put, row, swap, nb, esc, make, count, when, plus, TODAY, dayTile, calendar, stepper, track, field, box, value, fill, check, fail, chosen, pickedText, radio, flip, badgeHtml, textOf, isEmail, isPhone, rupees, digits, norm } from './dom.js'

const FACILITIES = ['CCTV', 'Security guard', 'Power backup', 'Water', 'Fire safety', 'Loading dock', 'Truck access', 'Parking']
const LETTER = { ok: true, name: 'Owner_letter.pdf' }
const base = { nego: true, from: '', min: 1, fac: [1, 1, 1, 1, 1, 1, 1, 0], ceil: 18, own: 2, owner: 'R. Venkatesan', ownerPhone: '+91 98410 •••45', letter: LETTER, city: 'Chennai', landmark: '', views: [0, 0, 0] }
const DESC = 'Suits commercial storage and distribution. Your bay has its own shutter and shares the loading dock.'

export const partnerData = () => ({
  account: { name: 'Arjun K.', phone: '+91 98400 12480', email: 'arjun@example.com', business: 'Arjun Properties', areas: 'Ambattur, Avadi, Red Hills', gst: '33ABCDE1234F1Z5', office: '12 MTH Road, Ambattur' },
  in: false, language: 'English', switches: {}, remember: true, seen: false, unit: 'ft', id: '', idType: 'PAN', photosAllowed: false,
  listings: [
    { ...base, id: 'pad', name: 'Padi Cold Room', type: 'Cold storage', area: 'Padi', pin: '600050', address: '8 MTH Road', size: 1200, total: 2400, rent: 14000, dep: 42000, care: 1000, desc: 'Cold room with its own entrance. Suits food and flowers.', photos: [['padi_ent', 'Entrance'], ['units', 'Inside']], status: 'changes', letter: { ok: false } },
    { ...base, id: 'amb', name: 'Ambattur Warehouse', type: 'Warehouse', area: 'Ambattur', pin: '600058', address: 'Plot 14, 3rd Main Road, Ambattur Industrial Estate', landmark: 'Near the Ambattur OT bus stop', size: 2000, total: 6000, rent: 20000, dep: 60000, care: 2000, desc: DESC, photos: [['amb', 'Inside'], ['amb_ext', 'Outside'], ['dock', 'Loading dock'], ['amb_in2', 'Main hall']], status: 'live', since: '23 Nov', confirmed: '2026-12-07', boost: { from: '2026-12-18', days: 7 }, views: [148, 4, 3] },
    { ...base, id: 'ava', name: 'Avadi Industrial Shed', type: 'Industrial', area: 'Avadi', pin: '600054', address: '21 CTH Road', size: 4000, total: 8000, rent: 52000, dep: 156000, care: 4000, desc: 'Large shed with a high roof and truck access. Suits light manufacturing.', photos: [['avadi', 'Front']], status: 'paused', hidden: '9 Dec' },
    { ...base, id: 'off', name: 'Guindy Office Floor', type: 'Office', area: 'Guindy', pin: '600032', address: '4 Mount Road', size: 1600, total: 4800, rent: 38000, dep: 114000, care: 3000, ceil: 10, desc: 'Open office floor with meeting rooms. Suits teams of up to 25.', photos: [['office', 'Office floor'], ['parking', 'Parking']], status: 'review', sent: '20 Dec' },
    { ...base, id: 'dra', name: 'Red Hills Yard', type: 'Warehouse', area: 'Red Hills', pin: '600052', address: 'GNT Road', size: 3500, total: 7000, rent: 0, dep: 0, care: 0, desc: '', photos: [], status: 'draft', step: 4 },
    { ...base, id: 'yar', name: 'Madhavaram Open Yard', type: 'Commercial', area: 'Madhavaram', pin: '600060', address: 'Madhavaram High Road', size: 5000, total: 5000, rent: 25000, dep: 75000, care: 0, desc: '', photos: [['madh_yard', 'Yard']], status: 'rejected' },
  ],
  people: [
    { id: 'priya', name: 'Priya Sharma', biz: 'Sharma Distributors', av: 'av_ps', size: 1800, months: 3, move: '1 Jan', use: 'Storage', by: 'WhatsApp', day: 'Today', msg: 'We store packaged food for 3 months. Is the loading dock open on Sundays?', state: 'answer' },
    { id: 'karthik', name: 'Karthik R.', biz: 'No business name', av: 'av_kr', size: 2000, months: 6, move: '15 Jan', use: 'Storage', by: 'WhatsApp', day: 'Today', msg: 'We ship online orders and need 2,000 sq. ft. for 6 months from mid January. Is there a loading dock?', state: 'answer' },
    { id: 'divya', name: 'Divya M.', biz: 'Divya Home Foods', av: 'av_dm', size: 1000, months: 3, move: '1 Jan', use: 'Storage', by: 'Call', day: '19 Dec', msg: 'We need a clean, dry bay for 3 months. Can I see it on Monday?', state: 'progress' },
    { id: 'imran', name: 'Imran K.', biz: 'IK Traders', av: 'av_ik', size: 1500, months: 12, move: '1 Jan', use: 'Storage', by: 'Email', day: '17 Dec', msg: 'We need space for 12 months. Is the rent lower for a long stay?', state: 'progress' },
    { id: 'rahul', name: 'Rahul P.', biz: 'No business name', av: '', k: 'RP', size: 800, months: 6, move: '1 Jan', use: 'Storage', by: 'Call', day: '18 Dec', msg: 'We need a small bay for 6 months. Can I visit on Friday?', state: 'closed', why: 'Closed because Rahul didn’t come to the visit on Fri 18 Dec.' },
  ],
  visits: [
    { id: 1, who: 'divya', date: '2026-12-21', time: '4:00 PM', status: 'confirmed', note: 'See the bay and the entrance' },
    { id: 2, who: 'priya', date: '2026-12-22', time: '10:00 AM', status: 'requested', note: 'See the loading dock' },
    { id: 3, who: 'rahul', date: '2026-12-18', time: '3:00 PM', status: 'missed', note: '' },
    { id: 4, who: 'imran', date: '2026-12-17', time: '11:00 AM', status: 'done', note: '' },
  ],
  chats: [
    { who: 'priya', time: '9:16 AM', isNew: true, list: [['Fri 18 Dec'], ['', 'We store packaged food for 3 months. Is the loading dock open on Sundays?', '4:20 PM'], ['Sat 19 Dec'], ['me', 'Yes, the loading dock is open on Sundays, 8 AM to 2 PM. 1,800 sq. ft. for 3 months works. Would you like to visit?', '9:05 AM'], ['', 'Yes please. Is Tuesday morning okay?', '9:12 AM'], ['Today'], ['visit']] },
    { who: 'karthik', time: '8:40 AM', isNew: true, list: [['Today'], ['', 'We ship online orders and need 2,000 sq. ft. for 6 months from mid January. Is there a loading dock?', '8:40 AM']] },
    { who: 'divya', time: 'Sat', list: [['Sat 19 Dec'], ['', 'We need a clean, dry bay for 3 months. Can I see it on Monday?', '10:20 AM'], ['me', 'Yes. Monday at 4 is fine.', '10:42 AM'], ['visit'], ['', 'Thanks, see you at 4.', '10:45 AM']] },
    { who: 'imran', time: '17 Dec', list: [['Wed 16 Dec'], ['', 'We need space for 12 months. Is the rent lower for a long stay?', '2:10 PM'], ['Thu 17 Dec'], ['', 'Thanks for showing me the space.', '12:05 PM']] },
    { who: 'rahul', time: '18 Dec', list: [['Thu 17 Dec'], ['', 'We need a small bay for 6 months. Can I visit on Friday?', '11:30 AM'], ['me', 'Yes, Friday at 3 is fine.', '11:52 AM']] },
  ],
  bought: [
    { what: 'Boost, 7 days', name: 'Ambattur Warehouse', price: 299, date: '18 Dec 2026' },
    { what: 'Boost, 3 days', name: 'Avadi Industrial Shed', price: 149, date: '5 Dec 2026', back: true },
  ],
})

export function partner(x) {
  const { d, save, st, say, now } = x, u = () => x.kit()
  const acc = account(x, {
    login: ['P-003', 'P-004', 'P-011'], wrongLogin: 'P-004', code: 'P-006', codeRight: 'P-007', codeWrong: 'P-008', codeEnded: 'P-009', reset: 'P-005',
    newPassword: 'P-010', passwordDone: 'P-011', changePassword: 'P-079', language: 'P-081', switches: 'P-080',
  })
  const R = { ...acc.routes }, F = { ...acc.fills }, read = { ...acc.read }
  const route = (id, map) => id.split(' ').forEach(i => { R[i] = { ...R[i], ...map } })
  const show = (ids, fn) => ids.split(' ').forEach(i => { const a = F[i]; F[i] = a ? el => { a(el); fn(el, i) } : el => fn(el, i) })
  const back = say => ({ back: 1, then: say && { say } })
  const oops = text => { say(text, 0, 'note'); return 'done' }
  const sqft = n => `${n.toLocaleString('en-IN')} sq. ft.`
  const listing = id => d.listings.find(l => l.id === (id || now.listing)) || d.listings.find(l => l.id === 'amb') || d.listings[0]
  const live = () => d.listings.filter(l => l.status === 'live')
  const bg = l => (l.photos[0] ? u().photo(l.photos[0][0]) : 'none')
  const boostEnd = l => plus(l.boost.from, l.boost.days)
  const boosted = l => l.status === 'live' && l.boost && boostEnd(l) > TODAY

  // ---------- sign up
  route('P-012', { '~Next:': () => {
    const el = x.root(), f = n => field(el, n)
    if (!check([[f('Full name'), value(f('Full name')).length < 2, 'Enter your name'], [f('Mobile number'), !isPhone(value(f('Mobile number'))), 'Enter a 10-digit mobile number'], [f('Email'), !isEmail(value(f('Email'))), 'Enter a full email, like name@company.com'], [f('Password'), value(f('Password')).length < 8, 'Use at least 8 characters']])) return 'done'
    st.draft = { name: value(f('Full name')), phone: value(f('Mobile number')), email: value(f('Email')) }
    return 'P-014'
  } })
  show('P-012', el => { if (st.draft) for (const [n, k] of [['Full name', 'name'], ['Mobile number', 'phone'], ['Email', 'email']]) fill(field(el, n), st.draft[k]) })
  route('P-014', { '~Next:': () => {
    const el = x.root(), n = field(el, 'Business name'), g = field(el, /^GST/)
    if (!check([[n, !value(n), 'Enter your business name'], [g, value(g) && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/i.test(value(g)), 'A GST number has 15 letters and digits']])) return 'done'
    Object.assign(st.draft ||= {}, { business: value(n), gst: value(g), areas: all(el, '.ch').filter(c => !/^Add/.test(textOf(c))).map(textOf).join(', ') })
    return { go: 'P-015', set: { flow: 'signup' } }
  }, '.ch': (_, c) => {
    if (textOf(c) !== 'Add') { if (all(c.parentElement, '.ch').length < 3) return oops('Keep at least one area.'); c.remove(); return 'done' }
    const have = all(c.parentElement, '.ch').map(textOf), next = ['Ambattur', 'Avadi', 'Red Hills', 'Guindy', 'Madhavaram', 'Padi', 'Perungudi'].find(a => !have.includes(a))
    if (!next) return oops('All areas are added.')
    const n = c.parentElement.firstElementChild.cloneNode(true); put(n, next); c.before(n)
    return 'done'
  } })
  show('P-015', el => {
    put(by(el, /^We sent 6 digits to/), `We sent 6 digits to +91\u00a0•••••\u00a0••${(st.draft?.phone || d.account.phone).slice(-3)}`)
    const done = by(el, 'Code verified')?.closest('.row') || by(el, 'Code verified')
    if (done) done.style.visibility = 'hidden'
    x.codeInput = x.codeBoxes(el, { done: c => { if (c === x.CODE && done) done.style.visibility = ''; if (c !== x.CODE) oops('That code isn’t right. Check it and try again.') } })
    setTimeout(() => x.codeInput?.isConnected && say(`This is a sample, nothing was sent. The code is ${x.CODE}.`, 6000), 400)
  })
  route('P-015', { '.sq': () => { x.codeInput.focus(); return 'done' }, 'Finish sign-up': () => {
    if (x.codeInput.value !== x.CODE) return oops(x.codeInput.value.length === 6 ? 'That code isn’t right. Check it and try again.' : `Enter all 6 digits. In this sample the code is ${x.CODE}.`)
    // a new account starts without listings, enquiries and visits
    Object.assign(d, { account: { ...d.account, office: '', ...st.draft }, listings: [], people: [], visits: [], chats: [], bought: [], id: '', in: true, fresh: true })
    save()
    return { fresh: 'P-016' }
  } })
  show('P-016 P-017', el => swap(el, /\bArjun\b/g, d.account.name.split(' ')[0]))
  route('P-016', { 'Add your first space': { login: 1, then: 'P-018' }, 'Go to dashboard': { login: 1 } })

  // ---------- home
  const visitOf = who => d.visits.filter(v => v.who === who).sort((a, b) => b.id - a.id)[0]
  const person = id => d.people.find(p => p.id === (id || now.person)) || d.people[0]
  const f1 = p => p.name.split(' ')[0]
  const at = v => `${when(v.date).short}, ${v.time}`
  const order = (a, b) => a.date.localeCompare(b.date) || +/PM/.test(a.time) - +/PM/.test(b.time) || parseFloat(a.time) - parseFloat(b.time)
  const coming = v => /requested|confirmed|offered/.test(v.status)
  const due = () => { const l = listing('amb'); return l && l.status === 'live' && l.confirmed < '2026-12-08' ? l : null }
  show('P-019 P-043 P-085', el => {
    put(by(el, 'Hello, Arjun'), `Hello, ${d.account.name.split(' ')[0]}`); put(by(el, 'Arjun Properties'), d.account.business)
    const t = all(el, '.tile0'), ask = d.visits.filter(v => v.status === 'requested').sort(order)[0], next = ask || d.visits.filter(coming).sort(order)[0]
    if (!t.length) return
    const words = (tile, list) => { const s = all(tile, '.tx').filter(e => !e.querySelector('.tx')); list.forEach((w, i) => { if (w === null) s[i]?.remove(); else put(s[i], w) }) }
    if (next) { const p = person(next.who); words(t[0], [ask ? `${f1(p)} wants to visit` : `Visit with ${f1(p)}`, at(next), ask ? 'Answer visit' : 'See visit']); t[0].dataset.visit = next.id } else { words(t[0], ['No visits planned', 'Requests show up here', 'See enquiries']); }
    const l = due(), fix = d.listings.find(e => e.status === 'changes'), one = live()[0]
    if (!l) { const n = one ? plus(one.confirmed || TODAY, 14) : ''; words(t[1], one ? ['Availability is up to date', `Next check ${when(n).date}`, 'Change'] : ['No live listing', 'Seekers can’t find you yet', 'See listings']); one ? (now.listing = one.id, t[1].dataset.go = 'P-052') : (t[1].dataset.go = 'P-022') }
    if (fix) { words(t[2], [fix.name, count(fix.letter.ok ? 0 : 1, 'thing') + ' to fix', 'Fix']); if (!fix.letter.ok) put(all(t[2], '.tx')[1], '2 things to fix') } else { const r = d.listings.find(e => e.status === 'review'); words(t[2], r ? [r.name, 'In review', 'See listing'] : ['Nothing to fix', 'Your listings are fine', 'See listings']); t[2].dataset.go = r ? 'P-045' : 'P-022'; t[2].dataset.listing = r?.id || '' }
    const sum = i => d.listings.reduce((n, l) => n + l.views[i], 0)
    put(all(t[3], '.tx')[1], String(sum(0))); if (!sum(0)) t[3].querySelector('.bars0').style.visibility = 'hidden'
    put(t[4].querySelector('.tx'), String(sum(1))); put(t[5].querySelector('.tx'), String(sum(2)))
    const card = t[6].querySelector('.live0')
    if (one) { card.dataset.listing = one.id; card.querySelector('.pic').style.backgroundImage = bg(one); const s = all(card, '.tx').filter(e => !e.querySelector('.tx')); put(s[0], one.name); put(s[1], `${sqft(one.size)}, live${boosted(one) ? ' and boosted' : ''}`); put(s[2], rupees(one.rent)) } else t[6].remove()
    if (d.seen) el.querySelector('.ib18 i.bgH')?.remove()
    if (!d.chats.some(c => c.isNew)) all(el, '.ib18 i.bgH').at(-1)?.remove()
  })
  const openListing = l => { now.listing = l.id; return pageOf(l) }
  route('P-019 P-043 P-085', {
    '.k1': (_, t) => (t.dataset.visit ? openVisit(d.visits.find(v => v.id === +t.dataset.visit)) : { tab: 'P-056' }),
    '.k2': () => { const l = due(); if (l) { now.listing = l.id; return 'P-051' } const one = live()[0]; if (!one) return { tab: 'P-022' }; now.listing = one.id; return 'P-052' },
    '.k3': (_, t) => { const l = d.listings.find(e => e.status === 'changes'); if (l) { now.listing = l.id; return 'P-048' } return t.dataset.listing ? openListing(listing(t.dataset.listing)) : { tab: 'P-022' } },
    '.k4': () => { now.listing = (live()[0] || listing())?.id; return 'P-101' }, '.live0': (_, t) => openListing(listing(t.dataset.listing)),
    'Add Space': () => start(), '~Priya wants': 0, '~still free?': 0, '~Padi Cold Room': 0,
  })
  route('P-017', { 'Add your first space': 'P-018' })
  route('P-027', { 'Add Space': 'P-018' })

  // ---------- listings
  const NAMES = { live: 'Live', changes: 'Needs changes', review: 'In review', paused: 'Paused', draft: 'Draft', rejected: 'Rejected' }, TONE = { live: 'good', changes: 'bad', review: 'wait', paused: 'quiet', draft: 'plain', rejected: 'bad' }
  const pageOf = l => ({ live: 'P-046', changes: 'P-047', review: 'P-045', paused: 'P-054', draft: 'P-025', rejected: 'P-049' })[l.status]
  const todo = l => (l.letter.ok ? 0 : 2)
  const story = l => ({
    live: l.views[0] ? `${l.views[0]} views and ${count(l.views[1], 'enquiry', 'enquiries')} in the last 7 days` : 'No views yet', changes: `${count(todo(l) || 1, 'thing')} to fix before it can go live`, review: `Sent ${l.sent}. We’ll tell you when it’s checked.`,
    paused: `Hidden from seekers since ${l.hidden}`, draft: `Step ${l.step} of 8 saved`, rejected: 'Can’t be published. Open land isn’t a commercial space under our rules.',
  })[l.status]
  const mark = (text, tone) => { const b = make(badgeHtml(text, tone)); badge(b); return b }
  show('P-022 P-023 P-024 P-025 P-026 P-055', (el, page) => {
    const ct = el.querySelector('.scroll .ct'), rows = all(ct, '.lr16'), withPhoto = rows.find(r => !r.querySelector('.np19')) , noPhoto = rows.find(r => r.querySelector('.np19'))
    if (!rows.length) return
    if (page === 'P-024') st.tab ||= 'Draft'
    const tab = st.tab || 'All', list = d.listings.filter(l => tab === 'All' || NAMES[l.status] === tab)
    put(el.querySelector('.lt16 .c2'), `${count(d.listings.length, 'space')}, ${live().length} live`)
    all(el, '.lc16 .hm-f').forEach(c => { const on = textOf(c) === tab; c.classList.toggle('on', on); c.classList.toggle('bgA', on); c.classList.toggle('bgW', !on); c.setAttribute('aria-pressed', on) })
    const strip = el.querySelector('.lc16')
    strip.style.justifyContent = 'flex-start'
    requestAnimationFrame(() => { const on = strip.querySelector('.on'); if (on) strip.scrollLeft = on.offsetLeft - 100 })
    const note = tab === 'Draft' ? by(ct, 'Drafts are kept for 30 days.')?.closest('.nt').parentElement : null
    const tpl = withPhoto || rows[0]
    ct.replaceChildren(...list.map(l => {
      const r = tpl.cloneNode(true), col = r.querySelector('.f1.col')
      r.dataset.listing = l.id
      const marks = r.querySelector('.row.g6'); marks.replaceChildren(mark(NAMES[l.status], TONE[l.status]), ...(boosted(l) ? [mark('Boosted', 'boost')] : []))
      put(r.querySelector('.n'), l.name); put(r.querySelector('.n').nextElementSibling, sqft(l.size))
      const rent = r.querySelector('.r'); rent.className = 'tx z17 fh W6'; rent.innerHTML = l.rent ? `${rupees(l.rent)} <small class="tx z13 fb W4 c2">/&nbsp;month</small>` : 'Rent not set'; rent.classList.toggle('cE', !l.rent)
      put(r.querySelector('.nt19'), story(l))
      col.querySelector(':scope>.row:not(.g6)')?.remove()
      const act = { changes: ['Fix now', 1], paused: ['Resume listing'], draft: ['Resume draft', 1] }[l.status]
      if (act) col.append(make(`<div class="row" style="margin-top:10px"><span class="${act[1] ? 'btn pri xs bgK cW' : 'lk'} tx z14 fb W6">${act[0]}</span></div>`))
      const ph = [...r.querySelectorAll('[class*=ph18]')].at(-1)
      if (l.photos.length) { ph.className = 'ph18 bgS'; ph.innerHTML = ''; ph.style.backgroundImage = bg(l) } else { ph.className = 'ph18 np19 bgS'; ph.style.backgroundImage = 'none'; ph.innerHTML = `${u().ic('img', 24)}<span class="c2 tx z13 fb W4">No photos yet</span>` }
      return r
    }), ...(note && list.length ? [note] : []))
    if (!list.length) ct.append(make(`<div class="fl-none"><div class="tx z20 fh W6">Nothing here</div><div class="c2 tx z15 fb W4">You have no listing with the status “${tab}”.</div></div>`))
  })
  const pickTab = (_, c) => { st.tab = textOf(c); x.again(); return 'done' }
  const inRow = then => (_, b) => { const r = b.closest('[data-listing]'); if (!r) return null; const l = listing(r.dataset.listing); now.listing = l.id; return then(l) }
  const resume = l => { l.status = 'live'; l.since = '21 Dec'; l.confirmed = TODAY; delete l.hidden; save(); return { ...said(`${l.name} is live again.`), go: 'P-046', keep: 1 } }
  const said = t => ({ then: { say: t } })
  route('P-022 P-024 P-026', {
    '.hm-f': pickTab, '.lr16': inRow(l => pageOf(l)), 'Fix now': inRow(() => 'P-048'), 'Resume listing': inRow(resume), 'Resume draft': inRow(() => 'P-025'), 'Add Space': () => start(),
    All: pickTab, Draft: pickTab, Live: pickTab, 'Needs changes': pickTab, 'In review': pickTab, Paused: pickTab, Rejected: pickTab,
  })
  const stop = l => { l.status = 'paused'; l.hidden = '21 Dec'; l.boost = null; save() }

  // the page of one listing: drawn for one listing per status, filled in for the one that is open
  const DRAWN = { 'P-045': ['Guindy Office Floor', '₹38,000', '1,600'], 'P-045A': ['Ambattur Warehouse', '₹20,000', '2,000'], 'P-046': ['Ambattur Warehouse', '₹20,000', '2,000'], 'P-047': ['Padi Cold Room', '₹14,000', '1,200'], 'P-049': ['Madhavaram Open Yard', '₹25,000', '5,000'], 'P-054': ['Avadi Industrial Shed', '₹52,000', '4,000'], 'P-053': ['Ambattur Warehouse', '₹20,000', '2,000'] }
  const words = (el, [n, r, s], l) => { swap(el, n, l.name); swap(el, new RegExp(r + '(?![\\d,])', 'g'), l.rent ? rupees(l.rent) : 'Rent not set'); swap(el, new RegExp(`(?<![\\d,₹])${s}(?=\\s(sq|of))`, 'g'), l.size.toLocaleString('en-IN')) }
  show(Object.keys(DRAWN).join(' '), (el, page) => {
    const l = listing()
    words(el, DRAWN[page], l)
    if (page === 'P-046' || page === 'P-053') {
      const marks = el.querySelector('.scroll .cd .row.g6'); if (marks && !boosted(l)) marks.children[1]?.remove(); else if (marks && marks.children.length < 2) marks.append(mark('Boosted', 'boost'))
      put(by(el, /^Live since/), `Live since ${l.since}`)
      put(by(el, /^Availability confirmed/), l.confirmed === TODAY || !due() ? `Availability confirmed ${l.confirmed === TODAY ? 'today' : when(l.confirmed || TODAY).date}. The next check is ${when(plus(l.confirmed || TODAY, 14)).date}.` : 'Availability confirmed 7 Dec. The next check is today.')
      const nums = all(el, '.scroll .sq .num'); nums.slice(0, 3).forEach((n, i) => put(n, String(l.views[i])))
      if (!l.views[0]) { const s = nums[0]?.closest('.sq').querySelector('svg'); s?.replaceWith(make('<div class="c2 tx z14 fb W4" style="padding:12px 0">No views yet. Seekers can find this space now.</div>')) }
    }
    if (/P-045/.test(page)) row(el, 'Sent', l.sent === '21 Dec' ? 'Today' : l.sent)
    if (page === 'P-054') put(by(el, /^Hidden since/), `Hidden since ${l.hidden}`)
    if (page === 'P-047') put(by(el, '2 things to fix'), `${count(todo(l) || 1, 'thing')} to fix`)
  })
  const LIST = 'P-045 P-045A P-046 P-047 P-049 P-054'
  route(LIST, { 'Edit listing': 'P-050', 'Resume listing': () => { const l = listing(); return { ...resume(l), replace: 1 } }, '~Availability': 'P-052' })
  show('P-023', el => { const l = listing(), s = el.querySelector('.sheet'); put(by(s, 'Ambattur Warehouse'), l.name); put(by(s, /live since/), `${sqft(l.size)}, ${l.status === 'live' ? `live since ${l.since}` : NAMES[l.status].toLowerCase()}`)
    if (l.status !== 'live') { const p = by(s, 'Pause listing'), li = p.closest('.li'); if (l.status === 'paused') put(p, 'Resume listing'); else li.remove() }
    if (l.status === 'rejected') all(s, '.li').filter(e => /Edit|Update|Preview|Share/.test(textOf(e))).forEach(e => e.remove()) })
  route('P-023', { 'Resume listing': () => { const r = resume(listing()); return { back: 1, then: { ...r, replace: 1 } } } })
  show('P-053', el => swap(el.querySelector('.sheet'), 'Ambattur Warehouse', listing().name))
  route('P-053', { 'Pause listing': () => { stop(listing()); return { back: 1, then: { go: 'P-054', replace: 1, ...said('Listing paused. Seekers can’t find it now.') } } } })
  route('P-055', { 'Delete listing': () => { const l = listing(); d.listings = d.listings.filter(e => e !== l); now.listing = ''; st.tab = 'All'; save(); return { tab: 'P-022', ...said(`${l.name} deleted.`) } } })

  // changing a listing
  show('P-050', el => {
    const l = listing(), g = st.edit?.id === l.id ? st.edit : (st.edit = { id: l.id, name: l.name, size: l.size, rent: l.rent, desc: l.desc })
    put(all(el, '.ab .ell')[1], l.name)
    fill(field(el, 'Listing name'), g.name); fill(field(el, 'Available now'), g.size.toLocaleString('en-IN')); fill(field(el, 'Monthly rent'), g.rent ? rupees(g.rent) : ''); fill(field(el, 'Description'), g.desc)
    el.addEventListener('input', () => Object.assign(g, { name: value(field(el, 'Listing name')), size: digits(value(field(el, 'Available now'))), rent: digits(value(field(el, 'Monthly rent'))), desc: value(field(el, 'Description')) }))
    const v = n => all(el, '.li').find(e => textOf(e).startsWith(n)).querySelector('.v')
    put(v('Location'), l.area); put(v('Facilities'), `${l.fac.filter(Boolean).length} added`); put(v('Photos'), String(l.photos.length)); put(v('Ownership'), ['Owner', 'Manager', 'Broker'][l.own])
  })
  route('P-050', { 'Save changes': () => {
    const el = x.root(), l = listing(), g = st.edit
    if (!check([[field(el, 'Listing name'), g.name.length < 3, 'Enter a name for the listing'], [field(el, 'Available now'), g.size < 50 || g.size > l.total, g.size > l.total ? `The whole space has ${sqft(l.total)}` : 'Enter the free area'], [field(el, 'Monthly rent'), g.rent < 500, 'Enter the monthly rent']])) return 'done'
    Object.assign(l, { name: g.name, size: g.size, rent: g.rent, desc: g.desc }); st.edit = null; save()
    return back('Changes saved.')
  }, '@back': () => { st.edit = null; return '<' } })

  // is it still free
  show('P-051 P-052', (el, page) => {
    const l = listing(), g = page === 'P-052' ? (st.area?.id === l.id ? st.area : (st.area = { id: l.id, size: l.size, from: l.from })) : { size: l.size }
    const bars = () => { el.querySelector('.ar18 .b i').style.width = (g.size / l.total) * 100 + '%'; const s = all(el, '.ar18 .col>span'); put(s[0], sqft(g.size)); put(s[2], sqft(l.total - g.size)) }
    bars()
    if (page === 'P-051') { swap(el, 'Ambattur Warehouse', l.name); swap(el, /Is 2,000/g, `Is ${l.size.toLocaleString('en-IN')}`); swap(el, /^2,000\ssq\.\sft\.,\sAmbattur/, `${sqft(l.size)}, ${l.area}`); put(first(el, '₹20,000'), rupees(l.rent)); el.querySelector('.ph.sq').style.backgroundImage = bg(l); return }
    swap(el, 'Ambattur Warehouse', l.name); put(by(el, /^Was /), `Now ${sqft(l.size)}`)
    const card = el.querySelector('.step').closest('.cd'), redo = () => { stepper(card.querySelector('.step'), { value: g.size, min: 0, max: l.total, change: v => { g.size = Math.min(v, l.total); more() } }); more() }
    const more = () => { bars(); track(card.querySelector('.trk'), { share: g.size / l.total, set: s => { g.size = Math.round((s * l.total) / 100) * 100; redo() } }) }
    put(all(card, '.row.sp.c2 span')[1], sqft(l.total))
    redo()
    dateField(el, field(el, 'Available from'), () => g.from, v => { g.from = v })
  })
  const fromWords = f => (!f || f <= TODAY ? 'Today, 21 Dec 2026' : when(f).long)
  /** A date field that opens a calendar below it. */
  const dateField = (el, f, get, set) => {
    const line = f.querySelector('.inp'), face = box(f)
    put(face, fromWords(get()))
    line.dataset.own = 1; line.setAttribute('role', 'button'); line.tabIndex = 0; line.setAttribute('aria-expanded', 'false')
    const flipOpen = e => {
      e.stopPropagation()
      const open = f.querySelector('.fl-cal')
      line.setAttribute('aria-expanded', !open)
      if (open) return open.remove()
      const c = make(x.piece('P-063', '.scroll .cd:has([style*="repeat(7"])')); c.className = 'fl-cal'; c.style.cssText = ''; c.querySelector('.row.sp')?.remove()
      f.append(c)
      calendar(c, { value: get() || TODAY, pick: v => { set(v); put(face, fromWords(v)); setTimeout(() => { c.remove(); line.setAttribute('aria-expanded', 'false') }, 120) } })
      c.scrollIntoView({ block: 'nearest' })
    }
    line.onclick = flipOpen
    line.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); flipOpen(e) } }
  }
  route('P-051', { 'Yes, still available': () => { const l = listing(); l.confirmed = TODAY; save(); return { go: 'P-046', replace: 1, ...said('Thanks. The next check is on 4 Jan.') } }, 'Update area': { go: 'P-052', replace: 1 }, 'It’s taken': () => { stop(listing()); return { go: 'P-054', replace: 1, ...said('Listing paused. Resume it when the space is free.') } } })
  route('P-052', { Save: () => { const l = listing(), g = st.area; st.area = null; if (!g.size) { stop(l); return { go: 'P-054', replace: 1, ...said('No free area, so the listing is paused.') } } Object.assign(l, { size: g.size, from: g.from > TODAY ? g.from : '', confirmed: TODAY }); save(); return back('Availability saved.') } })

  // what was asked to be fixed
  show('P-048', el => {
    const l = listing('pad') && d.listings.find(e => e.status === 'changes') || listing()
    now.listing = l.id
    if (!l.letter.ok) return
    put(by(el, '1 of 2 fixed'), '2 of 2 fixed'); el.querySelector('.pg18 i').style.width = '100%'
    const c = all(el, '.cd').find(e => /^Ownership/.test(textOf(e))); c.querySelector('.badge').replaceWith(mark('Completed', 'good')); put(by(c, /^Upload a clearer/), 'New letter added.'); put(c.querySelector('.btn'), 'Change the letter')
  })
  route('P-048', { 'Upload new letter': () => { listing().letter = LETTER; save(); x.again(); return { say: 'Sample letter added.' } }, 'Change the letter': { say: 'Sample letter added.' }, 'Resubmit for review': () => { const l = listing(); if (!l.letter.ok) return oops('Upload a clearer letter first.'); return sendIn(l) } })
  const sendIn = l => { l.status = 'review'; l.sent = '21 Dec'; delete l.step; d.fresh = false; save(); st.tab = 'All'; return { tab: 'P-022', then: () => { now.listing = l.id; return 'P-044' } } }
  show('P-044', el => { const l = listing(); swap(el, 'Ambattur Warehouse', l.name); row(el, 'Free', `${sqft(l.size)}, from ${l.from ? when(l.from).date : 'today'}`); row(el, 'Rent', `${rupees(l.rent)} / month`) })
  route('P-044', { 'View listing': { go: 'P-045', replace: 1 }, 'Back to Listings': () => { st.tab = 'All'; return { tab: 'P-022' } } })

  // ---------- adding a space, step by step
  const STEPS = ['', 'P-028', 'P-029', 'P-030', 'P-031', 'P-033', 'P-034', 'P-040', 'P-041'], TITLES = ['', 'What are you listing?', 'Where is the space?', 'Area and availability', 'Rent and pricing', 'Facilities', 'Photos', 'Ownership', 'Check and submit']
  const WORD = { Warehouse: 'Warehouse', 'Cold storage': 'Cold Room', Office: 'Office', Parking: 'Parking', Industrial: 'Industrial Unit', Commercial: 'Commercial Space' }
  const freeName = (area, type) => { const n = `${area} ${WORD[type]}`; let k = 1; while (d.listings.some(l => l.name === (k > 1 ? `${n} ${k}` : n))) k++; return k > 1 ? `${n} ${k}` : n }
  const start = () => {
    const l = { ...base, id: 'n' + Date.now().toString(36), type: 'Warehouse', area: 'Ambattur', pin: '600058', address: 'Plot 14, 3rd Main Road, Ambattur Industrial Estate', landmark: 'Near the Ambattur OT bus stop', size: 2000, total: 6000, rent: 20000, dep: 60000, care: 2000, desc: DESC, photos: [], status: 'draft', step: 1, auto: true }
    l.name = freeName(l.area, l.type)
    d.listings.unshift(l); now.listing = l.id; save()
    return 'P-028'
  }
  const editing = () => /^P-0(41|50)$/.test(x.below()) || listing().status !== 'draft'
  const goOn = (n, test) => () => {
    const l = listing()
    if (test && !test(l, x.root())) return 'done'
    if (l.status === 'draft') l.step = Math.max(l.step || 1, Math.min(8, n + 1))
    save()
    return editing() ? back(x.below() !== 'P-041' ? 'Changes saved.' : '') : STEPS[n + 1]
  }
  const top = el => {
    if (!editing()) return
    const [main, exit] = all(el, '.cta .btn'); put(main, 'Save'); exit?.remove()
    if (x.below() !== 'P-041') { put(by(el, /^Step \d of 8/), 'Edit listing'); by(el, 'Draft saved')?.remove(); el.querySelector('.pg18')?.remove() }
  }
  const step = (n, ids, onNext, onShow) => { for (const id of ids.split(' ')) { show(id, el => { onShow?.(el, listing()); top(el) }); route(id, { '~Next:': goOn(n, onNext), Save: goOn(n, onNext), 'Save and exit': () => { save(); return { draft: 1 } } }) } }
  route('P-018', { 'Start listing': () => ({ go: start(), replace: 1 }) })
  show('P-025', el => { const l = listing(), s = el.querySelector('.sheet'); put(by(s, /saved at step/), `${l.name}, saved at step ${l.step} of 8, ${TITLES[l.step]}.`); s.querySelector('.pg18 i').style.width = l.step * 12.5 + '%'; put(by(s, /^Continue at step/), `Continue at step ${l.step}`) })
  route('P-025', { '~Continue at step': () => ({ back: 1, then: STEPS[listing().step] }), 'Start a new listing': () => ({ back: 1, then: start() }) })

  step(1, 'P-028', (l, el) => check([[field(el, 'Listing name'), l.name.length < 3, 'Enter a name for the listing']]), (el, l) => {
    const tiles = all(el, '.sq.col.ctr'), f = field(el, 'Listing name')
    chosen(tiles, e => textOf(e) === l.type); fill(f, l.name)
    f.addEventListener('input', () => { l.name = value(f); l.auto = false; save() })
    read['P-028'] = () => { l.type = pickedText(tiles); if (l.auto) { l.name = ''; l.name = freeName(l.area, l.type); fill(f, l.name) } save() }
  })
  const PLACE = [['Address', 'address'], ['City', 'city'], ['Pincode', 'pin'], ['Area', 'area'], ['Landmark (optional)', 'landmark']]
  step(2, 'P-029', (l, el) => check([[field(el, 'Address'), !l.address, 'Enter the address'], [field(el, 'City'), !l.city, 'Enter the city'], [field(el, 'Pincode'), !/^\d{6}$/.test(l.pin), 'A pincode has 6 digits'], [field(el, 'Area'), !l.area, 'Enter the area']]), (el, l) => {
    PLACE.forEach(([n, k]) => { const f = field(el, n); fill(f, l[k]); f.addEventListener('input', () => { l[k] = value(f); if (k === 'area' && l.auto && l.area) { l.name = ''; l.name = freeName(l.area, l.type) } save() }) })
  })
  const M = 1 / 0.092903
  step(3, 'P-030', (l, el) => { if (!l.size) { oops('Enter the free area.'); return false } if (l.size > l.total) { oops('The free area can’t be larger than the total area.'); return false } return true }, (el, l) => {
    const units = all(el, '.sgp span'), [totalBox, freeBox] = all(el, '.step')
    const face = n => (d.unit === 'm' ? Math.round(n / M) : n), real = n => (d.unit === 'm' ? Math.round(n * M) : n), name = () => (d.unit === 'm' ? 'sq. m' : 'sq. ft.')
    const bars = () => { el.querySelector('.ar18 .b i').style.width = l.total ? Math.min(100, (l.size / l.total) * 100) + '%' : 0; const s = all(el, '.ar18 .col>span'); put(s[0], `${face(l.size).toLocaleString('en-IN')} ${name()}`); put(s[2], `${face(Math.max(0, l.total - l.size)).toLocaleString('en-IN')} ${name()}`); save() }
    const draw = () => {
      chosen(units, e => textOf(e) === name())
      all(el, '.row.sp .col>.c2').forEach(e => { if (/^sq\./.test(textOf(e))) put(e, name()) })
      const by = d.unit === 'm' ? 10 : 100
      stepper(totalBox, { value: face(l.total), min: by, max: 200000, by, change: v => { l.total = real(v); if (l.size > l.total) { l.size = l.total; draw() } bars() } })
      stepper(freeBox, { value: face(l.size), min: 0, max: face(l.total), by, change: v => { l.size = Math.min(real(v), l.total); bars() } })
      bars()
    }
    draw()
    read['P-030'] = () => { const to = pickedText(units) === 'sq. m' ? 'm' : 'ft'; if (to !== d.unit) { d.unit = to; draw() } l.min = parseInt(pickedText(mins)) || l.min; save() }
    dateField(el, field(el, 'Available from'), () => l.from, v => { l.from = v > TODAY ? v : ''; save() })
    const f = field(el, 'Shortest rental'), bar = units[0].parentElement.cloneNode(false)
    bar.innerHTML = [1, 3, 6, 12].map(n => `<span class="${n === l.min ? units.find(e => e.classList.contains('on')).className : units.find(e => !e.classList.contains('on')).className}">${count(n, 'month')}</span>`).join('')
    bar.classList.add('fl-two')
    f.querySelector('.inp').replaceWith(bar)
    f.querySelector('.hp')?.remove()
    const mins = [...bar.children]
  })
  const RENT = 'Enter the monthly rent to continue'
  step(4, 'P-031 P-032', (l, el) => {
    if (l.rent >= 500) return true
    const inp = el.querySelector('.inp:has(.num)'), card = inp.closest('.cd')
    card.querySelectorAll('.et').forEach(e => e.remove()); card.querySelector('.hp')?.style.setProperty('display', 'none')
    inp.classList.add('er'); inp.after(make(`<span class="et cE tx z14 fb W5 ml" role="alert" style="margin-top:8px">${l.rent ? 'Enter at least ₹500' : RENT}</span>`)); inp.scrollIntoView({ block: 'center' })
    return false
  }, (el, l) => {
    const inp = el.querySelector('.inp:has(.num)'), main = inp.querySelector('.num'), dep = field(el, 'Security deposit'), care = field(el, 'Maintenance'), hint = by(el, /per sq\. ft\. for/), sw = el.querySelector('.sw')
    main.textContent = l.rent ? rupees(l.rent) : '₹'; fill(dep, rupees(l.dep)); fill(care, rupees(l.care))
    main.inputMode = 'numeric'; box(dep).inputMode = 'numeric'; box(care).inputMode = 'numeric'
    if (sw) flip(sw, l.nego)
    const sum = () => {
      put(hint, l.rent ? `₹${(l.rent / l.size).toFixed(1).replace('.0', '')} per sq. ft. for ${sqft(l.size)}` : `For ${sqft(l.size)}`)
      const c = all(el, '.cd').find(e => /^What a seeker pays/.test(textOf(e))); if (!c) return
      row(c, 'Monthly rent', rupees(l.rent)); row(c, 'Deposit, returned at the end', rupees(l.dep)); row(c, 'Monthly maintenance', rupees(l.care)); put(c.querySelector('.num'), rupees(l.rent + l.dep + l.care)); save()
    }
    inp.addEventListener('input', () => { inp.classList.remove('er'); inp.closest('.cd').querySelectorAll('.et').forEach(e => e.remove()); if (hint) hint.style.display = ''; const was = l.rent; l.rent = digits(main.textContent); if (!l.dep || l.dep === was * 3) { l.dep = l.rent * 3; fill(dep, rupees(l.dep)) } sum() })
    dep.addEventListener('input', () => { l.dep = digits(value(dep)); sum() }); care.addEventListener('input', () => { l.care = digits(value(care)); sum() })
    for (const [e, k] of [[main, 'rent'], [box(dep), 'dep'], [box(care), 'care']]) e.addEventListener('blur', () => { e.textContent = rupees(l[k]) })
    read['P-031'] = read['P-032'] = () => { l.nego = sw.classList.contains('on'); save() }
    sum()
  })
  step(5, 'P-033', null, (el, l) => {
    const tiles = all(el, '.sq.col.ctr'), like = e => ({ c: e.className, s: e.style.cssText })
    el.tileLook = { on: like(tiles.find(t => /\b(bgY|bgA)\b/.test(t.className))), off: like(tiles.find(t => !/\b(bgY|bgA)\b/.test(t.className))) }
    put(by(el, /^Showing facilities/), `Showing facilities that matter for ${/^[AEIOU]/.test(l.type) ? 'an' : 'a'} ${{ Industrial: 'industrial unit', Commercial: 'commercial space', Parking: 'parking space' }[l.type] || l.type.toLowerCase()}.`)
    chosen(tiles, e => l.fac[FACILITIES.indexOf(textOf(e))])
    stepper(el.querySelector('.step'), { value: l.ceil, min: 6, max: 60, by: 1, change: v => { l.ceil = v; save() } })
    read['P-033'] = () => { l.fac = FACILITIES.map(n => (/\b(bgY|bgA)\b/.test(tiles.find(t => textOf(t) === n).className) ? 1 : 0)); save() }
  })
  // photos
  const POOL = { Office: ['office', 'parking'], Parking: ['parking', 'yard'], 'Cold storage': ['units', 'padi_ent', 'storage'], Industrial: ['shed', 'avadi'], Commercial: ['gui', 'shop'] }
  const SHOWS = { amb: 'Inside', amb_ext: 'Outside', dock: 'Loading dock', amb_in2: 'Main hall', power: 'Power backup', office: 'Office floor', parking: 'Parking', yard: 'Yard', units: 'Inside', padi_ent: 'Entrance', storage: 'Storage units', shed: 'Outside', avadi: 'Front', gui: 'Front', shop: 'Road side', madh_wh: 'Loading side', amb_bay: 'Bay' }
  const addSome = l => { const pool = [...(POOL[l.type] || []), 'amb', 'amb_ext', 'dock', 'amb_in2', 'power', 'yard', 'madh_wh', 'amb_bay', 'parking', 'units', 'shed', 'gui'].filter((n, i, a) => a.indexOf(n) === i && !l.photos.some(p => p[0] === n)); const n = Math.min(l.photos.length < 3 ? 4 - l.photos.length : 1, 12 - l.photos.length); l.photos.push(...pool.slice(0, n).map(k => [k, SHOWS[k]])); save(); return n }
  const enough = l => { if (l.photos.length >= 3) return true; oops(`Add at least 3 photos. You have ${l.photos.length}.`); return false }
  step(6, 'P-034 P-037 P-038 P-039', enough)
  show('P-037', el => {
    const l = listing(), cover = el.querySelector('.ct>.ph.sq'), grid = cover.nextElementSibling, tile = grid.querySelector('.ph.sq'), add = grid.lastElementChild
    put(by(el, /^\d+ of 12 photos/), `${l.photos.length} of 12 photos`); put(by(el, /^Drag to reorder/), 'The first photo is the cover. Tap another photo to make it the cover.')
    const dress = (e, i) => {
      e.style.backgroundImage = u().photo(l.photos[i][0])
      const cross = [...e.children].find(c => c.classList.contains('cW'))
      cross.setAttribute('role', 'button'); cross.tabIndex = 0; cross.setAttribute('aria-label', `Remove photo ${i + 1}, ${l.photos[i][1]}`)
      cross.onclick = ev => { ev.stopPropagation(); l.photos.splice(i, 1); save(); x.again(); say('Photo removed.') }
      if (i) { e.setAttribute('role', 'button'); e.tabIndex = 0; e.setAttribute('aria-label', `${l.photos[i][1]}. Make it the cover`); e.onclick = ev => { ev.stopPropagation(); l.photos.unshift(...l.photos.splice(i, 1)); save(); x.again(); say(`${l.photos[0][1]} is the cover now.`) } }
      return e
    }
    if (l.photos.length) dress(cover, 0)
    grid.replaceChildren(...l.photos.slice(1).map((_, i) => dress(tile.cloneNode(true), i + 1)), ...(l.photos.length < 12 ? [add] : []))
  })
  const addPhotos = () => { const n = addSome(listing()); return { back: 1, then: { say: `${count(n, 'sample photo')} added.` } } }
  const pickPhotos = () => (d.photosAllowed ? addPhotos() : { go: 'P-036', replace: 1 })
  route('P-034 P-037', { 'Choose photos': 'P-035', '~Add photos': 'P-035' })
  route('P-035', { '~Take a photo': pickPhotos, '~Choose from': pickPhotos, '~photo': pickPhotos })
  const allow = () => { d.photosAllowed = true; return addPhotos() }
  route('P-036', { 'Allow full access': allow, 'Limit access': allow, 'Don’t allow': { go: 'P-039', replace: 1 } })
  route('P-039', { 'Open Settings': allow, 'Not now': '<' })

  step(7, 'P-040', (l, el) => {
    const n = field(el, 'Name'), p = field(el, 'Mobile number')
    if (l.own && !check([[n, !l.owner, 'Enter the owner’s name'], [p, l.ownerPhone.replace(/\s/g, '').length < 10, 'Enter the owner’s mobile number']])) return false
    if (!el.querySelector('.cbx').classList.contains('on')) { oops('Tick the box at the bottom to confirm.'); return false }
    return true
  }, (el, l) => {
    const radios = all(el, '.radio'), cards = all(el, '.ct>.cd'), n = field(el, 'Name'), p = field(el, 'Mobile number')
    const draw = () => { radio(radios, r => radios.indexOf(r) === l.own); cards[1].style.display = cards[2].style.display = l.own ? '' : 'none'; put(by(cards[3], /^I (have|own)/), l.own ? 'I have the owner’s permission to list this space on Spacely.' : 'I own this space and can list it on Spacely.') }
    fill(n, l.owner); fill(p, l.ownerPhone)
    n.addEventListener('input', () => { l.owner = value(n); save() }); p.addEventListener('input', () => { l.ownerPhone = value(p); save() })
    read['P-040'] = () => { l.own = Math.max(0, radios.findIndex(r => r.classList.contains('on'))); draw(); save() }
    draw()
  })
  step(8, 'P-041', null, (el, l) => {
    const cover = el.querySelector('.ph.sq'); cover.style.backgroundImage = bg(l); const n = cover.querySelector('.cW'); put(n, String(l.photos.length))
    const col = cover.nextElementSibling.children; put(col[0], l.name); put(col[1], `${sqft(l.size)}, ${l.area}`); put(first(col[2], '₹20,000') || col[2], rupees(l.rent)); if (!col[2].querySelector('small')) col[2].innerHTML = `${rupees(l.rent)} <small>/&nbsp;month</small>`
    const part = (name, html) => { const s = all(el, '.li').find(e => textOf(e).startsWith(name)).querySelector('.f1.col').children[1], keep = s.querySelector('.row'); s.innerHTML = html.map(t => nb(esc(t))).join('<br>'); if (keep) s.append(keep) }
    const has = FACILITIES.filter((_, i) => l.fac[i]), not = FACILITIES.filter((_, i) => !l.fac[i]), low = a => a.map(w => (w === 'CCTV' ? w : w.toLowerCase())).join(', ')
    const cap = s => s && s[0].toUpperCase() + s.slice(1)
    part('Property', [`${l.type}, ${l.name}`]); part('Location', [`${l.address}, ${l.area && !l.address.includes(l.area) ? l.area + ', ' : ''}${l.city} ${l.pin}`]); part('Area', [`${l.size.toLocaleString('en-IN')} of ${sqft(l.total)}`, `From ${l.from ? when(l.from).long : 'today'}`, `Shortest rental ${count(l.min, 'month')}`])
    part('Rent', [`${rupees(l.rent)} / month${l.nego ? ', negotiable' : ''}`, `Deposit ${rupees(l.dep)}, maintenance ${rupees(l.care)} / month`]); part('Facilities', [`${has.length ? cap(low(has)) : 'None'}.${not.length ? ` No ${low(not)}.` : ''}`, `Ceiling ${l.ceil} ft`]); part('Ownership', [['Owner', 'Manager with permission, letter uploaded', 'Broker with permission, letter uploaded'][l.own]])
  })
  delete R['P-041']['~Next:']
  route('P-041', { 'Submit for review': () => { const l = listing(); if (l.rent < 500) return oops('Set the monthly rent first.'); if (!enough(l)) return 'done'; return sendIn(l) } })

  // how a seeker sees it
  show('P-042', el => {
    const l = listing(), pay = all(el, '.cd').find(c => /^What you pay/.test(textOf(c)))
    if (l.id !== 'amb' || l.name !== 'Ambattur Warehouse') swap(el, 'Ambattur Warehouse', l.name)
    if (l.id !== 'amb') swap(el, 'Ambattur Industrial Estate, Chennai', `${l.area}, ${l.city}`)
    const t = by(el, 'Warehouse'); if (t) put(t, l.type)
    swap(el, /₹10\sper/, `₹${(l.rent / l.size).toFixed(1).replace('.0', '')} per`)
    const nums = all(el, '.scroll .num,.scroll .fh'); const set = (was, to) => nums.filter(e => textOf(e) === was).forEach(e => put(e, to))
    row(pay, 'Monthly rent', rupees(l.rent)); row(pay, 'Deposit, returned when you leave', rupees(l.dep)); row(pay, 'Monthly maintenance', rupees(l.care)); put(first(pay, '₹82,000'), rupees(l.rent + l.dep + l.care))
    const price = all(el, '.scroll *').find(e => !e.children.length && textOf(e) === '₹20,000' && !e.closest('[data-go]') && !pay.contains(e)); if (price) put(price, rupees(l.rent)); else swap(el.querySelector('.scroll .cd'), '₹20,000', rupees(l.rent))
    set('2,000', l.size.toLocaleString('en-IN')); set('1', String(l.min)); swap(el, /18\sft/, `${l.ceil} ft`)
    const about = by(el, new RegExp('^' + DESC.slice(0, 40))); if (about) l.desc ? put(about, l.desc) : about.closest('.cd').remove()
    swap(el, 'Arjun K.', d.account.name); put(by(el, /^Partner, broker/), `Partner, ${['owner', 'manager', 'broker'][l.own]}`)
    const move = l.from ? `From ${when(l.from).date}` : ''; if (move) { swap(el, 'Available now', move); row(el, 'Move in', move) }
    FACILITIES.forEach((n, i) => { const e = first(all(el, '.cd').find(c => /^What you get/.test(textOf(c))), n), r = e?.closest('.row'); if (!r) return; const none = by(r, 'Not available'); if (l.fac[i] && none) { none.remove(); e.className = 'p1 w5 tx z15 fb W5' } else if (!l.fac[i] && !none) { e.className = 'p1 c2 tx z15 fb W4'; e.after(make('<span class="p3 c2 tx z13 fb W4">Not available</span>')) } })
    if (l.id !== 'amb') all(el, '.li').find(e => /^Floor size/.test(textOf(e)))?.remove()
  })

  // ---------- enquiries
  const PLACED = 'Ambattur Warehouse', own = () => listing('amb')?.name || PLACED
  const BADGE = p => { const v = visitOf(p.id); if (p.state === 'closed') return ['Closed', 'quiet']; if (v?.status === 'requested') return ['Wants a visit', 'wait']; if (v?.status === 'offered') return ['New time sent', 'wait']; if (v?.status === 'confirmed') return ['Visit booked', 'good']; if (v?.status === 'done') return [v.result || 'Visited', 'good']; return p.replied ? ['Replied', 'good'] : ['New', 'good'] }
  const STATE = { 'P-056': 'answer', 'P-057': 'progress', 'P-058': 'closed' }
  show('P-056 P-057 P-058', (el, page) => {
    const cards = all(el, '.ct>.cd'), tpl = cards[0].cloneNode(true), ct = cards[0].parentElement, n = s => d.people.filter(p => p.state === s).length, chips = all(el, '.tabs19 .ch')
    ;[['To answer', 'answer'], ['In progress', 'progress'], ['Closed', 'closed']].forEach(([t, s], i) => put(chips[i], `${t} ${n(s)}`))
    const last = by(ct, 'Closed enquiries are kept for 90 days.')?.closest('.nt').parentElement
    cards.forEach(c => c.remove())
    const list = d.people.filter(p => p.state === STATE[page]).map(p => {
      const c = tpl.cloneNode(true), v = visitOf(p.id); [...c.children].slice(1).forEach(e => e.remove())
      c.dataset.person = p.id
      const av = c.querySelector('.av'); picture(av, p)
      const s = [...c.querySelector('.f1.col').children]; put(s[0], p.name); put(s[1], `${sqft(p.size)} • ${count(p.months, 'month')} from ${p.move}`); put(s[2], `${own()}, ${p.day}`)
      c.querySelector('.badge').replaceWith(mark(...BADGE(p)))
      const btn = (t, main) => c.append(make(`<div class="row g8" style="margin-top:14px"><div class="btn ${main ? 'pri bgK cW' : 'sec bgW'} sm f1 tx z15 fb W6 ml">${t}</div></div>`)), say1 = t => c.append(make(`<div class="tx z14 fb W4 c2" style="margin-top:12px">${nb(esc(t))}</div>`))
      if (p.state === 'closed') say1(p.why)
      else if (v?.status === 'requested') btn('Answer visit', 1)
      else if (v?.status === 'confirmed') { say1(`Visit ${v.date === TODAY ? 'today' : when(v.date).short}, ${v.time} at ${own()}.`); btn('Chat') } else if (v?.status === 'offered') { say1(`You suggested ${at(v)}. ${f1(p)} hasn’t answered yet.`); btn('Chat') } else if (v?.status === 'done' && !v.result) { say1(`Visited ${when(v.date).short}. Record how it went to keep this enquiry up to date.`); btn('Record outcome', 1) } else btn(p.replied || v ? 'Chat' : 'Reply in chat', !p.replied && !v)
      return c
    })
    if (!list.length) list.push(make(`<div class="fl-none"><div class="tx z20 fh W6">${{ answer: 'Nothing to answer', progress: 'Nothing in progress', closed: 'No closed enquiries' }[STATE[page]]}</div><div class="c2 tx z15 fb W4">${{ answer: 'New enquiries show up here.', progress: 'Enquiries you answered show up here.', closed: 'Enquiries that are over show up here.' }[STATE[page]]}</div></div>`))
    ct.append(...list, ...(last ? [last] : []))
  })
  const picture = (av, p) => { av.className = 'av bgS tx z17 fh W6 ml'; av.style.backgroundImage = p.av ? `url(${x.asset(p.av + '.webp')})` : 'none'; av.textContent = p.av ? '' : p.k || p.name.split(' ').map(w => w[0]).join('') }
  const inPerson = then => (_, b) => { const c = b.closest('[data-person]'); if (!c) return null; now.person = c.dataset.person; return then(person()) }
  const openPerson = p => { now.person = p.id; const v = visitOf(p.id); return p.state === 'closed' && v?.status === 'missed' ? openVisit(v) : 'P-059' }
  const none = { '~Priya Sharma': 0, '~Karthik R.': 0, '~Divya M.': 0, '~Imran K.': 0, '~Rahul P.': 0 }
  route('P-056 P-057 P-058', { ...none, '.cd': inPerson(openPerson), 'Answer visit': inPerson(p => openVisit(visitOf(p.id))), 'Reply in chat': inPerson(() => 'P-103'), Chat: inPerson(() => 'P-103'), 'Record outcome': { tab: 'P-069' } })

  show('P-059 P-059K P-060', el => {
    const p = person(), v = visitOf(p.id), l = listing('amb'), size = l?.size || 2000
    const [t, s] = [el.querySelector('.st19 .t'), el.querySelector('.st19 .s')]
    put(t, v?.status === 'requested' ? `${f1(p)} wants to visit` : p.state === 'closed' ? 'Enquiry closed' : p.replied || v ? `Enquiry from ${f1(p)}` : `New from ${f1(p)}`)
    put(s, v?.status === 'requested' ? `${own()}, ${at(v)}. Waiting for your answer.` : p.state === 'closed' ? p.why : v?.status === 'confirmed' ? `${own()}, visit on ${at(v)}.` : v ? `${own()}, ${at(v)}.` : `${own()}. No visit requested yet. Reply to share details or invite a visit.`)
    swap(el, 'Priya Sharma', p.name); put(by(el, 'Sharma Distributors') || by(el, 'No business name'), p.biz); picture(el.querySelector('.av'), p)
    const m = by(el, /^We store packaged food|^We ship online/); if (m) put(m, p.msg)
    const c = all(el, '.cd').find(c => /^Space needed/.test(textOf(c))), num = c.querySelector('.num'); num.innerHTML = `${p.size.toLocaleString('en-IN')} <small>sq.&nbsp;ft.</small>`
    put(c.querySelector('.ink'), p.size > size ? `${sqft(p.size - size)} more than you have` : p.size === size ? 'Takes all your free area' : `${sqft(size - p.size)} left over`); c.querySelector('.trk i').style.width = Math.min(100, (p.size / size) * 100) + '%'; put(all(c, '.row.sp.c2 span')[1], `${sqft(size)} free`)
    row(c, 'Move in', `${p.move} 2027`); row(c, 'Rental period', count(p.months, 'month')); row(c, 'Use', p.use); row(c, 'Reply by', p.by)
    const [main, no] = all(el, '.cta .btn'); put(main, v?.status === 'requested' ? 'Answer visit' : p.replied || v ? 'Open chat' : 'Reply in chat'); if (p.state === 'closed') no.remove()
    const sh = el.querySelector('.sheet'); if (sh) swap(sh, 'Priya', f1(p))
  })
  route('P-059 P-059K', { 'Answer visit': () => openVisit(visitOf(person().id)), 'Reply in chat': 'P-103', 'Open chat': 'P-103', '@phone': () => ({ say: `Calling ${person().name}` }) })
  route('P-060', { 'Mark not suitable': () => { const p = person(), r = textOf(x.root().querySelector('.radio.on')?.closest('.row') || {}), v = visitOf(p.id); p.state = 'closed'; p.why = `You marked it as not suitable${r ? `: ${r[0].toLowerCase()}${r.slice(1)}` : ''}.`; if (v && coming(v)) v.status = 'declined'; save(); return { tab: 'P-058', ...said(`${f1(p)} gets a polite note.`) } } })

  // ---------- visits
  const visit = () => d.visits.find(v => v.id === now.visit) || d.visits.find(v => v.who === now.person) || d.visits[0]
  const pageOfVisit = v => ({ requested: 'P-062', offered: 'P-062', declined: 'P-062', cancelled: 'P-062', confirmed: 'P-065', missed: 'P-071', done: { 'Came, not sure': 'P-070b', 'Not interested': 'P-070c' }[v.result] || (v.result ? 'P-070' : 'P-069') })[v.status]
  const openVisit = v => { now.visit = v.id; now.person = v.who; const p = pageOfVisit(v); return p === 'P-069' ? { tab: p } : p }
  const HEAD = { offered: ['You suggested a new time', p => `Waiting for ${p} to answer.`, 'New time sent', 'wait'], declined: ['You declined this visit', p => `${p} got your reason and similar spaces.`, 'Declined', 'quiet'], cancelled: ['You cancelled this visit', p => `${p} was told.`, 'Cancelled', 'quiet'] }
  const OUT = { 'Came, interested': p => `${f1(p)} wants ${sqft(p.size)} for ${count(p.months, 'month')}.`, 'Came, not sure': p => `${f1(p)} is comparing other spaces.`, 'Not interested': p => `${f1(p)} is looking for something else.` }
  show('P-062 P-063 P-064 P-065 P-066 P-067 P-070 P-070b P-070c P-071', (el, page) => {
    const v = visit(), p = person(v.who), l = listing('amb')
    now.visit = v.id; now.person = p.id
    if (page === 'P-063') return
    const who = { 'P-070': 'Imran', 'P-070b': 'Imran', 'P-070c': 'Imran', 'P-071': 'Rahul' }[page] || 'Priya'
    swap(el, /Priya\sSharma/g, p.name); swap(el, 'Rahul P.', p.name); swap(el, new RegExp(`\\b${who}\\b`, 'g'), f1(p)); put(by(el, 'Sharma Distributors'), p.biz)
    const av = el.querySelector('.scroll .av'); if (av) picture(av, p)
    const tile = el.querySelector('.scroll .sq.col.ctr'); dayTile(tile, v.date); const s = tile.nextElementSibling.children; put(s[0], v.time); put(s[1], when(v.date).full)
    swap(el, /\w{3}\s\d+\sDec(?=\.|$|,\s\d)/g, when(v.date).short); swap(el, /\d+:\d\d\s[AP]M(?=\sat)/g, v.time)
    if (/^P-06/.test(page)) { row(el, 'Needs', `${sqft(p.size)} from ${p.move}`); v.note ? row(el, 'Note', v.note) : by(el, 'Note')?.closest('.kv')?.remove() }
    if (l) { swap(el, PLACED, l.name); swap(el, /2,000\ssq\.\sft\.,\sAmbattur/, `${sqft(l.size)}, ${l.area}`); const r = all(el, '.scroll .cd').find(c => c.querySelector('.ph.sq')); if (r) { swap(r, '₹20,000', rupees(l.rent)); r.querySelector('.ph.sq').style.backgroundImage = bg(l) } }
    const h = HEAD[v.status]
    if (h && page === 'P-062') { put(el.querySelector('.st19 .t'), h[0]); put(el.querySelector('.st19 .s'), h[1](f1(p))); el.querySelector('.scroll .badge').replaceWith(mark(h[2], h[3])); const [c, n, x1] = all(el, '.cta .btn'); if (v.status === 'offered') { c.remove(); put(n, 'Change the time'); put(x1, 'Cancel visit') } else el.querySelector('.cta').remove() }
    if (/P-070/.test(page) && v.result) { put(by(el, /^Imran wants|is comparing|found it too far|wants \d/) || by(el, new RegExp(`^${f1(p)} (wants|is|found)`)), OUT[v.result]?.(p) || '') ; if (v.memo) { const b = by(el, 'Add a private note').closest('.btn,.lk') || by(el, 'Add a private note'); b.before(make(`<div class="cd bgW tx z15 fb W4" style="padding:14px;margin-bottom:12px"><span class="c2">Your note</span><br>${esc(v.memo)}</div>`)); put(b, 'Change the note') } }
  })
  const confirmed = v => { v.status = 'confirmed'; person(v.who).state = 'progress'; save(); return { go: 'P-066', replace: 1 } }
  route('P-062', { '~Confirm visit': () => confirmed(visit()), 'Suggest new time': 'P-063', 'Change the time': 'P-063', 'Cancel visit': 'P-067' })
  route('P-066', { Undo: () => { const v = visit(); v.status = 'requested'; person(v.who).state = 'answer'; save(); return { go: 'P-062', replace: 1 } } })
  route('P-064', { 'Decline visit': () => {
    const v = visit(), p = person(v.who), i = all(x.root(), '.sheet .radio').findIndex(r => r.classList.contains('on'))
    if (i === 0) return { back: 1, then: 'P-063' }
    v.status = 'declined'; p.state = 'closed'; p.why = i === 1 ? 'You declined the visit because the space is taken.' : 'You declined the visit because it doesn’t suit their needs.'
    const l = listing('amb'); if (i === 1 && l?.status === 'live') stop(l)
    save(); st.past = 1
    return { tab: 'P-069', ...said(i === 1 ? 'Visit declined. The listing is paused.' : `Visit declined. ${f1(p)} was told.`) }
  } })
  route('P-067', { 'Cancel visit': () => { const v = visit(), p = person(v.who); v.status = 'cancelled'; p.state = 'closed'; p.why = 'You cancelled the visit.'; save(); return { tab: 'P-069', ...said(`Visit cancelled. ${f1(p)} was told.`) } } })
  route('P-062 P-065 P-066 P-070 P-070b P-070c P-071', { '@phone': () => ({ say: `Calling ${person().name}` }), '.cd:has(.ph.sq)': () => openListing(listing('amb')), '~Ambattur Warehouse': 0 })
  route('P-071', { '~Message ': 'P-103', '~Offer a new time': 'P-063' })
  route('P-070 P-070b P-070c', { '~Message ': 'P-103', 'Add a private note': (_, b) => noteBox(b), 'Change the note': (_, b) => noteBox(b) })
  const noteBox = b => {
    const v = visit(), w = make(`<div class="fl2"><label class="tx z14 fb W5 ml">Private note</label><textarea class="fl-in fl-ta tx z15 fb W4" rows="3" aria-label="Private note">${esc(v.memo || '')}</textarea><div class="btn pri fw bgK cW tx z16 fb W6 ml" role="button" tabindex="0">Save note</div></div>`)
    b.replaceWith(w); w.querySelector('textarea').focus()
    w.querySelector('.btn').onclick = e => { e.stopPropagation(); v.memo = norm(w.querySelector('textarea').value); save(); x.again(); say(v.memo ? 'Note saved. Only you can see it.' : 'Note removed.') }
    return 'done'
  }
  show('P-063', el => {
    const v = visit(), p = person(v.who), key = 'P-063' + v.id, late = v.date < TODAY
    if (st.pick?.key !== key) st.pick = { key, date: late ? '2026-12-24' : plus(v.date, 2), time: '11:30 AM', note: late ? 'We missed each other. Does this time suit you?' : 'I’m at another site on Tuesday morning.' }
    const g = st.pick, tiles = all(el, '.sq.col.ctr'), chips = all(el, '.ch').filter(c => /^\d+:\d\d/.test(textOf(c))), btn = el.querySelector('.cta .btn.pri'), head = by(el, /^Times on/)
    dayTile(tiles[0], v.date); put(tiles[0].nextElementSibling.children[0], late || v.status !== 'requested' ? 'Now' : `${f1(p)} asked`); put(tiles[0].nextElementSibling.children[1], v.time)
    swap(el, 'Note for Priya (optional)', `Note for ${f1(p)} (optional)`)
    const name = () => { dayTile(tiles[1], g.date); put(tiles[1].nextElementSibling.children[1], g.time); put(head, `Times on ${when(g.date).short}`); put(btn, `Suggest ${when(g.date).short}, ${g.time}`) }
    calendar(el, { value: g.date, min: plus(TODAY, 1), pick: t => { g.date = t; name() } }); chosen(chips, c => textOf(c) === g.time)
    const ta = el.querySelector('.ta'); ta.textContent = g.note; ta.addEventListener('input', () => { g.note = ta.textContent })
    read['P-063'] = () => { g.time = pickedText(chips) || g.time; name() }
    name()
  })
  route('P-063', { '.btn.pri': () => {
    const v = visit(), g = st.pick, p = person(v.who)
    if (coming(v)) Object.assign(v, { date: g.date, time: g.time, status: 'offered' })
    else { d.visits.push({ id: Math.max(...d.visits.map(e => e.id)) + 1, who: v.who, date: g.date, time: g.time, status: 'offered', note: '' }); now.visit = d.visits.at(-1).id }
    p.state = 'progress'
    const c = chatWith(p.id); c.list = c.list.filter(m => m[0] !== 'visit'); c.list.push(...today(c), ['visit'], ...(norm(g.note) ? [['me', norm(g.note), NOW]] : [])); c.time = NOW
    st.pick = null; save()
    return { tab: 'P-068', ...said(`New time sent to ${f1(p)}.`) }
  } })

  show('P-068 P-069', (el, page) => {
    const up = page === 'P-068', cards = all(el, '.ct>.cd'), tpl = cards[0].cloneNode(true), ct = cards[0].parentElement, ask = up ? null : cards[1].cloneNode(true), chips = all(el, '.ct>.row .ch')
    const ups = d.visits.filter(coming).sort(order), old = d.visits.filter(v => !coming(v)).sort((a, b) => order(b, a))
    put(chips[0], `Upcoming ${ups.length}`); put(chips[1], `Past ${old.length}`)
    cards.forEach(c => c.remove())
    const LOOK = { requested: ['Requested', 'wait', 'Confirm visit', 1], confirmed: ['Confirmed', 'good', 'Chat'], offered: ['New time sent', 'wait', 'Chat'], missed: ['Didn’t come', 'quiet', 'Message'], declined: ['Declined', 'quiet'], cancelled: ['Cancelled', 'quiet'], done: ['Completed', 'good', 'Message'] }
    const list = (up ? ups : old).map(v => {
      const p = person(v.who), open = v.status === 'done' && !v.result, c = (open ? ask : tpl).cloneNode(true), t = c.querySelector('.sq.col.ctr'), s = c.querySelector('.f1.col').children, [m, tone, btn, main] = LOOK[v.status]
      c.dataset.visit = v.id
      dayTile(t, v.date); t.classList.remove('bgY', 'bgS', 'bgL'); t.classList.add(tone === 'wait' ? 'bgY' : up ? 'bgS' : 'bgL'); put(s[0], p.name); put(s[1], `${v.time}, ${listing('amb')?.area || 'Ambattur'}`)
      if (open) return c
      c.querySelector('.badge').replaceWith(mark(v.result || m, tone)); [...c.children].slice(1).forEach(e => e.remove())
      if (btn) c.append(make(`<div class="row g8" style="margin-top:14px"><div class="btn ${main ? 'pri bgK cW' : 'sec bgW'} sm f1 tx z15 fb W6 ml">${btn}</div></div>`))
      return c
    })
    ct.append(...(list.length ? list : [make(`<div class="fl-none"><div class="tx z20 fh W6">${up ? 'No upcoming visits' : 'No past visits'}</div><div class="c2 tx z15 fb W4">${up ? 'Visits you confirm show up here.' : 'Visits show up here after their day.'}</div></div>`)]))
  })
  const inVisit = then => (_, b) => { const c = b.closest('[data-visit]'), v = d.visits.find(v => v.id === +c?.dataset.visit); if (!v) return null; now.visit = v.id; now.person = v.who; return then(v) }
  const result = text => inVisit(v => { const p = person(v.who); if (text === 'Didn’t come') { v.status = 'missed'; p.state = 'closed'; p.why = `Closed because ${f1(p)} didn’t come to the visit on ${when(v.date).short}.` } else { v.result = text; if (text === 'Not interested') { p.state = 'closed'; p.why = `Closed because ${f1(p)} isn’t interested.` } } save(); return pageOfVisit(v) })
  route('P-068 P-069', { ...none, '.cd': inVisit(v => (v.status === 'done' && !v.result ? 'P-059' : pageOfVisit(v))), Chat: inVisit(() => 'P-103'), Message: inVisit(() => 'P-103'), 'Confirm visit': inVisit(v => ({ ...confirmed(v), replace: 0 })), ...Object.fromEntries(['Came, interested', 'Came, not sure', 'Not interested', 'Didn’t come'].map(t => [t, result(t)])) })

  // ---------- notifications and chats
  show('P-020', el => { if (d.seen) { all(el, '.scroll i.bgH').forEach(i => i.remove()); el.querySelector('.ab .lk')?.remove() } })
  const of = id => () => { const v = visitOf(id); return v ? openVisit(v) : null }
  route('P-020', { 'Mark all read': () => { d.seen = true; save(); x.again(); return 'done' }, '~Priya Sharma asked': of('priya'), '~from Karthik': () => { now.person = 'karthik'; return 'P-059' }, '~still available?': () => { const l = listing('amb'); return l.status === 'live' && due() ? openAnd(l, 'P-051') : openListing(l) }, '~Padi Cold Room': () => { const l = d.listings.find(l => l.id === 'pad'); return l ? openListing(l) : { tab: 'P-022' } }, '~You confirmed': of('divya'), '~is live': () => openListing(listing('amb')) })
  const openAnd = (l, p) => { now.listing = l.id; return p }
  const chatWith = id => { let c = d.chats.find(c => c.who === id); if (!c) d.chats.unshift((c = { who: id, time: NOW, list: [] })); return c }
  const planned = id => { const v = visitOf(id); return v && coming(v) ? v : null }
  show('P-102', el => chatList(el, d.chats, (r, c) => {
    const p = person(c.who), m = c.list.at(-1), v = planned(c.who)
    picture(r.querySelector('.av'), p); r.querySelector('.ph').style.backgroundImage = bg(listing('amb') || { photos: [] }); r.dataset.person = c.who
    return { name: p.name, last: !m ? 'No messages yet' : m[0] === 'visit' ? (v ? `${{ requested: 'Asked to visit on', confirmed: 'Visit confirmed for', offered: 'You suggested' }[v.status]} ${at(v)}` : 'Visit cancelled') : m[0] === 'me' ? `You: ${m[1]}` : `“${m[1]}”` }
  }))
  route('P-102', { ...none, '.row': inPerson(() => 'P-103') })
  const talk = el => { const p = person(), c = chatWith(p.id), v = planned(p.id); c.isNew = false; save(); chatPage(el, c, v && { title: { requested: 'Visit requested', confirmed: 'Visit confirmed', offered: 'New time sent' }[v.status], date: v.date, time: v.time, button: v.status === 'requested' ? 'Answer' : 'See visit' }, 'Share details or invite a visit.') }
  const tell = text => { const p = person(), c = chatWith(p.id); c.list.push(...today(c), ['me', text, NOW]); c.time = NOW; d.chats = [c, ...d.chats.filter(e => e !== c)]; p.replied = true; if (p.state === 'answer' && !planned(p.id)) p.state = 'progress'; save(); talk(x.root()); return 'done' }
  show('P-103', el => {
    const p = person(), l = listing('amb'), v = planned(p.id), top = el.querySelector('.scroll').previousElementSibling
    swap(el, 'Priya Sharma', p.name); put(by(el, 'Sharma Distributors'), p.biz); all(el, '.av').forEach(a => picture(a, p))
    if (l) { swap(el, PLACED, l.name); swap(el, /2,000\ssq\.\sft\.,\s₹20,000/, `${sqft(l.size)}, ${rupees(l.rent)}`) }
    talk(el)
    const chips = all(el, '.ch'); if (v?.status === 'requested') put(chips[0], `Confirm ${when(v.date).wd} ${v.time}`); else chips[0].remove(); if (!v) put(chips[1], 'Offer a visit')
    x.sendTyped = chatField(el, tell)
  })
  route('P-103', { '@send': () => { x.sendTyped(); return 'done' }, Answer: () => openVisit(planned(person().id)), 'See visit': () => openVisit(planned(person().id)), '~Confirm ': () => { const v = planned(person().id); now.visit = v.id; return confirmed(v) }, 'Suggest new time': () => { now.visit = planned(person().id)?.id; return 'P-063' }, 'Offer a visit': () => { const p = person(); if (!visitOf(p.id)) { d.visits.push({ id: Math.max(0, ...d.visits.map(e => e.id)) + 1, who: p.id, date: '2026-12-22', time: '10:00 AM', status: 'offered', note: '' }) } now.visit = visitOf(p.id).id; return 'P-063' }, 'Send photos': () => tell('I’m sending you photos of the space.'), '@phone': () => ({ say: `Calling ${person().name}` }) })

  // ---------- boosts, papers and payment
  const PRICE = { 3: 149, 7: 299, 15: 549, 30: 899 }, rs = n => '₹' + n.toFixed(2), PAY = ['UPI, arjun@upi', 'Card', 'Net banking']
  const order1 = () => (st.order ||= { kind: 'boost', days: 7, pay: 0, listing: (live()[0] || listing())?.id })
  const cost = o => (o.kind === 'boost' ? PRICE[o.days] : 499), title = o => (o.kind === 'boost' ? `Boost, ${o.days} days` : 'Papers check')
  const spaceCard = (c, l) => { swap(c, PLACED, l.name); swap(c, /2,000\ssq\.\sft\.,\sAmbattur/, `${sqft(l.size)}, ${l.area}`); swap(c, '₹20,000', rupees(l.rent)); const ph = c.querySelector('.ph.sq,.pic'); if (ph) ph.style.backgroundImage = bg(l) }
  const buy = kind => () => { const l = kind === 'boost' ? (listing(now.listing)?.status === 'live' ? listing(now.listing) : live()[0]) : listing(now.listing)?.status === 'draft' ? live()[0] : listing(now.listing); if (!l) return oops('You need a live listing first.'); st.order = { kind, days: 7, pay: 0, listing: l.id }; return kind === 'boost' ? 'P-090' : 'P-098' }
  route('P-089', { 'Boost a space': buy('boost'), 'Get verified': buy('papers') }); route('P-088 P-096', { 'Boost this space': buy('boost'), 'Boost again': buy('boost') }); route('P-095', { 'Add more days': buy('boost') })
  route('P-077', { '~Get the “Verified” label': buy('papers') })
  show('P-090', el => {
    const o = order1(), l = listing(o.listing), tiles = all(el, '.sq.col.ctr'), foot = el.querySelector('.cta .f1.col').children
    all(el, '.hc-s').forEach(h => h.remove())
    all(el, '.cd').slice(1).forEach(c => spaceCard(c, l))
    const f = el.querySelector('.card .fx'); if (f && l.id !== 'amb') put(f, `${sqft(l.size)} • ${l.area} • ${l.from ? 'Free from ' + when(l.from).date : 'Free now'}`)
    const draw = () => { put(foot[0], rupees(cost(o))); put(foot[1], `${o.days} days, tax included`) }
    chosen(tiles, t => parseInt(textOf(t)) === o.days); tiles.forEach(t => { const on = parseInt(textOf(t)) === o.days; t.setAttribute('aria-pressed', on) }); draw()
    read['P-090'] = () => { o.days = parseInt(textOf(tiles.find(t => /\b(bgY|bgA)\b/.test(t.className)))); draw() }
  })
  const change = () => { const o = order1(), list = o.kind === 'boost' ? live() : d.listings.filter(l => !/draft|rejected/.test(l.status)); if (list.length < 2) return oops(o.kind === 'boost' ? 'Only live listings can be boosted. You have one.' : 'You have no other listing.'); o.listing = list[(list.findIndex(l => l.id === o.listing) + 1) % list.length].id; x.again(); return 'done' }
  route('P-090 P-098', { Change: change })
  show('P-098', el => spaceCard(el, listing(order1().listing)))
  show('P-091', el => {
    const o = order1(), l = listing(o.listing), n = cost(o), net = n / 1.18, radios = all(el, '.radio')
    swap(el, PLACED, l.name); el.querySelector('.ph.sq').style.backgroundImage = bg(l)
    put(by(el, 'Boost, 7 days'), title(o)); row(el, 'Boost', rs(net)); if (o.kind !== 'boost') { put(first(el, 'Boost'), 'Papers check'); row(el, 'Ends', 'When we have checked the papers') } else row(el, 'Ends', `After ${o.days} days, on its own`)
    row(el, 'GST, 18%', rs(n - net)); row(el, 'Total', rupees(n)); put(by(el, /^Pay ₹/), `Pay ${rupees(n)}`)
    radio(radios, r => radios.indexOf(r) === o.pay); read['P-091'] = () => { o.pay = radios.findIndex(r => r.classList.contains('on')) }
  })
  show('P-092', el => { put(by(el, /^Processing/), `Processing ${rupees(cost(order1()))}`); put(by(el, /^Approve the/), 'Approve the payment in your bank or UPI app. Keep this screen open.') })
  const paid = () => {
    const o = order1(), l = listing(o.listing)
    if (o.done) return
    o.done = true
    if (o.kind === 'boost') { if (boosted(l)) l.boost.days += o.days; else l.boost = { from: TODAY, days: o.days } } else l.papers = 'sent'
    d.bought.unshift({ what: title(o), name: l.name, price: cost(o), date: '21 Dec 2026' }); save()
  }
  show('P-093', el => {
    paid()
    const o = order1(), l = listing(o.listing), n = cost(o)
    put(by(el, /is boosted until/), o.kind === 'boost' ? `${l.name} is boosted until ${when(boostEnd(l)).short}.` : `We’re checking the papers of ${l.name} now.`)
    row(el, 'Boost, 7 days', rs(n / 1.18)); put(first(el, 'Boost, 7 days'), title(o)); row(el, 'GST, 18%', rs(n - n / 1.18)); row(el, 'Total paid', rupees(n)); row(el, 'Paid by', PAY[o.pay]); row(el, 'Date', 'Mon 21 Dec 2026')
    if (o.kind !== 'boost') put(by(el, 'See my boost'), 'See the check')
  })
  route('P-093', { 'See my boost': () => { now.listing = order1().listing; return { go: 'P-095', replace: 1 } }, 'See the check': () => { now.listing = order1().listing; return { go: 'P-099', replace: 1 } } })
  route('P-091', { '~Pay ₹': () => { order1().done = false; return { go: 'P-092', replace: 1 } } })
  show('P-095', el => {
    const l = listing(), b = l.boost || { from: TODAY, days: 7 }, day = Math.round((Date.parse(TODAY) - Date.parse(b.from)) / 864e5) + 1, end = plus(b.from, b.days), n = Math.max(0, Math.round((Date.parse(end) - Date.parse(TODAY)) / 864e5)), nw = b.from === TODAY
    put(by(el, /days left$/), `${count(n, 'day')} left`); put(by(el, /ends Fri/), `${l.name}, ends ${when(end).short}`); put(by(el, /^Day \d+ of/), `Day ${day} of ${b.days}`); el.querySelector('.pg18 i').style.width = (day / b.days) * 100 + '%'; put(by(el, /^Boost started/), `Boost started ${nw ? 'today' : when(b.from).short}`)
    if (nw) { const s = all(el, '.num'); put(s[0], '0'); put(s[1], '0'); const c = all(el, '.cd').find(c => /^Views each day/.test(textOf(c))); c?.querySelector('svg')?.replaceWith(make('<div class="c2 tx z14 fb W4" style="padding:8px 0">The first numbers show up tomorrow.</div>')); c && by(c, '14 to 20 Dec')?.remove() }
  })
  show('P-097', el => {
    const cards = all(el, '.ct>.cd'), box = cards[0].parentElement, last = by(el, 'Download all receipts')?.closest('.btn'), month = by(el, 'December 2026')
    cards.forEach(c => c.remove())
    if (!d.bought.length) { month?.remove(); last?.remove(); box.append(make('<div class="fl-none"><div class="tx z20 fh W6">No purchases yet</div><div class="c2 tx z15 fb W4">Boosts and papers checks show up here.</div></div>')); return }
    d.bought.forEach(b => { const c = (/^Papers/.test(b.what) ? cards[0] : b.back ? cards[2] : cards[1]).cloneNode(true), s = all(c, '.f1.col span'); put(s[0], b.what); put(s[1], b.name); put(c.querySelector('.num'), rupees(b.price)); put(all(c, '.row.sp.c2 span')[0], b.date); last.before(c) })
  })
  // papers
  const shown = l => { const p = l?.papers; return p === 'sent' || d.id === 'sent' ? ['In review', 'wait'] : ['Not added', 'plain'] }
  show('P-077', el => { const c = all(el, '.cd').find(c => /^Papers/.test(textOf(c))); c.querySelector('.badge').replaceWith(mark(...(d.id ? ['In review', 'wait'] : ['Not added', 'plain']))); if (d.id) put(by(c, 'Upload ID document'), `Change ${d.idType}`) })
  route('P-077', { '~Change ': 'P-078' })
  show('P-078', el => {
    const t = all(el, '.sgp span'), file = by(el, 'PAN_front.jpg')
    const draw = () => put(file, `${d.idType}_front.jpg`)
    chosen(t, e => textOf(e) === d.idType); draw(); read['P-078'] = () => { d.idType = pickedText(t) || d.idType; st.backSide = 0; save(); x.again() }
    const b = by(el, 'Add the back side'); if (b && d.idType === 'Passport') put(b, 'Add the address page'); if (b && st.backSide) { put(b, `${d.idType}_${d.idType === 'Passport' ? 'address' : 'back'}.jpg`); put(b.nextElementSibling, '290 KB, uploaded') }
  })
  route('P-078', { '~Add the ': () => { st.backSide = 1; x.again(); return { say: 'Sample picture added.' } }, 'Submit for checking': () => { d.id = 'sent'; save(); return { go: 'P-099', replace: 1 } } })
  route('P-099', { 'Back to listing': () => { const l = listing(); return { go: openListing(l), replace: 1 } } })
  route('P-100', { 'Upload new letter': 'P-078' })

  // ---------- performance
  const SETS = { 7: [[14, 18, 22, 24, 20, 22, 28], ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], [148, 19, 4, 3], '12 more than last week'], 30: [[126, 145, 160, 181], ['30 Nov', '7 Dec', '14 Dec', '21 Dec'], [612, 74, 15, 9], '48 more than the 30 days before'], 90: [[495, 583, 612], ['Oct', 'Nov', 'Dec'], [1690, 205, 41, 24], '210 more than the 90 days before'] }
  const curve = ([v, names]) => {
    const w = 305 / (v.length - 1), top = Math.max(...v), p = v.map((n, i) => [12 + i * w, 80 - (n / top) * 46]), path = p.map(([a, b], i) => (i ? `C${p[i - 1][0] + w / 2} ${p[i - 1][1]} ${a - w / 2} ${b} ${a} ${b}` : `M${a},${b}`)).join(''), [ex, ey] = p.at(-1)
    return `<svg viewBox="0 0 329 110" width="100%" style="overflow:visible" role="img" aria-label="${names.map((n, i) => `${n} ${v[i]}`).join(', ')}"><path d="M0 24H329M0 55H329" stroke="var(--ink)" stroke-opacity=".07"/><path d="${path}V86H12Z" fill="var(--acs)"/><path d="${path}" fill="none" stroke="var(--ink)" stroke-width="2.600" stroke-linecap="round"/><circle cx="${ex}" cy="${ey}" r="6" fill="var(--sw)" stroke="var(--ink)" stroke-width="3"/><rect x="${ex - 34}" y="${ey - 33}" width="42" height="22" rx="11" fill="var(--ink)"/><text x="${ex - 13}" y="${ey - 17.500}" text-anchor="middle" font-family="var(--fh)" font-weight="600" font-size="13" fill="var(--sw)">${v.at(-1)}</text>${names.map((n, i) => `<text x="${p[i][0]}" y="105" text-anchor="${i === 0 && n.length > 2 ? 'start' : i === names.length - 1 && n.length > 2 ? 'end' : 'middle'}" font-family="var(--fb)" font-size="13" font-weight="${i === names.length - 1 ? 600 : 400}" fill="var(--${i === names.length - 1 ? 'ink' : 't2'})">${n}</text>`).join('')}</svg>`
  }
  show('P-101', el => {
    const l = listing(), t = all(el, '.sgp span'), c = by(el, /^Views of/).closest('.sq'), k = l.views[0] ? 1 : 0
    swap(el, PLACED, l.name); put(by(el, /^You have \d+ of 12/), `You have ${l.photos.length} of 12.${l.id === 'amb' && !l.photos.some(p => p[0] === 'power') ? ' Power backup isn’t shown yet.' : ''}`)
    const draw = () => {
      const s = SETS[st.days || 7], n = s[2].map(v => v * k)
      put(c.querySelector('.num'), n[0].toLocaleString('en-IN')); put(all(c, '.row.g4').at(-1), k ? s[3] : 'No views yet')
      all(c, 'svg').filter(e => e.getAttribute('width') === '100%').forEach(e => e.remove()); if (k) c.append(make(curve(s)))
      ;['Views', 'Saved', 'Enquiries', 'Visits'].forEach((w, i) => { const r = all(el, '.row.g10').find(e => textOf(e.querySelector('span')) === w); put(r.querySelector('.num'), String(n[i])); r.querySelector('.f1 i').style.width = n[0] ? Math.max(2, (n[i] / n[0]) * 100) + '%' : '0' })
    }
    chosen(t, e => parseInt(textOf(e)) === (st.days || 7)); draw(); read['P-101'] = () => { st.days = parseInt(pickedText(t)) || 7; draw() }
  })
  route('P-101', { '~Add more photos': 'P-037' })

  // ---------- account
  show('P-073', el => {
    const a = d.account, l = all(el, '.li').find(l => /^Language/.test(textOf(l)))
    put(by(el, 'Arjun K.'), a.name); put(by(el, '+91 98400 12480'), a.phone); const m = all(el, 'span').find(s => /^arjun@/.test(textOf(s))); if (m) m.innerHTML = esc(a.email).replace('@', '@<wbr>'); put(l.querySelector('.v'), d.language)
  })
  const form = (id, list, tests) => {
    show(id, el => list.forEach(([n, k]) => fill(field(el, n), d.account[k])))
    route(id, { 'Save changes': () => { const el = x.root(), g = Object.fromEntries(list.map(([n, k]) => [k, value(field(el, n))])); if (!check(tests(g).map(([n, bad, t]) => [field(el, n), bad, t]))) return 'done'; Object.assign(d.account, g); save(); return back('Changes saved.') } })
  }
  form('P-075', [['Full name', 'name'], ['Mobile number', 'phone'], ['Email', 'email']], g => [['Full name', g.name.length < 2, 'Enter your name'], ['Mobile number', !isPhone(g.phone), 'Enter a 10-digit mobile number'], ['Email', !isEmail(g.email), 'Enter a full email, like name@company.com']])
  form('P-076', [['Business name', 'business'], ['Areas you cover', 'areas'], [/^GST/, 'gst'], ['Office address', 'office']], g => [['Business name', !g.business, 'Enter your business name'], ['Areas you cover', !g.areas, 'Enter at least one area'], [/^GST/, g.gst && !/^\d{2}[A-Z]{5}\d{4}[A-Z][A-Z\d]Z[A-Z\d]$/i.test(g.gst), 'A GST number has 15 letters and digits']])
  route('P-074', { 'Log out': () => { d.in = false; save(); return { reset: 'P-002' } } })

  const page = (p, about) => {
    if (/^P-04[5-79]A?$|^P-054$/.test(p)) { const l = listing(about?.listing); return !l ? 'P-027' : l.status !== 'draft' ? pageOf(l) : p }
    if (/^P-0(62|65|7[01]|70[bc])$/.test(p)) { const v = d.visits.find(v => v.id === about?.visit), to = v && pageOfVisit(v); return to && to !== 'P-069' ? to : p }
    if (/^P-03[478]$/.test(p)) { const l = d.listings.find(l => l.id === about?.listing); return !l ? p : l.photos.length ? 'P-037' : 'P-034' }
    if (p === 'P-019' && !d.listings.length) return 'P-017'
    if (p === 'P-020' && d.fresh) return 'P-021'
    if (/^P-02[246]$/.test(p) && !d.listings.length) return 'P-027'
    if (/^P-05[678]$/.test(p) && !d.people.length) return 'P-061'
    if (/^P-06[89]$/.test(p) && !d.visits.length) return 'P-072'
    return p
  }
  /** What a page is about when a link opens it on its own. */
  const open = p => {
    now.listing = { 'P-045': 'off', 'P-047': 'pad', 'P-048': 'pad', 'P-049': 'yar', 'P-054': 'ava', 'P-025': 'dra' }[p] || 'amb'
    const v = { 'P-070': 4, 'P-070b': 4, 'P-070c': 4, 'P-069': 4, 'P-071': 3, 'P-065': 1, 'P-066': 1, 'P-067': 1 }[p] || 2
    now.visit = v; now.person = p === 'P-059K' ? 'karthik' : d.visits.find(e => e.id === v)?.who
  }
  /** The photos of the listing on a page. */
  const photos = p => { if (!/^P-04[25-79]A?$|^P-054$/.test(p)) return null; const l = listing(); return l && { key: l.id, name: l.name, list: l.photos } }
  const mine = () => ({ saved: [] })
  return { routes: R, fills: F, read, page, open, mine, photos, preset: {}, own: new Set(['P-003', 'P-004', 'P-011', 'P-012', 'P-014', 'P-028', 'P-029', 'P-030', 'P-031', 'P-032', 'P-040', 'P-050', 'P-063', 'P-075', 'P-076']) }
}
