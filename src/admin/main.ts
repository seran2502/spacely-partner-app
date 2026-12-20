// Spacely Admin (v27). A demo console for the review team.
// All data is simulated and kept in this browser's localStorage. The account
// "Arjun K." is linked to the Spacely Partner demo on the same site: approving
// his documents or listings here updates what the Partner app shows.
import './admin.css'

type Any = Record<string, any>
const IMG = import.meta.glob('../assets/images/*.webp', { eager: true, import: 'default' }) as Record<string, string>
const img = (k: string) => IMG[`../assets/images/${k}.webp`] || ''
const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)
const money = (n: number) => '₹' + n.toLocaleString('en-IN')
const sqft = (n: number) => n.toLocaleString('en-IN') + ' sq. ft.'

// ---------- the Partner app's saved demo state (same site, same browser)
const PKEY = 'spacely-demo:p:v1'
const AKEY = 'spacely-demo:admin:v2'
const PL0 = () => [
  { id: 'amb', n: 'Ambattur Warehouse', img: 'amb', v: 2000, tot: 6000, r: 20000, st: 'live', av: 'full', views: 148, enq: 6, conf: 2, promo: { t: 'Boost', to: '23 Dec' } },
  { id: 'padi', n: 'Padi Storage Unit', img: 'units', v: 1200, tot: 1200, r: 14000, st: 'changes', fix: 2 },
  { id: 'avadi', n: 'Avadi Industrial Shed', img: 'shed', v: 4000, tot: 4000, r: 45000, st: 'paused', since: '12 Dec' },
  { id: 'poon', n: 'Poonamallee Parking', img: 'parking', v: 1500, tot: 1500, r: 12000, st: 'draft', steps: 4 },
  { id: 'kol', n: 'Kolathur Storage', img: 'storage', v: 800, tot: 800, r: 9000, st: 'unavailable', av: 'rented' },
  { id: 'tam', n: 'Tambaram Shop Front', img: 'shop', v: 450, tot: 450, r: 22000, st: 'rejected', why: 'The photos show a home, not a shop front. Add photos of the shop from the street and inside.' },
  { id: 'gud', n: 'Guduvanchery Yard', img: 'yard', v: 3000, tot: 3000, r: 15000, st: 'expired', conf: 34 },
  { id: 'per', n: 'Perambur Godown', img: 'floor', v: 2500, tot: 2500, r: 18000, st: 'archived', since: '1 Nov' }]
const readP = (): Any => { try { return JSON.parse(localStorage.getItem(PKEY) || 'null') || {} } catch { return {} } }
const pState = () => { const d = readP(); const st = d.st || {}; if (!st.lst) st.lst = PL0(); if (!st.docs) st.docs = {}; return { d, st } }
const writeP = (fn: (st: Any) => void, note: string) => {
  const { d, st } = pState(); fn(st)
  try { localStorage.setItem(PKEY, JSON.stringify({ u: d.u || 'full', st, by: 'admin', note })) } catch { /* private mode */ }
}
const DOCN: Any = { auth: 'Owner’s permission letter', id: 'Photo ID', rera: 'Agent registration', own: 'Proof of ownership', mgmt: 'Management agreement', gst: 'Company GST certificate' }
const ROLEDOCS: Any = { 'Broker or agent': ['auth', 'id', 'rera'], 'Property owner': ['own', 'id'], 'Property manager': ['mgmt', 'gst', 'id'] }

