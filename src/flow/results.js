// Search results that are made from one drawn page: a page for every kind of space and for every area, and the page of
// each space that has no page of its own in data/screens.json.
import { forSpace, nameOf, PAGE_OF } from './spaces.js'

/** Kind of space: page, title, picture, lowest rent, spaces. */
const KINDS = {
  Warehouse: ['S-023', 'Warehouses', 'warehouse', '₹20,000', ['amb', 'mad']],
  'Cold storage': ['S-023C', 'Cold storage', 'cold', '₹9,500', ['red', 'bay']],
  Office: ['S-023O', 'Offices', 'office', '₹27,000', ['vel']],
  Parking: ['S-023P', 'Parking', 'parking', '₹12,000', ['tna']],
  Industrial: ['S-023I', 'Industrial units', 'shed', '₹42,000', ['per']],
  Commercial: ['S-023M', 'Commercial spaces', 'shop', '₹35,000', ['gui']],
}
const AREAS = { Ambattur: ['S-022A', ['amb', 'bay']], Guindy: ['S-022G', ['gui']], 'Red Hills': ['S-022R', ['red']], Perungudi: ['S-022P', ['per']], Madhavaram: ['S-022M', ['mad']] }
export const pageOfKind = kind => KINDS[kind]?.[0]
/** Nothing is free in Oragadam: its page says so and shows what comes closest. */
export const pageOfArea = area => (area === 'Oragadam' ? 'S-024O' : AREAS[area]?.[0] || 'S-022b')

const count = n => `${n} space${n > 1 ? 's' : ''}`
const cut = (html, from, to) => html.slice(html.indexOf(from), html.indexOf(to))

/** Adds these pages to the drawn ones. */
export function withResults(drawn) {
  const out = { ...drawn }
  const cards = (html, keys) => {
    const every = [...drawn['S-022b'][2].matchAll(/<div data-card="big" data-k="(\w+)"[^>]*><\/div>/g)]
    const list = keys.map(k => every.find(c => c[1] === k)[0]).join('')
    return html.replace(/(<div class="hm-ls"[^>]*>)(?:<div data-card="big"[^>]*><\/div>)+/, (_, open) => open + list)
  }

  const [, group, kindPage] = drawn['S-023']
  for (const [kind, [id, title, picture, rent, spaces]] of Object.entries(KINDS)) {
    if (id === 'S-023') continue
    const mark = html => html.replace('data-ill="warehouse"', `data-ill="${picture}"`)
    const [head, others] = kindPage.split('Other kinds of space')
    out[id] = [`Category results, ${kind}`, group, cards(mark(head), spaces).replace('Warehouses', title).replace('₹20,000', rent).replace('2 spaces', count(spaces.length))
      // the place of this kind among the others goes to warehouses
      + 'Other kinds of space' + others.replace(`data-ill="${picture}"`, 'data-ill="warehouse"').replace(`>${kind}</span>`, '>Warehouse</span>')]
  }

  const [, areaGroup, areaPage] = drawn['S-022b']
  for (const [area, [id, spaces]] of Object.entries(AREAS)) {
    out[id] = [`Results, ${area}`, areaGroup, cards(areaPage, spaces).replace('All of Chennai', area).replace(/\d+ spaces in Chennai/, `${count(spaces.length)} in ${area}`)]
  }
  out['S-024O'] = ['No search results, Oragadam', areaGroup, drawn['S-024'][2]
    .replace('Perungudi', 'Oragadam').replace(/<span class="hm-f on.*?<\/svg><\/span>/gs, '').replace(/<span class="hm-c.*?<\/span>/s, '').replace(/<i class="fc19.*?<\/i>/s, '')
    .replace('No space matches yet', 'No free space here yet').replace(/Nothing in Perungudi is.*?month\./s, 'Nothing is free in Oragadam right now. These spaces are the closest matches in Chennai.')
    .replace('Within your budget', 'Lowest rent').replace('Closest to your size', 'More space')]

  const [, spaceGroup, html] = drawn['S-027'], other = drawn['S-027G'][2], trust = drawn['S-027R'][2].match(/<span[^>]*>Verified<\/span><span[^>]*>[^<]*<\/span>/)?.[0]
  const BADGE = /<span class="badge [^>]*>(?:(?!<\/i>).)*<\/i>[^<]*<\/span>/s
  for (const k of ['mad', 'bay', 'vel', 'tna', 'per']) {
    let page = html
    // no guard and no dock there, as in Guindy
    if (k === 'vel' || k === 'tna') for (const part of [['What you get', 'Floor size'], ['Similar spaces', 'Report this listing']]) page = page.replace(cut(page, ...part), () => cut(other, ...part).replaceAll('Guindy Commercial Space', nameOf(k)))
    page = forSpace(page, k).replace(`data-k="${k}"`, 'data-k="amb"')
    // not free yet: the calendar badge of the other space that is free later
    if (k === 'mad') page = page.replace(BADGE, other.match(BADGE)[0].replace(/From 1(&nbsp;| )Jan 2027/, 'From 15&nbsp;Jan')).replace(/<span[^>]*>Phone and email verified<\/span><span[^>]*>Property papers are not verified\.<\/span>/, trust)
    out[PAGE_OF[k]] = [`Space details, ${nameOf(k)}`, spaceGroup, page]
  }
  return out
}
