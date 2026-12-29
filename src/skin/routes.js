// Taps and where they lead, per screen. A key is the visible label of the tapped element.
// "~text" matches a label that contains text; "@icon" matches an icon button.
// A value is a screen id, "<" (back), "home" (current home page), {back, tab, go, replace, login, reset, set, flow, draft},
// a function (st, el) => value, or {say} for a short message. null keeps the default behaviour (toggle, select).
import { pageOfArea, pageOfKind } from '../flow/results.js'

const say = text => ({ say: text })
const login = { login: 1 }
const repl = go => ({ go, replace: 1 })
const close = next => ({ back: 1, then: next })
// a guest logs in first and then goes on to the same page
const member = go => st => { if (!st.guest) return go; st.want = go; return 'S-017' }
const nothing = say('This is a sample. Nothing was sent.')

const social = { Google: login, Facebook: login }
// a tile or an area leads to its own results
const words = el => el.textContent.trim()
const toKind = (st, el) => pageOfKind(words(el))
const toArea = (st, el) => pageOfArea(words(el))
const kindPage = { Filters: 'S-025', '@search': 'S-020', '.rr': toKind }
const search = { '.hl-x': 'S-025', '~first': 'S-026', Map: 'S-087', 'Clear all': repl('S-022b'), '.hm-f.on': repl('S-022b'), '.hm-f': 'S-025', '.hm-s': 'S-020' }
const details = (send, visit) => ({ '@share': 'S-029', 'Send enquiry': member(send), 'Request a visit': member(visit), 'Report this listing': 'S-030', '@chat': member('S-094'), '@msg': member('S-094'), '@phone': st => (st.guest ? 'S-017' : say('Calling the partner.')) })
const actTabs = { Saved: { tab: 'S-053' }, Enquiries: { tab: 'S-054' }, Visits: { tab: 'S-055' }, '@chat': 'S-093', '@msg': 'S-093' }
const hostTabs = { Enquiries: { tab: 'P-056' }, Visits: { tab: 'P-068' }, '@chat': 'P-102', '@msg': 'P-102' }
const visitDetails = place => ({ Reschedule: 'S-045', 'Cancel visit': 'S-049', 'Cancel request': 'S-049', Directions: say(`Opening directions to ${place}.`), Copy: say('Address copied.'), '@chat': 'S-094', '@msg': 'S-094', '@phone': say('Calling the partner.'), '~sq. ft.': place === 'Guindy Commercial Space' ? 'S-027G' : 'S-027' })
const step = next => ({ '~Next:': next, 'Save and exit': { draft: 1 } })
const listing = id => ({ '@dots': 'P-023', 'Edit listing': 'P-050', '~Availability': 'P-052', Performance: 'P-101', 'Preview as seeker': 'P-042', 'Update availability': 'P-052', Pause: 'P-053', 'Fix and resubmit': 'P-048', 'Resume listing': repl('P-046') })
const myListings = {
  '~Padi Cold Room': 'P-047', '~Ambattur Warehouse': 'P-046', '~Avadi Industrial Shed': 'P-054', '~Guindy Office Floor': 'P-045', '~Red Hills Yard': 'P-025', '~Madhavaram Open Yard': 'P-049',
  'Fix now': 'P-048', 'Resume listing': repl('P-046'), 'Resume draft': 'P-025', 'Add Space': 'P-028',
  All: { tab: 'P-022' }, Draft: { tab: 'P-024' }, Live: 'P-046', 'Needs changes': 'P-047', 'In review': 'P-045', Paused: 'P-054', Rejected: 'P-049',
}
const outcome = { 'Came, interested': 'P-070', 'Came, not sure': 'P-070b', 'Not interested': 'P-070c', 'Didn’t come': 'P-071' }
const person = { '@chat': 'P-103', '@msg': 'P-103', '@phone': say('Calling the seeker.') }

