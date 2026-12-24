// Building blocks that several versions share: photo cards, partner dashboards and welcome pages.
// Each one only names roles and classes; theme.css of a version decides how it looks.
const facts = s => `${s.size} sq.&nbsp;ft. • ${s.away} • ${s.free}`
const rent = (u, s, z = 18) => `<span class="rent">${u.t(s.r, z, { h: 1 })}${u.t(' / month', 14, { c: 'c2' })}</span>`
const ver = (u, s) => (s.tr === 'Verified' ? `<span class="ver">${u.ic('shield', 16, 2)}${u.t('Verified', 14, { w: 6 })}</span>` : '')
const boosted = (u, o) => (o.boost ? u.t('Boosted', 12, { w: 6, cls: 'hc-t' }) : '')
const wrap = (kind, s, inner, o) => `<article class="card card-${kind}" data-go="${s.go}" data-k="${s.k}">${inner}${o.more ? `<div class="more">${o.more}</div>` : ''}</article>`

export const CARDS = {
  // photo on top, facts below
  photo: (u, s, o) => wrap('photo', s, `<div class="pic" style="background-image:${s.photo}">${boosted(u, o)}${u.save(s.k)}</div><div class="nm">${u.t(s.n, 18, { h: 1 })}${ver(u, s)}</div>${u.t(facts(s), 15, { c: 'c2', cls: 'fx' })}<div class="ln1">${rent(u, s)}${u.t(s.per, 14, { c: 'c2', cls: 'per' })}</div>`, o),
  // text first, small photo at the side
  row: (u, s, o) => wrap('row', s, `<div class="tx0">${u.t(s.ar + (o.boost ? ' • Boosted' : ''), 13, { w: 5, c: 'c2' })}${u.t(s.n, 18, { h: 1 })}${u.t(`${s.size} sq.&nbsp;ft. • ${s.free}`, 14, { c: 'c2' })}<div class="ln1">${rent(u, s, 18)}${ver(u, s)}</div></div><div class="pic" style="background-image:${s.photo}">${u.save(s.k, 19)}</div>`, o),
  // everything on the photo
  over: (u, s, o) => wrap('over', s, `<div class="pic" style="background-image:linear-gradient(180deg,rgba(0,0,0,0) 36%,rgba(0,0,0,.82) 84%),${s.photo}">${boosted(u, o)}${u.save(s.k)}<div class="cap"><div>${u.t(s.n, 20, { h: 1 })}${u.t(facts(s), 14)}</div><div class="ln1">${rent(u, s, 20)}${ver(u, s)}</div></div></div>`, o),
  // photo and facts inside one box
  box: (u, s, o) => wrap('box', s, `<div class="pic" style="background-image:${s.photo}">${boosted(u, o)}${u.save(s.k)}</div><div class="in"><div class="nm">${u.t(s.n, 18, { h: 1 })}${ver(u, s)}</div>${u.t(facts(s), 14, { c: 'c2', cls: 'fx' })}<div class="ln1">${rent(u, s, 20)}<span class="btn pri xs tx z14 fb W6">View</span></div></div>`, o),
  // a sheet of facts with the photo as a strip
  spec: (u, s, o) => wrap('spec', s, `<div class="pic" style="background-image:${s.photo}">${boosted(u, o)}${u.save(s.k)}</div><div class="nm">${u.t(s.n, 20, { h: 1 })}${ver(u, s)}</div><dl>${[['Size', s.size + ' sq.&nbsp;ft.'], ['Distance', s.near], ['Free', s.free.replace('Free ', '').replace(/^./, c => c.toUpperCase())], ['Rent', s.r]].map(([a, b]) => `<div>${u.t(a, 12, { w: 5, c: 'c2', tag: 'dt' })}${u.t(b, 16, { h: 1, tag: 'dd' })}</div>`).join('')}</dl>`, o),
  // two columns of small cards
  half: (u, s, o) => wrap('half', s, `<div class="pic" style="background-image:${s.photo}">${boosted(u, o)}${u.save(s.k, 19)}</div><div class="in">${u.t(s.n, 16, { h: 1, cls: 'n2' })}${u.t(`${s.size} sq.&nbsp;ft.`, 13, { c: 'c2' })}${u.t(s.free, 13, { c: 'c2' })}<div class="ln1">${rent(u, s, 17)}</div></div>`, o),
  // waybill with a tear line
  ticket: (u, s, o) => wrap('ticket', s, `<div class="hd0">${u.t(s.ar.toUpperCase(), 14, { h: 1 })}${u.t(o.boost ? 'BOOSTED' : s.ty.toUpperCase(), 12, { h: 1, c: 'c2' })}</div><div class="md0"><div class="pic" style="background-image:${s.photo}">${u.save(s.k, 19)}</div><div class="col">${u.t(s.n, 17, { w: 6 })}${u.t(`${s.size} sq.&nbsp;ft.`, 14, { c: 'c2' })}${u.t(s.away, 14, { c: 'c2' })}</div></div><div class="ft0">${rent(u, s, 18)}${u.t(s.free, 13, { w: 6 })}</div>`, o),
}