// ---------- admin-only seed data
const seed = (): Any => ({
  users: [
    { id: 'u1', n: 'Arjun K.', kind: 'Partner', role: 'Broker', biz: 'Arjun Properties', joined: '2 Dec 2026', st: 'active', linked: true },
    { id: 'u2', n: 'Meena R.', kind: 'Partner', role: 'Owner', biz: 'Meena Warehousing', joined: '28 Nov 2026', st: 'active' },
    { id: 'u3', n: 'Ravi S.', kind: 'Partner', role: 'Property manager', biz: 'Southline Facilities', joined: '19 Nov 2026', st: 'active' },
    { id: 'u4', n: 'Latha V.', kind: 'Partner', role: 'Broker', biz: 'Latha Realty', joined: '9 Dec 2026', st: 'active' },
    { id: 'u5', n: 'Karthik N.', kind: 'Seeker', biz: 'Kart Foods (D2C)', joined: '14 Dec 2026', st: 'active' },
    { id: 'u6', n: 'Priya M.', kind: 'Seeker', biz: 'Priya Apparels', joined: '11 Dec 2026', st: 'active' },
    { id: 'u7', n: 'Divya M.', kind: 'Seeker', biz: 'Sharma Distributors', joined: '15 Dec 2026', st: 'active' },
    { id: 'u8', n: 'Unknown seller', kind: 'Partner', role: 'Broker', biz: '—', joined: '18 Dec 2026', st: 'suspended', why: 'Asked seekers for an advance before a visit.' }],
  partners: [
    { id: 'u2', n: 'Meena R.', role: 'Property owner', biz: 'Meena Warehousing', gst: 'review', docs: { own: 'review', id: 'review' }, site: 'booked', st: 'review', sent: '19 Dec' },
    { id: 'u3', n: 'Ravi S.', role: 'Property manager', biz: 'Southline Facilities', gst: 'ok', docs: { mgmt: 'review', gst: 'ok', id: 'ok' }, site: 'done', st: 'review', sent: '18 Dec' },
    { id: 'u4', n: 'Latha V.', role: 'Broker or agent', biz: 'Latha Realty', gst: 'no', docs: { auth: 'changes', id: 'ok' }, site: 'none', st: 'changes', sent: '16 Dec', note: 'The permission letter is not signed by the owner.' }],
  listings: [
    { id: 'x1', by: 'Meena R.', n: 'Red Hills Godown', img: 'warehouse', v: 3500, tot: 3500, r: 28000, st: 'review', sent: '19 Dec', fa: ['Loading dock', 'CCTV', 'Truck access'] },
    { id: 'x2', by: 'Ravi S.', n: 'Guindy Office Floor', img: 'office', v: 1800, tot: 1800, r: 54000, st: 'review', sent: '18 Dec', fa: ['Power backup', 'Lift', 'Parking'] },
    { id: 'x3', by: 'Latha V.', n: 'Sholinganallur Dock Bay', img: 'dock', v: 900, tot: 2400, r: 16000, st: 'review', sent: '20 Dec', fa: ['Loading dock', '24×7 access'] }],
  reports: [
    { id: 'r1', l: 'Kolathur Storage', by: 'Seeker (Karthik N.)', why: 'Space is no longer available', note: 'Owner said it was rented last month but it still shows.', d: '19 Dec', st: 'open' },
    { id: 'r2', l: 'Red Hills Godown', by: 'Seeker (anonymous)', why: 'Photos look different', note: 'The photos look like a different building.', d: '18 Dec', st: 'open' },
    { id: 'r3', l: 'Porur Mini Store', by: 'Seeker (Priya M.)', why: 'Asked for money before visit', note: 'Broker asked for ₹5,000 to hold the space before I could see it.', d: '17 Dec', st: 'removed' }],
  tickets: [
    { id: 't1', from: 'Divya M. (seeker)', sub: 'Visit was cancelled without a reason', pri: 'High', d: '20 Dec', st: 'open', msgs: ['The partner cancelled my visit 1 hour before. Can I see why?'] },
    { id: 't2', from: 'Meena R. (partner)', sub: 'How long does document review take?', pri: 'Normal', d: '19 Dec', st: 'waiting', msgs: ['I uploaded my patta yesterday.', 'We review documents within 2 business days. We’ll notify you.'] },
    { id: 't3', from: 'Karthik N. (seeker)', sub: 'Wrong area shown on listing', pri: 'Normal', d: '15 Dec', st: 'resolved', msgs: ['The listing says 2,000 sq. ft. but only 1,200 is free.', 'Thanks. We asked the partner to update availability.'] }],
  promos: [
    { id: 'p1', l: 'Ambattur Warehouse', by: 'Arjun K.', type: 'Boost · 7 days', from: '16 Dec', to: '23 Dec', paid: 499, views: 312, enq: 3, st: 'active' },
    { id: 'p2', l: 'Guindy Office Floor', by: 'Ravi S.', type: 'Featured · 30 days', from: 'Starts when approved', to: '—', paid: 1499, views: 0, enq: 0, st: 'scheduled' },
    { id: 'p3', l: 'Perambur Godown', by: 'Arjun K.', type: 'Boost · 7 days', from: '1 Nov', to: '8 Nov', paid: 499, views: 204, enq: 0, st: 'ended' }],
  subs: [
    { id: 's1', who: 'Arjun K.', plan: 'Broker Pro', price: 1499, renew: '2 Jan 2027', st: 'active' },
    { id: 's2', who: 'Latha V.', plan: 'Free', price: 0, renew: '—', st: 'active' },
    { id: 's3', who: 'Ravi S.', plan: 'Multi-listing pack (5)', price: 2999, renew: '18 Feb 2027', st: 'active' },
    { id: 's4', who: 'Meena R.', plan: 'Broker Pro', price: 1499, renew: '20 Dec 2026', st: 'past_due' }],
  log: [
    { t: '20 Dec, 9:12 AM', w: 'Review team', a: 'Removed “Porur Mini Store” from search after a report: asked for money before a visit.' },
    { t: '19 Dec, 4:40 PM', w: 'Review team', a: 'Asked Latha V. for a signed permission letter.' },
    { t: '18 Dec, 11:05 AM', w: 'Support', a: 'Replied to Meena R. about document review times.' }]
})
let A: Any = (() => { try { const d = JSON.parse(localStorage.getItem(AKEY) || 'null'); if (d && d.users) return d } catch { /* ignore */ } return seed() })()
const save = () => { try { localStorage.setItem(AKEY, JSON.stringify(A)) } catch { /* ignore */ } }
const now = () => { const d = new Date(); return d.getDate() + ' ' + d.toLocaleString('en-GB', { month: 'short' }) + ', ' + d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }
const log = (a: string, w = 'You (review team)') => { A.log.unshift({ t: now(), w, a }); save() }