export const R = {
  // ---------------- Spacely
  'S-002': { 'Browse spaces': { tab: 'S-014', set: { guest: 1 } }, 'Log in': 'S-003', 'Sign up': 'S-005' },
  'S-003': { 'Log in': login, 'Forgot password?': 'S-011', 'Sign up': 'S-005', ...social },
  'S-004': { 'Log in': login, 'Forgot password?': 'S-011', 'Sign up': 'S-005' },
  'S-005': { 'Sign up': { go: 'S-007', flow: 'signup' }, terms: 'S-067', 'privacy policy': 'S-068', ...social },
  'S-006': { 'Sign up': { go: 'S-007', flow: 'signup' }, terms: 'S-067', 'privacy policy': 'S-068' },
  'S-007': { 'Send a new code': 'newcode', Verify: repl('S-008'), 'Use another way': 'S-011', '.sq': repl('S-008') },
  'S-008': { Continue: st => (st.flow === 'reset' ? 'S-012' : login) },
  'S-009': { Verify: repl('S-008'), 'Send a new code': repl('S-007'), '.sq': repl('S-008') },
  'S-010': { 'Send a new code': repl('S-007'), 'Use another way': 'S-011' },
  'S-011': { 'Send code': { go: 'S-007', flow: 'reset' } },
  'S-012': { 'Save password': { reset: 'S-013' } },
  'S-013': { 'Log in': login, 'Forgot password?': 'S-011', 'Sign up': 'S-005', ...social },
  'S-015': { 'Log in': 'S-003', 'Sign up': 'S-005' },
  'S-016': { 'Log in': 'S-003', 'Sign up': 'S-005', '~Language': 'S-065', 'Help and support': 'S-066', 'Terms and conditions': 'S-067', 'Privacy policy': 'S-068' },
  'S-017': { 'Log in': 'S-003', 'Sign up': 'S-005', 'Keep browsing': '<' },
  'S-019': { 'Use my current location': 'S-077', '.li': 'home', '.pin': 'home' },
  'S-020': { '.srch': repl('S-021'), '.ws': repl('S-021'), '.hm-s': repl('S-021'), '.rr': toKind, '.ch': toArea, 'Ambattur warehouse 1,500+ sq. ft.': 'S-022A', '~Cold storage near': 'S-022R', '~Guindy commercial': 'S-022G', Clear: (st, el) => { el.closest('.scroll')?.querySelectorAll('.li,.row').forEach(r => /Ambattur warehouse|near Red Hills|Guindy commercial/.test(r.innerText) && !/Popular/.test(r.innerText) && r.remove()); return 'done' } },
  'S-021': { '~See all results': 'S-022', '~Ambattur Cold Room': 'S-027C', '~Ambattur Warehouse': 'S-027', '~Ambattur': 'S-022A' },
  'S-022': search, 'S-022L': search, 'S-022S': search, 'S-022b': search,
  'S-023': kindPage, 'S-023C': kindPage, 'S-023O': kindPage, 'S-023P': kindPage, 'S-023I': kindPage, 'S-023M': kindPage,
  'S-022A': search, 'S-022G': search, 'S-022R': search, 'S-022P': search, 'S-022M': search, 'S-024O': search,
  'S-024': { ...search, 'Clear filters': repl('S-022b'), 'Search all of Chennai': repl('S-022') },
  'S-025': { '~Show': '<', Clear: close(repl('S-022b')), 'Clear all': close(repl('S-022b')) },
  'S-026': { 'Best match': '<', 'Lowest rent': close(repl('S-022L')), 'Largest space': close(repl('S-022S')), 'Available soonest': '<' },
  'S-027': details('S-034', 'S-042'), 'S-027G': details('S-089', 'S-091'), 'S-027R': details('S-090', 'S-092'),
  'S-027S': { ...details('S-034', 'S-042'), View: { tab: 'S-053' } }, 'S-031': details('S-034', 'S-042'), 'S-027M': details('S-034', 'S-042'), 'S-027C': details('S-034', 'S-042'), 'S-027O': details('S-034', 'S-042'), 'S-027K': details('S-034', 'S-042'), 'S-027I': details('S-034', 'S-042'),
  'S-029': { WhatsApp: close(say('Opening WhatsApp.')), 'Copy link': close(say('Link copied.')), Email: close(say('Opening your email app.')), Message: close(say('Opening messages.')), More: '<' },
  'S-030': { 'Send report': repl('S-031') },
  'S-032': { '~Visit confirmed for': 'S-048G', '~Arjun K. replied': 'S-041', '~Your enquiry was sent': 'S-037', '~dropped its rent': 'S-027R', '~Ravi S. suggested': 'S-046', 'Mark all read': 'read' },
  'S-033': { 'Browse spaces': 'home' },
  'S-034': { 'Send enquiry': repl('S-036'), '~Jan 2027': 'S-074' }, 'S-035': { 'Send enquiry': repl('S-036'), '~Jan 2027': 'S-074' },
  'S-089': { 'Send enquiry': repl('S-036'), '~Jan 2027': 'S-074' }, 'S-090': { 'Send enquiry': repl('S-036'), '~Jan 2027': 'S-074' },
  'S-036': { 'Request a visit': repl('S-042'), 'Go to Activity': { tab: 'S-054' } },
  'S-037': { 'Remind Arjun': repl('S-038'), 'Cancel enquiry': 'S-039', '~Ambattur Warehouse': 'S-027', '@chat': 'S-094', '@msg': 'S-094' },
  'S-038': { 'Remind Arjun': say('Arjun already has your reminder.'), 'Cancel enquiry': 'S-039', '~Ambattur Warehouse': 'S-027', '@chat': 'S-094', '@msg': 'S-094' },
  'S-039': { 'Cancel enquiry': close(repl('S-040')), 'Keep enquiry': '<' },
  'S-040': { 'Send a new enquiry': 'S-034', '~Ambattur Warehouse': 'S-027' },
  'S-041': { 'Request a visit': 'S-042', Chat: 'S-094', Call: say('Calling Arjun K.'), '~Ambattur Warehouse': 'S-027' },
  'S-042': { '~Request ': repl('S-043') }, 'S-091': { '~Request ': repl('S-043') }, 'S-092': { '~Request ': repl('S-043') },
  'S-043': { 'View visit': repl('S-044'), 'Go to Activity': { tab: 'S-055' } },
  'S-044': visitDetails('Ambattur Warehouse'), 'S-044b': visitDetails('Ambattur Warehouse'), 'S-048': visitDetails('Ambattur Warehouse'), 'S-048b': visitDetails('Ambattur Warehouse'), 'S-048G': visitDetails('Guindy Commercial Space'),
  'S-045': { '~Ask for': close(repl('S-044b')) },
  'S-046': { '~Accept Thu': 'S-047', 'Pick another time': 'S-045', '~Ambattur Warehouse': 'S-027', '@chat': 'S-094', '@msg': 'S-094' },
  'S-047': { '~Accept Thu': close(repl('S-048b')), 'Pick another time': close('S-045') },
  'S-049': { 'Cancel visit': close(repl('S-051')), 'Reschedule instead': close('S-045'), 'Keep visit': '<' },
  'S-050': { 'Request another time': 'S-042', 'See similar spaces': 'S-022' },
  'S-051': { 'Request a new visit': 'S-042', '~Ambattur Warehouse': 'S-027' },
  'S-052': { 'Still interested': 'S-034', 'Not for me': 'S-022', 'See similar spaces': 'S-022' },
  'S-053': actTabs,
  'S-054': { ...actTabs, 'Read reply': 'S-041', 'See visit': 'S-048G', 'See new time': 'S-046', '~Ambattur Warehouse': 'S-041', '~Guindy Commercial': 'S-048G', '~Red Hills Cold': 'S-046' },
  'S-055': { ...actTabs, '~Past ': { tab: 'S-056' }, Accept: 'S-047', Directions: say('Opening directions to Guindy Commercial Space.'), '~Ambattur Warehouse': 'S-044', '~Guindy Commercial': 'S-048G', '~Red Hills Cold': 'S-046' },
  'S-056': { ...actTabs, '~Upcoming ': { tab: 'S-055' }, 'Rate the visit': 'S-052', '~Oragadam': 'S-052', '~Velachery': 'S-051' },
  'S-057': { ...actTabs, 'Browse spaces': 'home' }, 'S-058': { ...actTabs, 'Browse spaces': 'home' }, 'S-059': { ...actTabs, 'Browse spaces': 'home' },
  'S-060': { 'Personal information': 'S-062', 'Recently viewed': 'S-088', 'Change password': 'S-063', 'Notification settings': 'S-064', '~Language': 'S-065', 'Help and support': 'S-066', 'Terms and conditions': 'S-067', 'Privacy policy': 'S-068', 'Log out': 'S-061', 'Delete account': 'S-079', '~Have space to share?': { partner: 1 }, '.av': 'S-062' },
  'S-061': { 'Log out': { reset: 'S-002' }, 'Stay logged in': '<' },
  'S-062': { 'Save changes': repl('S-073'), 'Change photo': say('Opening your photos.'), '@camera': say('Opening your photos.') },
  'S-063': { 'Save password': close(say('Password saved.')), 'Forgot password?': 'S-011' },
  'S-065': { Save: close(say('Language saved.')) },
  'S-066': { '~?': 'faq', '~Chat with support': nothing, '~Email support': say('Opening your email app.') },
  'S-070': { 'Try again': 'home', 'See saved spaces': { tab: 'S-053' } }, 'S-071': { 'Try again': 'home' },
  'S-072': { Retry: repl('S-073'), 'Save changes': repl('S-073') },
  'S-074': { '~Choose': '<' }, 'S-075': { '~Use': '<' }, 'S-076': { '.r': '<' },
  'S-077': { 'Allow while using the app': 'home', 'Allow once': 'home', 'Don’t allow': '<' },
  'S-078': { 'Try again': close(repl('S-036')), Close: '<' },
  'S-079': { 'Delete account': { reset: 'S-002' }, 'Keep account': '<' },
  'S-081': { 'Send code': { go: 'S-007', flow: 'signup' }, 'Use email instead': 'S-005' },
  'S-082': { 'Save and continue': 'S-083', Skip: 'S-083' },
  'S-083': { 'Use my location': { tab: 'S-018' }, 'Choose an area': 'S-019' }, 'S-084': { 'Open Settings': { tab: 'S-018' }, 'Choose an area': 'S-019' },
  'S-086': { 'Log in': 'S-003', 'Browse as guest': { tab: 'S-014', set: { guest: 1 } } },
  'S-087': { ...search, List: repl('S-022'), '~₹20,000': 'S-027', '~₹18,000': 'S-027R', '~₹35,000': 'S-027G', '~₹30,000': 'S-027M', '~₹9,500': 'S-027C', '~₹27,000': 'S-027O', '~₹12,000': 'S-027K', '~₹42,000': 'S-027I', '@target': 'S-077', '@locf': 'S-077' },
  'S-088': { Clear: 'S-022' },
  'S-093': { '~Arjun K.': 'S-094', '~Meena R.': 'S-094', '~Ravi S.': 'S-094' },
  'S-094': { 'See visit': 'S-044', 'Reschedule visit': 'S-045', 'Share my requirement': nothing, 'Ask about rent': nothing, '@phone': say('Calling Arjun K.'), '@send': nothing },
  'S-095': { 'Save changes': close(repl('S-073')), 'Leave anyway': close('<'), 'Keep editing': '<' },
  // ---------------- Spacely Partner
  'P-002': { 'Sign up': 'P-012', 'Log in': 'P-003' },
  'P-003': { 'Log in': login, 'Forgot password?': 'P-005', 'Sign up': 'P-012', ...social }, 'P-004': { 'Log in': login, 'Forgot password?': 'P-005', 'Sign up': 'P-012' },
  'P-005': { 'Send code': { go: 'P-006', flow: 'reset' } },
  'P-006': { 'Send a new code': 'newcode', Verify: repl('P-007'), '.sq': repl('P-007'), 'Use another way': 'P-005' }, 'P-007': { 'Set new password': 'P-010' },
  'P-008': { Verify: repl('P-007'), '.sq': repl('P-007'), 'Send a new code': repl('P-006') }, 'P-009': { 'Send a new code': repl('P-006'), 'Use another way': 'P-005' },
  'P-010': { 'Save password': { reset: 'P-011' } }, 'P-011': { 'Log in': login, 'Forgot password?': 'P-005', 'Sign up': 'P-012', ...social },
  'P-012': { '~Next:': 'P-014', 'Log in': 'P-003' }, 'P-014': { '~Next:': 'P-015' }, 'P-015': { 'Finish sign-up': 'P-016' },
  'P-016': { 'Add your first space': { login: 1, set: { first: 1 }, then: 'P-018' }, 'Go to dashboard': { login: 1, set: { first: 1 } } },
  'P-017': { 'Add your first space': 'P-018', '@bell': 'P-021', '@chat': 'P-102', '@msg': 'P-102', '.av': 'P-073' },
  'P-018': { 'Start listing': repl('P-028') },
  'P-019': { '@bell': 'P-020', '@chat': 'P-102', '@msg': 'P-102', '.av': 'P-073', '~Priya wants': 'P-062', '~still free?': 'P-051', '~Padi Cold Room': 'P-048', 'See more': 'P-101', 'Add Space': 'P-028' },
  'P-020': { '~Priya Sharma asked': 'P-062', '~from Karthik': 'P-059K', '~still available?': 'P-051', '~Padi Cold Room': 'P-047', '~You confirmed': 'P-065', '~is live': 'P-046', 'Mark all read': 'read' },
  'P-022': myListings, 'P-024': { ...myListings, 'Resume draft': 'P-025' }, 'P-026': myListings,
  'P-023': { 'Edit listing': close('P-050'), 'Update availability': close('P-052'), 'Preview as seeker': close('P-042'), 'Share link': close(say('Link copied.')), 'Pause listing': close('P-053'), 'Delete listing': close('P-055') },
  'P-025': { 'Continue at step 4': close('P-031'), 'Start a new listing': close('P-028') },
  'P-027': { 'How listing works': 'P-018', 'Add Space': 'P-018' },
  'P-028': step('P-029'), 'P-029': step('P-030'), 'P-030': step('P-031'), 'P-031': step('P-033'), 'P-032': step('P-033'), 'P-033': step('P-034'),
  'P-034': { ...step('P-040'), 'Choose photos': 'P-035' },
  'P-035': { '~Take a photo': close(repl('P-036')), '~Choose from': close(repl('P-036')), '~photo': close(repl('P-036')), Cancel: '<' },
  'P-036': { 'Allow full access': close(repl('P-037')), 'Limit access': close(repl('P-037')), 'Don’t allow': close(repl('P-039')) },
  'P-037': { ...step('P-040'), '~Add': 'P-035' }, 'P-038': { ...step('P-040'), Retry: repl('P-037') }, 'P-039': { ...step('P-040'), 'Open Settings': repl('P-037'), 'Not now': repl('P-034') },
  'P-040': step('P-041'),
  'P-041': { 'Submit for review': repl('P-044'), 'Save and exit': { draft: 1 }, 'Preview as seeker': 'P-042', '~PropertyW': 'P-028', '~Property': 'P-028', '~Location': 'P-029', '~Area and': 'P-030', '~Rent': 'P-031', '~Facilities': 'P-033', '~Ownership': 'P-040' },
  'P-042': { Close: '<', '~ of ': null },
  'P-043': { Open: { tab: 'P-026' } },
  'P-044': { 'View listing': { go: 'P-045A', replace: 1, set: { first: 0 } }, 'Back to Listings': { tab: 'P-022', set: { first: 0 } } },
  'P-045': listing(), 'P-045A': listing(), 'P-046': listing(), 'P-047': listing(), 'P-054': listing(), 'P-088': { 'Boost this space': 'P-090', 'View listing': repl('P-046') },
  'P-048': { 'Resubmit for review': repl('P-044'), 'Upload new letter': say('Letter added.') },
  'P-049': { 'Contact support': 'P-082', 'Delete listing': 'P-055', '@dots': 'P-023' },
  'P-050': { 'Save changes': close(say('Changes saved.')), '~Location': 'P-029', '~Facilities': 'P-033', '~Photos': 'P-037', '~Ownership': 'P-040' },
  'P-051': { 'Yes, still available': repl('P-046'), 'Update area': repl('P-052'), 'It’s taken': repl('P-054') },
  'P-052': { Save: close(say('Availability saved.')) },
  'P-053': { 'Pause listing': close(repl('P-054')), 'Keep live': '<' }, 'P-055': { 'Delete listing': { tab: 'P-022' }, 'Keep listing': '<' },
  'P-056': { ...hostTabs, '~To answer ': null, '~In progress ': { tab: 'P-057' }, '~Closed ': { tab: 'P-058' }, 'Answer visit': 'P-062', 'Reply in chat': 'P-103', '~Priya Sharma': 'P-059', '~Karthik R.': 'P-059K' },
  'P-057': { ...hostTabs, '~To answer ': { tab: 'P-056' }, '~In progress ': null, '~Closed ': { tab: 'P-058' }, Chat: 'P-103', 'Record outcome': 'P-069', '~Divya M.': 'P-103', '~Imran K.': 'P-069' },
  'P-058': { ...hostTabs, '~To answer ': { tab: 'P-056' }, '~In progress ': { tab: 'P-057' }, '~Closed ': null, '~Rahul P.': 'P-071' },
  'P-059': { ...person, 'Answer visit': 'P-062', 'Not suitable': 'P-060' }, 'P-059K': { ...person, 'Reply in chat': 'P-103', 'Not suitable': 'P-060' },
  'P-060': { 'Mark not suitable': close({ tab: 'P-058' }), Cancel: '<' }, 'P-061': { ...hostTabs, 'View listings': { tab: 'P-027' } },
  'P-062': { ...person, '~Confirm visit': repl('P-066'), 'Suggest new time': 'P-063', Decline: 'P-064', '~Ambattur Warehouse': 'P-046' },
  'P-063': { '~Suggest ': { tab: 'P-068' } }, 'P-064': { 'Decline visit': { tab: 'P-068' }, 'Keep visit': '<' },
  'P-065': { ...person, 'Add to calendar': say('Visit added to your calendar.'), Reschedule: 'P-063', 'Cancel visit': 'P-067', '~Ambattur Warehouse': 'P-046' },
  'P-066': { ...person, Undo: repl('P-062'), 'Add to calendar': say('Visit added to your calendar.'), Reschedule: 'P-063', 'Cancel visit': 'P-067', '~Ambattur Warehouse': 'P-046' },
  'P-067': { 'Cancel visit': { tab: 'P-068' }, 'Reschedule instead': close('P-063') },
  'P-068': { ...hostTabs, '~Past ': { tab: 'P-069' }, 'Confirm visit': 'P-062', Chat: 'P-103', '~Divya M.': 'P-103', '~Priya Sharma': 'P-062' },
  'P-069': { ...hostTabs, '~Upcoming ': { tab: 'P-068' }, ...outcome, Message: 'P-103', '~Rahul P.': 'P-071' },
  'P-070': { 'Add a private note': say('Notes are not part of this sample.'), 'Message Imran': 'P-103', '~Ambattur Warehouse': 'P-046' }, 'P-070b': { 'Add a private note': say('Notes are not part of this sample.'), 'Message Imran': 'P-103', '~Ambattur Warehouse': 'P-046' }, 'P-070c': { 'Add a private note': say('Notes are not part of this sample.'), 'Message Imran': 'P-103', '~Ambattur Warehouse': 'P-046' },
  'P-071': { 'Offer a new time': 'P-063', 'Message Rahul': 'P-103', '~Ambattur Warehouse': 'P-046' }, 'P-072': { ...hostTabs, 'View enquiries': { tab: 'P-056' } },
  'P-073': { 'Edit profile': 'P-075', '.av': 'P-075', 'Business information': 'P-076', '~Checks': 'P-077', 'Boosts and plans': 'P-089', 'Purchase history': 'P-097', 'Notification settings': 'P-080', 'Change password': 'P-079', '~Language': 'P-081', 'Help and support': 'P-082', 'Terms and conditions': 'P-083', 'Privacy policy': 'P-084', 'Log out': 'P-074' },
  'P-074': { 'Log out': { reset: 'P-002' }, 'Stay logged in': '<' },
  'P-075': { 'Save changes': close(say('Changes saved.')), 'Change photo': say('Opening your photos.'), '@camera': say('Opening your photos.') }, 'P-076': { 'Save changes': close(say('Changes saved.')) },
  'P-077': { '~Get the “Verified” label': 'P-098', 'Upload ID document': 'P-078' }, 'P-078': { 'Submit for checking': repl('P-099') },
  'P-079': { 'Save password': close(say('Password saved.')), 'Forgot password?': 'P-005' }, 'P-081': { Save: close(say('Language saved.')) },
  'P-082': { '~?': 'faq', '~Chat with support': nothing, '~Email support': say('Opening your email app.') },
  'P-086': { 'Try again': 'home' }, 'P-087': { 'Try again': 'home', 'Contact support': 'P-082' },
  'P-089': { 'Boost a space': 'P-090', 'Get verified': 'P-098' }, 'P-090': { 'Review and pay': 'P-091', Change: { tab: 'P-022' } },
  'P-091': { '~Pay ₹': repl('P-092') }, 'P-093': { 'See my boost': repl('P-095'), 'Download receipt': say('Receipt saved.') }, 'P-094': { 'Try again': repl('P-092'), 'Pay another way': repl('P-091') },
  'P-095': { 'Add more days': 'P-090' }, 'P-096': { 'Boost again': 'P-090', 'See the results': 'P-101' },
  'P-097': { Receipt: say('Receipt saved.'), 'Download all receipts': say('Receipts saved.') },
  'P-098': { '~Start the check': 'P-091', Change: { tab: 'P-022' } }, 'P-099': { 'Back to listing': repl('P-046'), 'See what I sent': 'P-077' }, 'P-100': { 'Upload new letter': 'P-078', 'Contact support': 'P-082' },
  'P-101': { '~Add more photos': 'P-037' },
  'P-102': { '~Priya Sharma': 'P-103', '~Karthik R.': 'P-103', '~Divya M.': 'P-103', '~Imran K.': 'P-103' },
  'P-103': { Answer: 'P-062', '~Confirm Tue': repl('P-066'), 'Suggest new time': 'P-063', 'Send photos': say('Opening your photos.'), '@phone': say('Calling Priya Sharma.'), '@send': nothing },
}
const partner = { '@chat': 'S-094', '@msg': 'S-094', '@phone': say('Calling the partner.') }
for (const id of ['S-037', 'S-038', 'S-046', 'S-051', 'S-052']) R[id] = { ...partner, ...R[id] }
R['S-072'] = { ...R['S-062'], ...R['S-072'] }
R['S-073'] = R['S-062']
// the preview shows the page, its buttons belong to the seeker
const preview = say('Seekers use this. You are looking at a preview.')
R['P-042'] = { ...R['P-042'], '@share': preview, '@heart': preview, '@chat': preview, '@msg': preview, '@phone': preview, 'Request a visit': preview, 'Report this listing': preview }
R['P-029']['.rd'] = say('Pin moved to your location.')
R['P-078']['.rd'] = say('File removed.')
R['P-085'] = R['P-019']
R['P-043'] = { ...R['P-019'], ...R['P-043'] }

