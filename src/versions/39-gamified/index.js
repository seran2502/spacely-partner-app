import css from './theme.css?inline'

// Gamified: finding a space is a path with stops. Done stops are gold and the next one glows.
export default {
  id: '39', slug: '39-gamified', css,
  fonts: [['Baloo 2', 'baloo-2']],
  art: { icons: 'line', ill: 'flat', stroke: 2.5, pal: { k1: '#123a4f', k2: '#1b87a8', k3: '#7cc6da', k4: '#c9e9f1', k5: '#ecf8fb', k6: '#ffffff', a1: '#ffc933', a2: '#e59f00', a3: '#ffeeb3', r1: '#ff7043', r2: '#d84c20', r3: '#ffd3c4' } },
  parts: { card: 'box', nav: 'block', detail: 'inset', auth: 'art', dash: 'quest', welcome: 'art', sect: 'box' },
  home: u => {
    const steps = u.guest ? [['Log in', 'Save spaces as you look', 'user', 'S-003', 'now'], ['Save a space', 'Tap the heart', 'heart', 'S-022', ''], ['Send an enquiry', 'Ask the partner', 'send', 'S-022', ''], ['Visit the space', 'Pick a day', 'cal', 'S-022', '']]
      : [['Save a space', '3 saved', 'heart', 'S-053', 'done'], ['Send an enquiry', 'Sent', 'send', 'S-054', 'done'], ['Visit the space', 'Wed 23 Dec, 2:00&nbsp;PM', 'cal', 'S-048G', 'now'], ['Choose your space', 'After your visit', 'key', 'S-022', '']]
    const done = steps.filter(s => s[4] === 'done').length
    return `<div class="TP gm0"><div class="pad"><div class="hbar">${u.place(18)}${u.bell()}</div><div class="lvl">${u.t('Your path to a space', 24, { h: 1, w: 7 })}${u.t(`${done} of 4 done`, 15, { w: 6 })}<div class="seg0">${steps.map(s => `<i class="${s[4] === 'done' ? 'on' : ''}"></i>`).join('')}</div></div></div></div>
    <div class="map1"><svg viewBox="0 0 393 440" preserveAspectRatio="none" aria-hidden="true"><path d="M96 60C190 60 290 90 290 160S96 190 96 270s110 100 200 110" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round"/><path d="M96 60C190 60 290 90 290 160S96 190 96 270s110 100 200 110" fill="none" stroke="#7cc6da" stroke-width="5" stroke-dasharray="2 15" stroke-linecap="round"/></svg>
      ${steps.map(([t, s, i, go, st], n) => `<div class="stp1 p${n} ${st}" data-go="${go}"><i>${u.ic(st === 'done' ? 'check' : i, 32, 3)}</i><span>${u.t(t, 17, { h: 1 })}${u.t(s, 14, { c: 'c2' })}</span></div>`).join('')}</div>
    <div class="pad">${u.search()}<div class="tks">${u.kinds.map(([t, i, go]) => `<div data-go="${go}">${u.ill(i, 70, 54)}${u.t(t, 15, { w: 6 })}</div>`).join('')}</div>
      ${u.head('Near you', 'Map', 'S-087', 24)}<div class="hm-ls">${u.near()}</div></div>`
  },
}