// ---------- shell
const SEC: [string, string][] = [['overview', 'Overview'], ['partners', 'Partner checks'], ['listings', 'Listings'], ['reports', 'Reports'], ['support', 'Support'], ['users', 'Users'], ['promotions', 'Promotions'], ['plans', 'Plans and billing'], ['log', 'Activity log']]
let sec = (location.hash.slice(1) || 'overview'), sel: Any = {}, filt: Any = {}, err = ''
const root = document.getElementById('admin')!
let tm = 0
const toast = (m: string) => { document.querySelector('.toast')?.remove(); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = m; document.body.append(t); clearTimeout(tm); tm = window.setTimeout(() => t.remove(), 3800) }
const badge = (k: string, t: string) => `<span class="b ${k}">${esc(t)}</span>`

// linked partner (Arjun) as a review item
const arjun = () => {
  const { st } = pState(), role = st.role || 'Broker or agent', ks = ROLEDOCS[role] || ROLEDOCS['Broker or agent']
  const v = st.vstat || ''
  const docs: Any = {}; ks.forEach((k: string) => { docs[k] = st.docs[k] == 'ok' ? (v == 'approved' ? 'ok' : 'review') : (k == 'rera' ? 'optional' : 'missing') })
  return { id: 'u1', n: 'Arjun K.', role, biz: 'Arjun Properties', gst: st.biz || 'review', docs, site: 'none', st: v == 'approved' ? 'approved' : v == 'sent' ? 'review' : v == 'changes' ? 'changes' : 'waiting', sent: v == 'sent' ? 'Today' : '—', linked: true, note: st.vnote }
}
const partners = () => [arjun(), ...A.partners]
const PST: Any = { review: ['info', 'Needs review'], approved: ['ok', 'Verified'], changes: ['warn', 'Changes asked'], waiting: ['mut', 'Waiting for documents'], rejected: ['bad', 'Not approved'] }
const LST: Any = { draft: ['mut', 'Draft'], review: ['info', 'Under review'], changes: ['warn', 'Changes required'], rejected: ['bad', 'Rejected'], live: ['ok', 'Live'], paused: ['mut', 'Paused'], unavailable: ['mut', 'Unavailable'], expired: ['warn', 'Expired'], archived: ['mut', 'Archived'] }
const allListings = () => [...pState().st.lst.map((l: Any) => ({ ...l, by: 'Arjun K.', linked: true, fa: ['Loading dock', 'CCTV', 'Power backup'] })), ...A.listings]
const counts = () => ({
  partners: partners().filter(p => p.st == 'review').length,
  listings: allListings().filter(l => l.st == 'review').length,
  reports: A.reports.filter((r: Any) => r.st == 'open').length,
  support: A.tickets.filter((t: Any) => t.st == 'open').length
})

const render = () => {
  const c: Any = counts()
  root.innerHTML = `<div class="demo" role="note"><b>Demo admin panel.</b> Data is simulated in this browser, and nothing is sent to anyone. Arjun K.’s account is linked to the <a href="/" target="_blank" rel="noopener">Spacely Partner demo</a> in this browser.</div>
  <div class="shell"><nav class="side" aria-label="Admin sections"><div class="brand"><i>S</i><div><b>Spacely</b><span>Admin · review team</span></div></div>
  ${SEC.map(([k, t]) => `<button class="nav" data-sec="${k}" ${k == sec ? 'aria-current="page"' : ''}>${t}${c[k] != null ? `<span class="n ${c[k] ? '' : 'z'}">${c[k]}</span>` : ''}</button>`).join('')}
  </nav><main id="m" tabindex="-1">${(VIEW[sec] || VIEW.overview)()}</main></div>`
}
const go = (s: string) => { sec = s; err = ''; location.hash = s; render(); document.getElementById('m')?.focus() }

const head = (t: string, p: string, r = '') => `<div class="head"><div><h1>${t}</h1><p>${p}</p></div>${r}</div>`
const chips = (k: string, opts: string[]) => `<div class="tabs" role="group" aria-label="Filter">${opts.map(o => `<button class="chip" data-filt="${k}" data-v="${o}" aria-pressed="${(filt[k] || opts[0]) == o}">${o}</button>`).join('')}</div>`
const reasonBox = (id: string, label: string, ph: string) => `<label class="f">${label}<textarea id="${id}" placeholder="${esc(ph)}"></textarea></label>${err ? `<span class="err" role="alert">${esc(err)}</span>` : ''}`

