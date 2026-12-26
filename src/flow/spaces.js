// The spaces a seeker can open, and what changes in a screen drawn for Ambattur Warehouse when another space is the
// chosen one. Used by the Original design (kit.js) and by the 45 versions (skin/engine.js).

/** Photos of each space or listing, first one first, with the words under the photo. */
export const PHOTOS = {
  amb: [['amb', 'Inside'], ['amb_ext', 'Outside'], ['dock', 'Loading dock'], ['amb_in2', 'Main hall'], ['power', 'Power backup']],
  gui: [['gui', 'Front'], ['shop', 'Road side'], ['parking', 'Parking']],
  red: [['storage', 'Storage units'], ['yard', 'Yard']],
  mad: [['madh_wh', 'Loading side'], ['madh_yard', 'Yard']],
  bay: [['amb_bay', 'Inside'], ['amb_ext', 'Outside']],
  // the partner's other listings
  off: [['office', 'Office floor'], ['parking', 'Parking']],
  pad: [['padi_ent', 'Entrance'], ['units', 'Inside']],
  ava: [['avadi', 'Front']],
  yar: [['madh_yard', 'Yard']],
}

/** Which space a screen is about. */
export const SPACE_OF = {
  'S-027': 'amb', 'S-027S': 'amb', 'S-027G': 'gui', 'S-027R': 'red', 'S-027M': 'mad', 'S-027C': 'bay', 'S-048G': 'gui',
  'S-089': 'gui', 'S-091': 'gui', 'S-090': 'red', 'S-092': 'red',
  'P-042': 'amb', 'P-045': 'off', 'P-045A': 'amb', 'P-046': 'amb', 'P-047': 'pad', 'P-049': 'yar', 'P-054': 'ava',
}
/** The page of each space. */
export const PAGE_OF = { amb: 'S-027', gui: 'S-027G', red: 'S-027R', mad: 'S-027M', bay: 'S-027C' }
export const isSpacePage = id => /^S-027/.test(id)

/** Screens that continue with the space chosen before them. */
const FOLLOW = new Set(['S-017', 'S-028', 'S-029', 'S-030', 'S-031', 'S-034', 'S-035', 'S-036', 'S-037', 'S-038', 'S-039', 'S-040', 'S-042', 'S-043', 'S-044', 'S-044b', 'S-045', 'S-049', 'S-051', 'S-074', 'S-075', 'S-076', 'S-078', 'S-094', 'P-104'])
export const follows = id => FOLLOW.has(id)

