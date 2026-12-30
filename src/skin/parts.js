// Pieces that screens share: photo cards, the partner's home page and the welcome page.
import { signOf } from '../design/icons.js'

const facts = s => `${s.size} sq.&nbsp;ft. • ${s.away} • ${s.free}`
const rent = (u, s, z = 18) => `<span class="rent">${u.t(s.r, z, { h: 1 })}${u.t(' / month', 14, { c: 'c2' })}</span>`
const tag = (sign, text) => `<span class="hc-t tx z13 fb W6"><i class="bi">${signOf(sign)}</i>${text}</span>`
const marks = (s, boost) => (boost || s.tr === 'Verified' ? `<div class="tags">${boost ? tag('bolt', 'Boosted') : ''}${s.tr === 'Verified' ? tag('tick', 'Verified') : ''}</div>` : '')

/** Photo and facts inside one box. */
export const bigCard = (u, s, o) => `<article class="card card-box" data-go="${s.go}" data-k="${s.k}"><div class="pic" style="background-image:${s.photo}">${marks(s, o.boost)}${u.save(s.k)}</div><div class="in"><div class="nm">${u.t(s.n, 18, { h: 1 })}</div>${u.t(facts(s), 14, { c: 'c2', cls: 'fx' })}<div class="ln1">${rent(u, s, 20)}<span class="btn pri xs tx z14 fb W6">View</span></div></div>${o.more ? `<div class="more">${o.more}</div>` : ''}</article>`
export const midCard = (u, s) => `<div class="mid0" data-go="${s.go}"><div class="pic" style="background-image:${s.photo}">${u.save(s.k, 19)}</div>${u.t(s.n, 15, { w: 6 })}${u.t(`${s.size} sq.&nbsp;ft. • ${s.near}`, 13, { c: 'c2' })}${rent(u, s, 15)}</div>`
export const mapCard = (u, s) => `<div class="map0" data-go="${s.go}"><div class="pic" style="background-image:${s.photo}"></div><div class="col">${u.t(s.n, 16, { w: 6 })}${u.t(`${s.size} sq.&nbsp;ft. • ${s.near}`, 14, { c: 'c2' })}${rent(u, s, 16)}</div></div>`

// ---------- partner's home page: tiles of different sizes
const WEEK = [['M', 14], ['T', 18], ['W', 22], ['T', 24], ['F', 20], ['S', 22], ['S', 28]]
const live = u => { const s = u.space('amb'); return `<div class="live0"><div class="pic" style="background-image:${s.photo}"></div><div class="col f1">${u.t(s.n, 16, { w: 6 })}${u.t('2,000 sq.&nbsp;ft., live and boosted', 14, { c: 'c2' })}${rent(u, s, 16)}</div>${u.ic('right', 20)}</div>` }
const bars = u => `<div class="bars0">${WEEK.map(([d, n], i) => `<div><span class="b" style="height:${n * 3}px"></span>${u.t(d, 12, { w: i === 6 ? 6 : 4, c: i === 6 ? '' : 'c2' })}</div>`).join('')}</div>`

export const dashboard = (u, top) => `${top}<div class="pad0 ben0"><div class="tile0 k1 w2"><span class="row sp">${u.t('Priya wants to visit', 20, { h: 1 })}${u.mark('calwait', 48)}</span>${u.t('Tue&nbsp;22&nbsp;Dec, 10:00&nbsp;AM', 15, { c: 'c2' })}<span class="btn pri sm tx z15 fb W6">Answer visit</span></div><div class="tile0 k2">${u.t('Is Ambattur still free?', 16, { h: 1 })}${u.t('Due today', 14, { c: 'c2' })}${u.t('Confirm', 15, { w: 6, cls: 'lk' })}</div><div class="tile0 k3">${u.t('Padi Cold Room', 16, { h: 1 })}${u.t('2 things to fix', 14, { c: 'c2' })}${u.t('Fix', 15, { w: 6, cls: 'lk' })}</div><div class="tile0 k4 w2"><span class="row sp">${u.t('Views, last 7&nbsp;days', 14, { c: 'c2' })}${u.t('148', 24, { h: 1, w: 7 })}</span>${bars(u)}</div>${[['4', 'Enquiries'], ['3', 'Visits booked']].map(([a, b]) => `<div class="tile0 k5">${u.t(a, 26, { h: 1, w: 7 })}${u.t(b, 14, { c: 'c2' })}</div>`).join('')}<div class="tile0 k6 w2">${live(u)}</div></div>`

/** Welcome page: a wall of photos above the words. */
export const welcome = (u, app) => `<div class="wl0">${(app === 'p' ? ['dock', 'amb_in2', 'yard', 'units', 'madh_yard', 'amb_ext'] : ['warehouse', 'office', 'storage', 'shop', 'parking', 'shed']).map(n => `<i style="background-image:${u.photo(n)}"></i>`).join('')}</div>`