/** Tab bar targets. */
export const TABS = {
  s: { Home: st => (st.guest ? 'S-014' : 'S-018'), Activity: st => (st.guest ? 'S-015' : 'S-053'), Account: st => (st.guest ? 'S-016' : 'S-060') },
  p: { Home: st => (st.first ? 'P-017' : 'P-019'), Listings: st => (st.first ? 'P-027' : 'P-022'), Activity: st => (st.first ? 'P-061' : 'P-056') },
}
/** Screens that move on by themselves. */
export const AUTO = { 'S-038': { after: 2600, to: repl('S-037') }, 'S-073': { after: 2200, to: '<' }, 'S-085': { after: 2600, to: 'home' }, 'P-066': { after: 2600, to: repl('P-065') }, 'P-092': { after: 1500, to: repl('P-093') }, 'P-043': { after: 3500, to: 'home' } }
export const FAQ = {
  'How do I contact a partner?': 'Open a space and tap Send enquiry. The partner’s reply appears in Activity and in Chats.',
  'Is there a fee for seekers?': 'No. Searching, enquiring and visiting are free for seekers.',
  'How do visits work?': 'Pick a day and time. The partner confirms, and you then get the full address.',
  'How do I report a listing?': 'Open the space, scroll down and tap Report this listing.',
  'How long does listing review take?': 'We tell you as soon as your listing is live or needs changes.',
  'Why do I confirm availability?': 'Seekers should only see spaces that are really free. Confirming keeps your listing live.',
  'How do seekers contact me?': 'Seekers send an enquiry from your listing. You can then chat, call or answer a visit request.',
  'What does Boosted mean?': 'Boosted listings show near the top of results for the days you pay for.',
}
