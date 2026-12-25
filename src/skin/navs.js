// Navigation patterns for versions 21 to 45. Every version keeps the same three places (Home, Activity or
// Listings, Account or Activity); a pattern decides where they sit and how a person gets to them.
//   top, tabs     links or tabs under the status bar        drawer, full   a menu button that opens a panel or a page
//   crumb         links on top plus the path on deeper pages   hub         Home leads out, every other place leads back
//   dock          small floating bar                        rail           upright bar at the left edge
//   context       tabs plus the next useful action          swipe          slide sideways, dots show the place
export const TOP_NAVS = new Set(['top', 'tabs', 'crumb', 'drawer', 'full'])
const MENU_NAVS = new Set(['drawer', 'full'])

const LINKS = {
  s: [['Saved', 'S-053'], ['Enquiries', 'S-054'], ['Visits', 'S-055'], ['Chats', 'S-093'], ['Map', 'S-087']],
  guest: [['Map', 'S-087'], ['Log in', 'S-003'], ['Sign up', 'S-005']],
  p: [['Enquiries', 'P-056'], ['Visits', 'P-068'], ['Chats', 'P-102'], ['Insights', 'P-101'], ['Add Space', 'P-028']],
}
// The next useful step from each place.
const NEXT = {
  s: { Home: ['Search', 'search', 'S-020'], Activity: ['Map', 'map', 'S-087'], Account: ['Saved', 'heart', 'S-053'] },
  guest: { Home: ['Search', 'search', 'S-020'], Activity: ['Log in', 'user', 'S-003'], Account: ['Log in', 'user', 'S-003'] },
  p: { Home: ['Add Space', 'plus', 'P-028'], Listings: ['Add Space', 'plus', 'P-028'], Activity: ['Chats', 'chat', 'P-102'] },
}

/** Turns the neutral tab bar of a screen into the pattern of the version. */
export function navigate(root, kind, u, app, { section = '', guest = false } = {}) {
  const nav = root.querySelector('.nav.v16')
  const who = guest ? 'guest' : app
  if (kind === 'crumb') {
    const bar = root.querySelector(':scope>.ab')
    // a pinned strip under the bar leaves no room for the path
    if (bar && section && !(bar.nextElementSibling?.style.position === 'absolute' && bar.nextElementSibling.style.top)) {
      bar.classList.add('has-crumb'); bar.style.setProperty('padding-top', '80px', 'important')
      bar.insertAdjacentHTML('afterbegin', `<div class="crumb0">${u.t('Home', 13, { w: 6, go: app === 's' ? (guest ? 'S-014' : 'S-018') : 'P-019' })}${u.ic('right', 13, 2.4)}${u.t(section, 13, { c: 'c2' })}</div>`)
    }
  }
  if (!nav) return
  if (TOP_NAVS.has(kind)) root.classList.add('navtop')
  const here = nav.querySelector(':scope>.on')?.textContent.trim() || 'Home'
  if (MENU_NAVS.has(kind)) {
    nav.id = 'menu'
    nav.insertAdjacentHTML('beforebegin', `<div class="mbar"><span class="mb0" data-menu="open"><i>${u.ic('rows', 24, 2)}</i>${u.t('Menu', 15, { w: 6 })}</span>${u.t(here, 15, { c: 'c2' })}</div>`)
    nav.insertAdjacentHTML('afterbegin', `<section class="mh0">${u.logo(24)}<span class="mx0" data-menu="close">${u.ic('x', 24, 2)}</span></section>`)
    nav.insertAdjacentHTML('beforeend', `<section class="ml1">${LINKS[who].map(([t, go]) => u.t(t, 16, { w: 5, go })).join('')}</section>`)
  }
  if (kind === 'context') {
    const [label, icon, go] = NEXT[who][here] || NEXT[who].Home
    nav.insertAdjacentHTML('beforeend', `<span class="nx0 bgK" data-go="${go}">${u.ic(icon, 22, 2)}${u.t(label, 15, { w: 6 })}</span>`)
  }
  if (kind === 'swipe') nav.insertAdjacentHTML('beforeend', '<section class="dots0" aria-hidden="true"><i></i><i></i><i></i></section>')
}