export const midCard = (u, s) => `<div class="mid0" data-go="${s.go}"><div class="pic" style="background-image:${s.photo}">${u.save(s.k, 19)}</div>${u.t(s.n, 15, { w: 6 })}${u.t(`${s.size} sq.&nbsp;ft. • ${s.near}`, 13, { c: 'c2' })}${rent(u, s, 15)}</div>`
export const mapCard = (u, s) => `<div class="map0" data-go="${s.go}"><div class="pic" style="background-image:${s.photo}"></div><div class="col">${u.t(s.n, 16, { w: 6 })}${u.t(`${s.size} sq.&nbsp;ft. • ${s.near}`, 14, { c: 'c2' })}${rent(u, s, 16)}</div></div>`

// ---------- partner dashboard
const TASKS = [
  { ill: 'calwait', t: 'Priya wants to visit', s: 'Tue&nbsp;22&nbsp;Dec, 10:00&nbsp;AM', act: 'Answer', go: 'P-062', time: '10:00', day: 'Tue 22' },
  { ill: 'w_wait', t: 'Is Ambattur still free?', s: 'Availability check', tag: 'Due today', act: 'Confirm', go: 'P-051', time: 'Today', day: 'Mon 21' },
  { ill: 'w_bad', t: 'Padi Cold Room needs changes', s: '2 things to fix', act: 'Fix', go: 'P-048', time: 'Open', day: 'Any time' },
]
const NUMS = [['148', 'Views'], ['4', 'Enquiries'], ['3', 'Visits booked']]
const WEEK = [['M', 14], ['T', 18], ['W', 22], ['T', 24], ['F', 20], ['S', 22], ['S', 28]]
const tag = (u, t) => (t ? `<span class="badge sb-wa bgA cI tx z13 fb W6">${t}</span>` : '')
const sec = (u, t, r = '') => `<div class="sec0">${u.t(t, 17, { h: 1 })}${r}</div>`
const more = u => u.t('See more', 15, { w: 6, cls: 'lk', go: 'P-101' })
const live = u => { const s = u.space('amb'); return `<div class="live0" data-go="P-046"><div class="pic" style="background-image:${s.photo}"></div><div class="col f1">${u.t(s.n, 16, { w: 6 })}${u.t('2,000 sq.&nbsp;ft., live and boosted', 14, { c: 'c2' })}${rent(u, s, 16)}</div>${u.ic('right', 20)}</div>` }
const bars = u => `<div class="bars0">${WEEK.map(([d, n], i) => `<div><span class="b" style="height:${n * 3}px"></span>${u.t(d, 12, { w: i === 6 ? 6 : 4, c: i === 6 ? '' : 'c2' })}</div>`).join('')}</div>`
const row = (u, a) => `<div class="task0" data-go="${a.go}"><span class="sig">${u.ill(a.ill, 36, 34)}</span><div class="col f1">${u.t(a.t, 16, { w: 6 })}<span class="row g8">${tag(u, a.tag)}${u.t(a.s, 14, { c: 'c2' })}</span></div>${u.t(a.act, 15, { w: 6, cls: 'lk' })}</div>`