const VIEW: Record<string, () => string> = {
  overview: () => {
    const c: Any = counts(), live = allListings().filter(l => l.st == 'live').length
    return head('Good morning', 'What needs a decision today. Contact, business, document and site checks are separate, and only checks we actually did are shown to seekers.') +
      `<div class="grid g4">${[['partners', c.partners, 'partners to verify'], ['listings', c.listings, 'listings to review'], ['reports', c.reports, 'open reports'], ['support', c.support, 'open support tickets']].map(([k, n, t]) => `<button class="card kpi" data-sec="${k}"><b>${n}</b><span>${t}</span></button>`).join('')}</div>
      <div class="grid g2" style="margin-top:14px"><section class="card"><h2>Marketplace</h2><dl class="facts" style="margin-top:10px"><dt>Live listings</dt><dd>${live}</dd><dt>Partners</dt><dd>${A.users.filter((u: Any) => u.kind == 'Partner').length}</dd><dt>Seekers</dt><dd>${A.users.filter((u: Any) => u.kind == 'Seeker').length}</dd><dt>Active promotions</dt><dd>${A.promos.filter((p: Any) => p.st == 'active').length}</dd><dt>Paid plans</dt><dd>${A.subs.filter((s: Any) => s.price > 0).length}</dd><dt>Commission on rent</dt><dd>None</dd></dl></section>
      <section class="card"><h2>Recent activity</h2><ul class="log">${A.log.slice(0, 4).map((l: Any) => `<li><span class="mut small">${esc(l.t)}</span><span>${esc(l.a)}</span></li>`).join('')}</ul><button class="btn sm" data-sec="log" style="margin-top:12px">See all activity</button></section></div>`
  },

  partners: () => {
    const f = filt.partners || 'Needs review', L = partners().filter(p => f == 'All' || PST[p.st][1] == f || (f == 'Needs review' && p.st == 'review'))
    const p = L.find(x => x.id == sel.partners) || L[0]
    return head('Partner checks', 'Each check stands on its own. A partner is only “Verified” for the checks listed as done.') + chips('partners', ['Needs review', 'Changes asked', 'Verified', 'All']) +
      `<div class="split"><div class="card tw">${L.length ? `<table><thead><tr><th>Partner</th><th>Role</th><th>Sent</th><th>Status</th></tr></thead><tbody>${L.map(x => `<tr class="row" tabindex="0" data-pick="partners" data-id="${x.id}" aria-selected="${x.id == p?.id}"><td><b>${esc(x.n)}</b><div class="mut small">${esc(x.biz)}${x.linked ? ' · linked to Partner demo' : ''}</div></td><td>${esc(x.role)}</td><td style="white-space:nowrap">${esc(x.sent)}</td><td>${badge(PST[x.st][0], PST[x.st][1])}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">Nothing here. Partners appear when they send documents.</div>`}</div>
      ${p ? partnerPanel(p) : ''}</div>`
  },

  listings: () => {
    const f = filt.listings || 'Under review', L = allListings().filter(l => f == 'All' || LST[l.st][1] == f)
    const l = L.find(x => x.id == sel.listings) || L[0]
    return head('Listings', 'Approve listings before they appear in Spacely search. Ask for changes when something can be fixed, reject only when it can’t.') + chips('listings', ['Under review', 'Live', 'Changes required', 'Rejected', 'All']) +
      `<div class="split"><div class="card tw">${L.length ? `<table><thead><tr><th>Listing</th><th>Partner</th><th>Rent</th><th>Status</th></tr></thead><tbody>${L.map(x => `<tr class="row" tabindex="0" data-pick="listings" data-id="${x.id}" aria-selected="${x.id == l?.id}"><td><b>${esc(x.n)}</b><div class="mut small">${sqft(x.v)} free of ${sqft(x.tot)}</div></td><td>${esc(x.by)}</td><td>${money(x.r)}</td><td>${badge(LST[x.st][0], LST[x.st][1])}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">No listings in “${esc(f)}”.</div>`}</div>
      ${l ? listingPanel(l) : ''}</div>`
  },

  reports: () => {
    const f = filt.reports || 'Open', L = A.reports.filter((r: Any) => f == 'All' || (f == 'Open' ? r.st == 'open' : r.st != 'open'))
    return head('Reported listings', 'Seekers report listings from the details page. Act on the listing, not the reporter.') + chips('reports', ['Open', 'Closed', 'All']) +
      `<div class="grid">${L.length ? L.map((r: Any) => `<article class="card" style="display:flex;flex-direction:column;gap:10px"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div><h3>${esc(r.l)}</h3><span class="mut small">${esc(r.why)} · ${esc(r.by)} · ${esc(r.d)}</span></div>${r.st == 'open' ? badge('warn', 'Open') : r.st == 'removed' ? badge('bad', 'Removed from search') : r.st == 'fix' ? badge('info', 'Partner asked to fix') : badge('mut', 'Dismissed')}</div><p>“${esc(r.note)}”</p>
      ${r.st == 'open' ? `<div class="acts"><button class="btn sm" data-act="rep-fix" data-id="${r.id}">Ask partner to fix</button><button class="btn sm bad" data-act="rep-remove" data-id="${r.id}">Remove from search</button><button class="btn sm" data-act="rep-dismiss" data-id="${r.id}">Dismiss</button></div>` : ''}</article>`).join('') : `<div class="card empty">No ${f.toLowerCase()} reports.</div>`}</div>`
  },

  support: () => {
    const f = filt.support || 'Open', L = A.tickets.filter((t: Any) => f == 'All' || (f == 'Open' ? t.st != 'resolved' : t.st == 'resolved'))
    const t = L.find((x: Any) => x.id == sel.support) || L[0]
    return head('Complaints and support', 'Reply in plain words. Close a ticket only when the person has what they need.') + chips('support', ['Open', 'Resolved', 'All']) +
      `<div class="split"><div class="card tw">${L.length ? `<table><thead><tr><th>Subject</th><th>From</th><th>Priority</th><th>Status</th></tr></thead><tbody>${L.map((x: Any) => `<tr class="row" tabindex="0" data-pick="support" data-id="${x.id}" aria-selected="${x.id == t?.id}"><td><b>${esc(x.sub)}</b><div class="mut small">${esc(x.d)}</div></td><td>${esc(x.from)}</td><td>${x.pri == 'High' ? badge('warn', 'High') : badge('mut', x.pri)}</td><td>${x.st == 'open' ? badge('info', 'Open') : x.st == 'waiting' ? badge('mut', 'Waiting on them') : badge('ok', 'Resolved')}</td></tr>`).join('')}</tbody></table>` : `<div class="empty">No tickets here.</div>`}</div>
      ${t ? `<aside class="panel card"><h2>${esc(t.sub)}</h2><span class="mut small">${esc(t.from)} · ${esc(t.d)}</span>${t.msgs.map((m: string, i: number) => `<div class="${i % 2 ? 'rule' : ''}" style="${i % 2 ? '' : 'padding:2px 0'}"><span class="mut small">${i % 2 ? 'Spacely support' : 'Them'}</span><div>${esc(m)}</div></div>`).join('')}
      ${t.st != 'resolved' ? reasonBox('reply', 'Reply', 'Write a reply') + `<div class="acts"><button class="btn pri" data-act="t-reply" data-id="${t.id}">Send reply</button><button class="btn" data-act="t-close" data-id="${t.id}">Mark resolved</button></div>` : `<button class="btn" data-act="t-open" data-id="${t.id}">Reopen</button>`}</aside>` : ''}</div>`
  },

  users: () => {
    const f = filt.users || 'All', L = A.users.filter((u: Any) => f == 'All' || u.kind + 's' == f || (f == 'Suspended' && u.st == 'suspended'))
    const u = A.users.find((x: Any) => x.id == sel.users)
    return head('Users', 'Seekers and partners. Suspend an account only for a clear rule break, and say which one.') + chips('users', ['All', 'Seekers', 'Partners', 'Suspended']) +
      `<div class="split"><div class="card tw"><table><thead><tr><th>Name</th><th>Type</th><th>Mobile</th><th>Joined</th><th>Status</th></tr></thead><tbody>${L.map((x: Any) => `<tr class="row" tabindex="0" data-pick="users" data-id="${x.id}" aria-selected="${x.id == u?.id}"><td><b>${esc(x.n)}</b><div class="mut small">${esc(x.biz)}</div></td><td>${esc(x.kind)}${x.role ? ' · ' + esc(x.role) : ''}</td><td>${badge('ok', 'Verified')}</td><td>${esc(x.joined)}</td><td>${x.st == 'active' ? badge('ok', 'Active') : badge('bad', 'Suspended')}</td></tr>`).join('')}</tbody></table></div>
      ${u ? `<aside class="panel card"><h2>${esc(u.n)}</h2><dl class="facts"><dt>Type</dt><dd>${esc(u.kind)}${u.role ? ' · ' + esc(u.role) : ''}</dd><dt>Business</dt><dd>${esc(u.biz)}</dd><dt>Joined</dt><dd>${esc(u.joined)}</dd><dt>Status</dt><dd>${u.st == 'active' ? 'Active' : 'Suspended'}</dd></dl>${u.why ? `<div class="rule">${esc(u.why)}</div>` : ''}
      ${u.st == 'active' ? reasonBox('why', 'Reason for suspending', 'Which rule was broken?') + `<button class="btn bad" data-act="u-suspend" data-id="${u.id}">Suspend ${esc(u.n)}</button>` : `<button class="btn" data-act="u-restore" data-id="${u.id}">Restore account</button>`}</aside>` : `<aside class="panel card"><p class="mut">Pick a user to see details.</p></aside>`}</div>`
  },

  promotions: () => head('Promotions', 'Paid boosts and featured spots. They change ranking only.') +
    `<div class="rule" style="margin-bottom:14px">Promoted listings always carry a “Promoted” label in search and on details. Promotion never changes verification, and we don’t promise enquiries or visits.</div>
    <div class="card tw"><table><thead><tr><th>Listing</th><th>Type</th><th>Dates</th><th>Paid</th><th>Results so far</th><th>Status</th><th></th></tr></thead><tbody>${A.promos.map((p: Any) => `<tr><td><b>${esc(p.l)}</b><div class="mut small">${esc(p.by)}</div></td><td>${esc(p.type)}</td><td>${esc(p.from)}${p.to != '—' ? ' – ' + esc(p.to) : ''}</td><td>${money(p.paid)}</td><td>${p.views} views · ${p.enq} enquiries</td><td>${p.st == 'active' ? badge('pro', 'Promoted · live') : p.st == 'scheduled' ? badge('info', 'Waits for approval') : badge('mut', 'Ended')}</td><td>${p.st == 'active' ? `<button class="btn sm" data-act="p-end" data-id="${p.id}">End early</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`,

  plans: () => head('Plans and billing', 'Free to discover, list and enquire. No commission, no escrow and no rent collected in the app.') +
    `<div class="grid g4">${[['Free', '₹0', 'Up to 2 live listings, enquiries and visits'], ['Broker Pro', '₹1,499 / month', 'Up to 15 listings, broker profile, follow-up reminders'], ['Multi-listing pack', '₹2,999 / 3 months', '5 extra live listings'], ['Site check', '₹999 once', 'Charged only after our inspector visits']].map(([t, p, d]) => `<div class="card"><h3>${t}</h3><b style="font:600 20px Poppins;display:block;margin:6px 0">${p}</b><span class="mut small">${d}</span></div>`).join('')}</div>
    <div class="card tw" style="margin-top:14px"><table><thead><tr><th>Partner</th><th>Plan</th><th>Price</th><th>Renews</th><th>Status</th><th></th></tr></thead><tbody>${A.subs.map((s: Any) => `<tr><td><b>${esc(s.who)}</b></td><td>${esc(s.plan)}</td><td>${s.price ? money(s.price) : 'Free'}</td><td>${esc(s.renew)}</td><td>${s.st == 'active' ? badge('ok', 'Active') : s.st == 'past_due' ? badge('warn', 'Payment failed') : badge('mut', 'Ends at period end')}</td><td>${s.st == 'past_due' ? `<button class="btn sm" data-act="s-remind" data-id="${s.id}">Send payment reminder</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`,

  log: () => head('Activity log', 'Every decision made in this panel, newest first.') + `<div class="card"><ul class="log">${A.log.map((l: Any) => `<li><span class="mut small">${esc(l.t)}</span><span><b>${esc(l.w)}</b> · ${esc(l.a)}</span></li>`).join('')}</ul><button class="btn sm" data-act="reset" style="margin-top:14px">Reset demo data</button></div>`
}

const CHK = (t: string, sub: string, b: string) => `<div class="check"><div class="t"><b>${t}</b><span class="mut small">${sub}</span></div>${b}</div>`
const partnerPanel = (p: Any) => {
  const DS: Any = { ok: ['ok', 'Approved'], review: ['info', 'To review'], changes: ['warn', 'Asked to redo'], missing: ['mut', 'Not uploaded'], optional: ['mut', 'Optional · not sent'] }
  const docs = Object.entries(p.docs)
  return `<aside class="panel card" aria-label="${esc(p.n)}"><div><h2>${esc(p.n)}</h2><span class="mut small">${esc(p.biz)} · ${esc(p.role)}</span></div>
  <div><h3 style="margin-bottom:4px">Checks</h3>
  ${CHK('1. Contact', 'Phone and email confirmed by one-time code', badge('ok', 'Verified'))}
  ${CHK('2. Business', 'GST number matches business name', p.gst == 'ok' ? badge('ok', 'Matched') : p.gst == 'no' ? badge('warn', 'Not matched') : `<div class="acts"><button class="btn sm" data-act="gst-ok" data-id="${p.id}">Matched</button><button class="btn sm" data-act="gst-no" data-id="${p.id}">Not matched</button></div>`)}
  ${CHK('3. Documents', 'Ownership or authorisation papers', badge(PST[p.st][0], PST[p.st][1]))}
  ${docs.map(([k, s]) => `<div class="check" style="padding-left:14px"><div class="t"><span>${esc(DOCN[k] || k)}</span></div>${badge(DS[s as string][0], DS[s as string][1])}</div>`).join('')}
  ${CHK('4. Site visit', 'Paid inspection, shown only once done', p.site == 'done' ? badge('ok', 'Done 17 Dec') : p.site == 'booked' ? badge('info', 'Booked 23 Dec') : badge('mut', 'Not booked'))}</div>
  ${p.note && p.st == 'changes' ? `<div class="rule"><b>Asked:</b> ${esc(p.note)}</div>` : ''}
  ${p.st == 'review' ? `<label class="f">Document to redo<select id="doc">${docs.filter(([, s]) => s == 'review').map(([k]) => `<option value="${k}">${esc(DOCN[k] || k)}</option>`).join('')}</select></label>${reasonBox('note', 'What to change', 'For example: the letter must be signed by the owner')}<div class="acts"><button class="btn pri" data-act="p-approve" data-id="${p.id}">Approve documents</button><button class="btn" data-act="p-changes" data-id="${p.id}">Ask for changes</button></div>` : p.st == 'waiting' ? `<p class="mut small">Waiting for ${esc(p.n)} to send documents from the Partner app.</p>` : ''}
  </aside>`
}
const listingPanel = (l: Any) => `<aside class="panel card" aria-label="${esc(l.n)}"><div class="ph" style="background-image:url(${img(l.img)})" role="img" aria-label="Photo of ${esc(l.n)}"></div>
  <div><h2>${esc(l.n)}</h2><span class="mut small">by ${esc(l.by)}${l.sent ? ' · sent ' + esc(l.sent) : ''}</span></div>
  <dl class="facts"><dt>Available</dt><dd>${sqft(l.v)} of ${sqft(l.tot)}</dd><dt>Rent</dt><dd>${money(l.r)} a month</dd><dt>Per sq. ft.</dt><dd>₹${Math.round(l.r / l.v)}</dd><dt>Facilities</dt><dd>${esc((l.fa || []).join(', '))}</dd></dl>
  ${l.why && l.st == 'rejected' ? `<div class="rule"><b>Reason given:</b> ${esc(l.why)}</div>` : ''}
  ${l.st == 'review' ? `<fieldset style="border:0;display:flex;flex-direction:column;gap:8px"><legend class="f" style="font-weight:600;font-size:14px;margin-bottom:6px">If asking for changes, what to fix</legend>${['Photos don’t match the space', 'Area or rent looks wrong', 'Address is incomplete', 'Facilities are unclear'].map(o => `<label class="opt"><input type="checkbox" name="fix" value="${esc(o)}"> ${o}</label>`).join('')}</fieldset>
  ${reasonBox('note', 'Note to the partner', 'Say what to change or why it can’t go live')}
  <div class="acts"><button class="btn pri" data-act="l-approve" data-id="${l.id}">Approve and publish</button><button class="btn" data-act="l-changes" data-id="${l.id}">Ask for changes</button><button class="btn bad" data-act="l-reject" data-id="${l.id}">Reject</button></div>` :
    l.st == 'live' ? `<button class="btn" data-act="l-pause" data-id="${l.id}">Remove from search</button>` : ''}
  </aside>`

// ---------- actions
const val = (id: string) => ((document.getElementById(id) as HTMLTextAreaElement | null)?.value || '').trim()
const need = (id: string, m: string) => { const v = val(id); if (!v) { err = m; render(); (document.getElementById(id) as HTMLElement | null)?.focus(); return null } err = ''; return v }
const setListing = (id: string, patch: Any, note: string) => {
  const x = A.listings.find((l: Any) => l.id == id)
  if (x) { Object.assign(x, patch); save(); return }
  writeP(st => { const l = st.lst.find((y: Any) => y.id == id); if (l) Object.assign(l, patch); if (id == 'padi' && patch.st == 'changes') st.padi = 0; if (id == 'avadi' && patch.st != 'live') st.resumed = 0 }, note)
}
const ACT: Record<string, (id: string) => void> = {
  'gst-ok': id => { const p = partners().find(x => x.id == id)!; if (p.linked) writeP(st => { st.biz = 'ok' }, 'Your GST number was matched.'); else { A.partners.find((x: Any) => x.id == id).gst = 'ok'; save() } log(`Business check: matched GST for ${p.n}.`); toast('Business check saved.'); render() },
  'gst-no': id => { const p = partners().find(x => x.id == id)!; if (p.linked) writeP(st => { st.biz = 'no' }, 'Your GST number did not match your business name.'); else { A.partners.find((x: Any) => x.id == id).gst = 'no'; save() } log(`Business check: GST did not match for ${p.n}.`); toast('Business check saved.'); render() },
  'p-approve': id => { const p = partners().find(x => x.id == id)!; if (p.linked) writeP(st => { st.vstat = 'approved'; st.vnote = '' }, 'Your documents were approved. Demo only.'); else { const q = A.partners.find((x: Any) => x.id == id); q.st = 'approved'; Object.keys(q.docs).forEach(k => q.docs[k] = 'ok'); save() } log(`Approved documents for ${p.n}.`); toast(`${p.n}’s documents approved. They’ve been told (demo).`); render() },
  'p-changes': id => { const n = need('note', 'Say what the partner needs to change.'); if (!n) return; const k = val('doc'); const p = partners().find(x => x.id == id)!; if (p.linked) writeP(st => { st.vstat = 'changes'; st.vnote = n; delete st.docs[k] }, 'The review team asked for changes to your documents.'); else { const q = A.partners.find((x: Any) => x.id == id); q.st = 'changes'; q.note = n; if (q.docs[k]) q.docs[k] = 'changes'; save() } log(`Asked ${p.n} to redo ${DOCN[k] || k}: ${n}`); toast('Request sent (demo).'); render() },
  'l-approve': id => { const l = allListings().find(x => x.id == id)!; setListing(id, { st: 'live', conf: 0, views: l.views || 0, enq: l.enq || 0 }, `“${l.n}” was approved and is live in search.`); log(`Approved and published “${l.n}”.`); toast(`“${l.n}” is live in Spacely search.`); render() },
  'l-changes': id => { const fx = [...document.querySelectorAll<HTMLInputElement>('input[name=fix]:checked')].map(i => i.value); const n = val('note'); if (!fx.length && !n) { err = 'Tick what to fix or write a note.'; render(); return } err = ''; const l = allListings().find(x => x.id == id)!; setListing(id, { st: 'changes', fix: Math.max(1, fx.length), fixes: fx, why: n }, `“${l.n}” needs changes before it can go live.`); log(`Asked for changes on “${l.n}”: ${[...fx, n].filter(Boolean).join('; ')}`); toast('Changes requested (demo).'); render() },
  'l-reject': id => { const n = need('note', 'Give the partner a reason. They see it in the app.'); if (!n) return; const l = allListings().find(x => x.id == id)!; setListing(id, { st: 'rejected', why: n }, `“${l.n}” was not approved.`); log(`Rejected “${l.n}”: ${n}`); toast('Listing rejected. The partner sees your reason.'); render() },
  'l-pause': id => { const l = allListings().find(x => x.id == id)!; setListing(id, { st: 'paused', since: 'today' }, `“${l.n}” was removed from search by the review team.`); log(`Removed “${l.n}” from search.`); toast(`“${l.n}” is out of search.`); render() },
  'rep-fix': id => { const r = A.reports.find((x: Any) => x.id == id); r.st = 'fix'; const l = allListings().find(x => x.n == r.l); if (l) setListing(l.id, { st: 'changes', fix: 1, why: r.why }, `A seeker report on “${l.n}” needs your attention.`); save(); log(`Report on “${r.l}”: asked the partner to fix (${r.why}).`); toast('Partner asked to fix (demo).'); render() },
  'rep-remove': id => { const r = A.reports.find((x: Any) => x.id == id); r.st = 'removed'; const l = allListings().find(x => x.n == r.l); if (l) setListing(l.id, { st: 'paused', since: 'today' }, `“${l.n}” was removed from search after a report.`); save(); log(`Report on “${r.l}”: removed from search (${r.why}).`); toast(`“${r.l}” removed from search.`); render() },
  'rep-dismiss': id => { const r = A.reports.find((x: Any) => x.id == id); r.st = 'dismissed'; save(); log(`Dismissed report on “${r.l}”.`); toast('Report dismissed.'); render() },
  't-reply': id => { const n = need('reply', 'Write a reply first.'); if (!n) return; const t = A.tickets.find((x: Any) => x.id == id); t.msgs.push(n); t.st = 'waiting'; save(); log(`Replied to ${t.from}: “${t.sub}”.`, 'You (support)'); toast('Reply saved. Demo only: nothing was sent.'); render() },
  't-close': id => { const t = A.tickets.find((x: Any) => x.id == id); t.st = 'resolved'; save(); log(`Resolved “${t.sub}”.`, 'You (support)'); toast('Ticket resolved.'); render() },
  't-open': id => { const t = A.tickets.find((x: Any) => x.id == id); t.st = 'open'; save(); log(`Reopened “${t.sub}”.`, 'You (support)'); render() },
  'u-suspend': id => { const n = need('why', 'Say which rule was broken.'); if (!n) return; const u = A.users.find((x: Any) => x.id == id); u.st = 'suspended'; u.why = n; save(); log(`Suspended ${u.n}: ${n}`); toast(`${u.n} is suspended.`); render() },
  'u-restore': id => { const u = A.users.find((x: Any) => x.id == id); u.st = 'active'; u.why = ''; save(); log(`Restored ${u.n}.`); toast(`${u.n} is active again.`); render() },
  'p-end': id => { const p = A.promos.find((x: Any) => x.id == id); p.st = 'ended'; p.to = 'today'; save(); if (p.by == 'Arjun K.') writeP(st => { const l = st.lst.find((x: Any) => x.n == p.l); if (l) l.promo = null }, `The promotion on “${p.l}” was ended by the review team.`); log(`Ended promotion on “${p.l}” early.`); toast('Promotion ended. The Promoted label is gone.'); render() },
  's-remind': id => { const s = A.subs.find((x: Any) => x.id == id); log(`Sent a payment reminder to ${s.who}.`); toast('Reminder saved. Demo only: nothing was sent.'); render() },
  reset: () => { A = seed(); save(); toast('Admin demo data reset.'); render() }
}

root.addEventListener('click', e => {
  const t = (e.target as HTMLElement).closest<HTMLElement>('[data-sec],[data-filt],[data-pick],[data-act]'); if (!t) return
  if (t.dataset.sec) return go(t.dataset.sec)
  if (t.dataset.filt) { filt[t.dataset.filt] = t.dataset.v; sel[t.dataset.filt] = null; err = ''; return render() }
  if (t.dataset.pick) { sel[t.dataset.pick] = t.dataset.id; err = ''; render(); (document.querySelector(`[data-pick="${t.dataset.pick}"][data-id="${t.dataset.id}"]`) as HTMLElement | null)?.focus(); return }
  if (t.dataset.act) ACT[t.dataset.act]?.(t.dataset.id || '')
})
root.addEventListener('keydown', e => { const t = e.target as HTMLElement; if ((e.key == 'Enter' || e.key == ' ') && t.matches('tr.row')) { e.preventDefault(); t.click() } })
addEventListener('hashchange', () => { const s = location.hash.slice(1); if (s && s != sec && VIEW[s]) { sec = s; render() } })
addEventListener('storage', e => { if (e.key == PKEY) render() })
if (!VIEW[sec]) sec = 'overview'
render()
