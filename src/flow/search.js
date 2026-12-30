// Finding a space: areas and distances, filters, sorting and words typed into the search field.
import art from '../skin/data/art.json'
import { count, rupees } from './dom.js'

export const KEYS = ['amb', 'red', 'gui', 'mad', 'bay', 'vel', 'tna', 'per']
export const KINDS = ['Warehouse', 'Cold storage', 'Office', 'Parking', 'Industrial', 'Commercial']
export const AREAS = ['Ambattur', 'Guindy', 'Madhavaram', 'Oragadam', 'Perungudi', 'Red Hills']
/** Areas that have a space but are not offered on their own. */
const MORE_AREAS = [...AREAS, 'Velachery', 'T. Nagar']
export const PIN = { 600058: 'Ambattur', 600053: 'Ambattur', 600032: 'Guindy', 600060: 'Madhavaram', 602105: 'Oragadam', 600096: 'Perungudi', 600052: 'Red Hills', 600042: 'Velachery', 600017: 'T. Nagar' }
export const FACILITIES = ['CCTV', 'Security guard', 'Power backup', 'Water', 'Fire safety', 'Loading dock', 'Truck access', 'Parking']
const HAS = { mad: 'amb', bay: 'amb', per: 'amb', vel: 'gui', tna: 'gui' }
const OPEN = { gui: '2027-01-01', mad: '2027-01-15' }
export const freeFrom = k => OPEN[k] || ''

// how far each space is from the middle of an area, in km
const FAR = {
  Ambattur: { amb: 1.2, red: 9, gui: 14, mad: 11, bay: 2, vel: 16, tna: 12, per: 19, ora: 32 },
  Guindy: { gui: 1.4, vel: 4, tna: 4, per: 9, amb: 14, bay: 14, mad: 18, red: 23, ora: 31 },
  Perungudi: { per: 1.1, vel: 6, gui: 9, tna: 11, amb: 21, bay: 21, mad: 25, red: 31, ora: 38 },
  'Red Hills': { red: 1.3, mad: 9, bay: 10, amb: 10, tna: 19, gui: 22, vel: 26, per: 31, ora: 42 },
  Madhavaram: { mad: 1.2, red: 9, bay: 10, amb: 11, tna: 13, gui: 18, vel: 21, per: 25, ora: 43 },
  Oragadam: { ora: 2, amb: 31, bay: 31, gui: 31, vel: 33, tna: 34, per: 37, mad: 42, red: 43 },
}
FAR['All of Chennai'] = FAR.Ambattur
export const kmOf = area => Object.fromEntries(Object.entries(FAR[area] || FAR.Ambattur).map(([k, n]) => [k, n + ' km']))
/** Nearest first. For Ambattur the order of the design is kept. */
export const nearest = area => (area === 'Ambattur' || !FAR[area] || area === 'All of Chennai' ? KEYS : [...KEYS].sort((a, b) => FAR[area][a] - FAR[area][b]))

export const NONE = { q: '', kinds: [], area: '', size: 0, under: 0, rent: 0, move: '', fac: [], checked: false }
export const SORTS = { 'Best match': 'Best match first', 'Lowest rent': 'Lowest rent first', 'Largest space': 'Largest space first', 'Available soonest': 'Available soonest first' }
const rent = k => +art.spaces[k].r.replace(/\D/g, '')
const LITTLE = /^(in|near|the|of|up|to|at|for|a|and|sq|ft|space|spaces|chennai)$/
const words = q => q.toLowerCase().replace(/[^\p{L}\p{N}. ]/gu, ' ').split(/\s+/).filter(w => w && !LITTLE.test(w)).map(w => PIN[w]?.toLowerCase() || w.replace(/(house|office)s$/, '$1'))
const about = k => { const s = art.spaces[k]; return `${s.n} ${s.ar} ${s.ty} ${s.ty === 'Commercial' ? 'shop' : ''}`.toLowerCase() }
export const fits = (k, q) => { const a = about(k); return words(q).every(w => a.includes(w)) }

export function results(f, sort, area) {
  const list = nearest(area).filter(k => {
    const s = art.spaces[k], fa = art.spaces[HAS[k] || k].fa
    return (!f.q || fits(k, f.q)) && (!f.kinds.length || f.kinds.includes(s.ty)) && (!f.area || s.ar === f.area) && s.sz >= f.size && (!f.under || s.sz < f.under) && (!f.rent || rent(k) <= f.rent)
      && (!f.move || freeFrom(k) <= (f.move === 'now' ? '' : f.move)) && f.fac.every(n => fa[FACILITIES.indexOf(n)]) && (!f.checked || s.tr === 'Verified')
  })
  const by = { 'Lowest rent': (a, b) => rent(a) - rent(b), 'Largest space': (a, b) => art.spaces[b].sz - art.spaces[a].sz, 'Available soonest': (a, b) => (freeFrom(a) < freeFrom(b) ? -1 : freeFrom(a) > freeFrom(b) ? 1 : 0) }[sort]
  return by ? [...list].sort(by) : list
}
/** The spaces that come closest when nothing fits: as many of the wishes as possible. */
export const closest = (f, area) => {
  const rate = k => (f.area && art.spaces[k].ar === f.area ? 3 : 0) + (f.kinds.includes(art.spaces[k].ty) ? 2 : 0) + (f.rent && rent(k) <= f.rent ? 1 : 0) + (f.size && art.spaces[k].sz >= f.size ? 1 : 0) + (f.q && words(f.q).some(w => about(k).includes(w)) ? 2 : 0)
  return [...nearest(f.area || area)].sort((a, b) => rate(b) - rate(a)).slice(0, 2)
}

export const label = {
  kinds: f => (f.kinds.length > 1 ? `${f.kinds.length} types` : f.kinds[0] || ''),
  area: f => f.area,
  size: f => (f.under ? `Under ${f.under.toLocaleString('en-IN')} sq. ft.` : f.size ? `${f.size.toLocaleString('en-IN')}+ sq. ft.` : ''),
  rent: f => (f.rent ? `Up to ${rupees(f.rent)}` : ''),
  move: f => ({ now: 'Now', '2027-01-01': 'By 1 Jan', '2027-01-15': 'By 15 Jan' })[f.move] || '',
  fac: f => (f.fac.length > 1 ? `${f.fac.length} chosen` : f.fac[0] || ''),
  checked: f => (f.checked ? 'Papers verified' : ''),
}
export const clear = { kinds: { kinds: [] }, area: { area: '' }, size: { size: 0, under: 0 }, rent: { rent: 0 }, move: { move: '' }, fac: { fac: [] }, checked: { checked: false } }
export const howMany = f => Object.keys(label).filter(k => label[k](f)).length
export const spaces = n => count(n, 'space')

/** What a typed word could mean. */
export function suggest(q) {
  const w = q.trim().toLowerCase()
  if (!w) return { areas: AREAS.slice(0, 3), kinds: [], keys: [] }
  return {
    areas: MORE_AREAS.filter(a => a.toLowerCase().includes(w) || Object.entries(PIN).some(([p, n]) => n === a && p.startsWith(w))).slice(0, 3),
    kinds: KINDS.filter(k => k.toLowerCase().includes(w.replace(/s$/, ''))).slice(0, 3),
    keys: KEYS.filter(k => fits(k, q)).slice(0, 4),
  }
}
/** A search that names an area, a kind and a size becomes filters, for example "Ambattur warehouse". */
export const inArea = a => KEYS.filter(k => art.spaces[k].ar === a).length