export const DASH = {
  // tasks first, then three numbers
  tasks: (u, top) => `${top}<div class="pad0">${sec(u, 'Needs your answer', u.t('3 tasks', 14, { c: 'c2' }))}${TASKS.map(a => row(u, a)).join('')}${sec(u, 'Last 7&nbsp;days', more(u))}<div class="nums0">${NUMS.map(([a, b]) => `<div>${u.t(a, 26, { h: 1, w: 7 })}${u.t(b, 14, { c: 'c2' })}</div>`).join('')}</div>${sec(u, 'Live now')}${live(u)}</div>`,
  // one very large number, tasks as a plain list
  number: (u, top) => `${top}<div class="pad0"><div class="big0" data-go="P-101">${u.t('148', 90, { h: 1, w: 7 })}${u.t('people viewed your spaces in the last 7&nbsp;days', 16, { c: 'c2' })}</div><div class="nums0 two">${NUMS.slice(1).map(([a, b]) => `<div>${u.t(a, 24, { h: 1, w: 7 })}${u.t(b, 14, { c: 'c2' })}</div>`).join('')}</div>${sec(u, 'Needs your answer', u.t('3', 14, { w: 6 }))}${TASKS.map(a => row(u, a)).join('')}${sec(u, 'Live now')}${live(u)}</div>`,
  // tiles of different sizes
  bento: (u, top) => `${top}<div class="pad0 ben0"><div class="tile0 k1 w2" data-go="${TASKS[0].go}"><span class="row sp">${u.t(TASKS[0].t, 20, { h: 1 })}${u.ill('calwait', 48, 44)}</span>${u.t(TASKS[0].s, 15, { c: 'c2' })}<span class="btn pri sm tx z15 fb W6">Answer visit</span></div><div class="tile0 k2" data-go="P-051">${u.t('Is Ambattur still free?', 16, { h: 1 })}${u.t('Due today', 14, { c: 'c2' })}${u.t('Confirm', 15, { w: 6, cls: 'lk' })}</div><div class="tile0 k3" data-go="P-048">${u.t('Padi Cold Room', 16, { h: 1 })}${u.t('2 things to fix', 14, { c: 'c2' })}${u.t('Fix', 15, { w: 6, cls: 'lk' })}</div><div class="tile0 k4 w2" data-go="P-101"><span class="row sp">${u.t('Views, last 7&nbsp;days', 14, { c: 'c2' })}${u.t('148', 24, { h: 1, w: 7 })}</span>${bars(u)}</div>${NUMS.slice(1).map(([a, b]) => `<div class="tile0 k5">${u.t(a, 26, { h: 1, w: 7 })}${u.t(b, 14, { c: 'c2' })}</div>`).join('')}<div class="tile0 k6 w2">${live(u)}</div></div>`,
  // the day as a line of times
  agenda: (u, top) => `${top}<div class="pad0">${sec(u, 'Your day', u.t('Mon 21 Dec', 14, { c: 'c2' }))}<div class="agd0">${[TASKS[1], TASKS[0], TASKS[2]].map(a => `<div data-go="${a.go}"><span class="col tm">${u.t(a.day.split(' ')[0], 13, { c: 'c2' })}${u.t(a.day.split(' ')[1], 18, { h: 1 })}</span><div class="ev">${u.t(a.t, 16, { w: 6 })}${u.t(a.tag || a.s, 14, { c: 'c2' })}<span class="btn sec xs tx z15 fb W6">${a.act}</span></div></div>`).join('')}</div>${sec(u, 'Last 7&nbsp;days', more(u))}<div class="nums0">${NUMS.map(([a, b]) => `<div>${u.t(a, 26, { h: 1, w: 7 })}${u.t(b, 14, { c: 'c2' })}</div>`).join('')}</div></div>`,
  // a ruled table
  ledger: (u, top) => `${top}<div class="pad0">${sec(u, 'To answer')}<div class="led0">${TASKS.map((a, i) => `<div data-go="${a.go}">${u.t(i + 1, 16, { h: 1, c: 'c2' })}<span class="col f1">${u.t(a.t, 16, { w: 6 })}${u.t(a.tag ? `${a.s}, due today` : a.s, 14, { c: 'c2' })}</span>${u.t(a.act, 15, { w: 6, cls: 'lk' })}</div>`).join('')}</div>${sec(u, 'Last 7&nbsp;days', more(u))}<div class="led0">${NUMS.map(([a, b]) => `<div class="kv0">${u.t(b, 16)}${u.t(a, 20, { h: 1 })}</div>`).join('')}</div>${sec(u, 'Live now')}${live(u)}</div>`,
  // one task at a time
  focus: (u, top) => `${top}<div class="pad0"><div class="foc0" data-go="P-062"><span class="row sp">${u.t('1 of 3 to answer', 14, { w: 6 })}${u.ill('calwait', 60, 56)}</span>${u.t('Priya wants to visit Ambattur Warehouse', 24, { h: 1, w: 7 })}${u.t(TASKS[0].s, 16, { c: 'c2' })}<span class="btn pri fw tx z16 fb W6">Answer visit</span></div>${TASKS.slice(1).map(a => row(u, a)).join('')}${sec(u, 'Last 7&nbsp;days', more(u))}<div class="nums0">${NUMS.map(([a, b]) => `<div>${u.t(a, 26, { h: 1, w: 7 })}${u.t(b, 14, { c: 'c2' })}</div>`).join('')}</div></div>`,
  // the week as a chart, tasks as cards that slide
  chart: (u, top) => `${top}<div class="pad0"><div class="chr0" data-go="P-101"><span class="row sp">${u.t('Views, last 7&nbsp;days', 15, { w: 6 })}${u.t('148', 26, { h: 1, w: 7 })}</span>${bars(u)}</div>${sec(u, 'Needs your answer', u.t('3 tasks', 14, { c: 'c2' }))}<div class="sld0">${TASKS.map(a => `<div data-go="${a.go}">${u.ill(a.ill, 48, 44)}${u.t(a.t, 16, { h: 1 })}${u.t(a.tag || a.s, 14, { c: 'c2' })}<span class="btn pri xs tx z15 fb W6">${a.act}</span></div>`).join('')}</div>${sec(u, 'Live now')}${live(u)}</div>`,
}

// ---------- welcome pages: what fills the space above the words
export const WELCOME = {
  art: (u, app) => { const n = app === 'p' ? 'sc_welcome_p' : 'sc_welcome'; return `<img data-ill="${n}" alt="" style="position:absolute;left:0;top:${app === 'p' ? 98 : 104}px;width:100%">` },
  photo: (u, app) => `<div class="wp0" style="background-image:${u.photo(app === 'p' ? 'dock' : 'warehouse')}"></div>`,
  type: (u, app) => `<div class="wt0">${u.t(app === 'p' ? 'Empty<br>space<br>earns.' : 'Space<br>that<br>fits.', 80, { h: 1, w: 7 })}</div>`,
  wall: (u, app) => `<div class="wl0">${(app === 'p' ? ['dock', 'amb_in2', 'yard', 'units', 'madh_yard', 'amb_ext'] : ['warehouse', 'office', 'storage', 'shop', 'parking', 'shed']).map(n => `<i style="background-image:${u.photo(n)}"></i>`).join('')}</div>`,
  icons: (u, app) => `<div class="wi0">${u.kinds.map(([t, n]) => `<i>${u.ill(n, 64, 58)}</i>`).join('')}</div>`,
}