const AMB = {
  n: 'Ambattur Warehouse', ar: 'Ambattur', addr: 'Ambattur Industrial Estate, Chennai', type: 'Warehouse', sz: '2,000', of: '6,000', dim: '40 × 50', ce: '18', km: '1.2 km',
  rent: '₹20,000', per: '₹10 per', care: '₹2,000', dep: '₹60,000', all: '₹82,000', need: '1,800', av: 'Available now', from: 'Free now', ph: 'amb', who: 'Arjun K.', f: 'Arjun', k: 'AK', own: 'broker', place: 'loading dock',
}
const SPACES = {
  gui: { n: 'Guindy Commercial Space', ar: 'Guindy', addr: 'Guindy Industrial Estate, Chennai', type: 'Commercial', sz: '2,400', of: '4,800', dim: '40 × 60', ce: '14', km: '14 km', rent: '₹35,000', per: '₹14.6 per', care: '₹3,000', dep: '₹1,05,000', all: '₹1,43,000', need: '2,000', av: 'From 1 Jan', from: 'Free from 1 Jan', ph: 'gui', who: 'Meena R.', f: 'Meena', k: 'MR', own: 'owner', place: 'parking' },
  red: { n: 'Red Hills Cold Storage', ar: 'Red Hills', addr: 'Red Hills, Chennai', type: 'Cold storage', sz: '1,500', of: '3,000', dim: '30 × 50', ce: '16', km: '9 km', rent: '₹18,000', per: '₹12 per', care: '₹1,500', dep: '₹54,000', all: '₹73,500', need: '1,200', ph: 'storage', who: 'Ravi S.', f: 'Ravi', k: 'RS', own: 'owner', place: 'yard' },
  mad: { n: 'Madhavaram Warehouse Bay', ar: 'Madhavaram', addr: 'Madhavaram, Chennai', sz: '3,000', of: '9,000', dim: '50 × 60', km: '11 km', rent: '₹30,000', care: '₹3,000', dep: '₹90,000', all: '₹1,23,000', need: '2,500', av: 'From 15 Jan', from: 'Free from 15 Jan', ph: 'madh_wh' },
  bay: { n: 'Ambattur Cold Room', type: 'Cold storage', sz: '800', of: '6,000', dim: '20 × 40', km: '2 km', rent: '₹9,500', per: '₹11.9 per', care: '₹800', dep: '₹28,500', all: '₹38,800', need: '700', ph: 'amb_bay' },
}
// The Original design came before the cold rooms and has its own words.
const OLD_WORDS = { red: { n: 'Red Hills Storage', type: 'Storage' }, bay: { n: 'Ambattur Storage Bay', type: 'Storage' } }
const facts = (space, original) => ({ ...AMB, ...SPACES[space], ...(original ? OLD_WORDS[space] : {}) })
export const nameOf = (space, original) => ({ off: 'Guindy Office Floor', pad: original ? 'Padi Storage Unit' : 'Padi Cold Room', ava: 'Avadi Industrial Shed', yar: 'Madhavaram Open Yard' })[space] || facts(space, original).n

const rules = new Map()
/** Words to look for in a screen drawn for Ambattur Warehouse, and what each becomes. */
function rulesFor(space, original) {
  const key = space + original
  if (!rules.has(key)) {
    const a = AMB, b = facts(space, original), m = {}
    for (const f of ['n', 'addr', 'per', 'care', 'rent', 'dep', 'all', 'dim', 'sz', 'of', 'need', 'km', 'av', 'from', 'who', 'f', 'place']) m[a[f]] = b[f]
    m[`>${a.k}<`] = `>${b.k}<`
    m[`>${a.type}<`] = `>${b.type}<`
    m['Partner, ' + a.own] = 'Partner, ' + b.own
    m['Broker · replies'] = (b.own === 'broker' ? 'Broker' : 'Owner') + ' · replies'
    for (const gap of ['&nbsp;', ' ']) m[`${a.ce}${gap}ft<`] = `${b.ce}${gap}ft<`
    for (const lead of ['ft., ', 'ft. · ']) m[lead + a.ar] = lead + b.ar
    m[a.ph + '.webp'] = b.ph + '.webp'
    if (b.f !== a.f) Object.assign(m, { 'He usually replies': 'They usually reply', 'once he confirms': 'once they confirm' })
    const words = Object.keys(m).filter(k => m[k] !== k).sort((x, y) => y.length - x.length)
    // a number is only replaced when it stands alone, never as the end of a longer one
    rules.set(key, [new RegExp(words.map(w => (/^\d/.test(w) ? '(?<![\\d,.₹])' : '') + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g'), m])
  }
  return rules.get(key)
}

/** The same screen for another space. html is a screen drawn for Ambattur Warehouse. */
export function forSpace(html, space, { original = false } = {}) {
  if (!SPACES[space]) return html
  const [find, to] = rulesFor(space, original)
  let out = html.replace(find, w => to[w])
  const b = facts(space, original)
  // no portrait of the other partners: their initials, as on their own pages
  if (!original && b.k !== AMB.k) out = out.replace(/<div class="av bgS" style="([^"]*?)background-image:url\(@@\/av_ak\.webp\);?"><\/div>/g, `<div class="av bgS tx z17 fh W6 ml" style="$1">${b.k}</div>`)
  return out
}
