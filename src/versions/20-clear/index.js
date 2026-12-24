import css from './theme.css?inline'

// Clear: bigger text, strongest contrast and three plain choices.
export default {
  id: '20', slug: '20-clear', css,
  fonts: [['Atkinson Hyperlegible Next', 'atkinson-hyperlegible-next']],
  art: { icons: 'line', ill: 'flat', stroke: 2.5, pal: { k1: '#002d62', k2: '#2a5a94', k3: '#7fa3cc', k4: '#c6d8ec', k5: '#e6eef7', k6: '#ffffff', a1: '#ffe36e', a2: '#e0b800', a3: '#fff5c2', r1: '#d23b2e', r2: '#a3271c', r3: '#f6cfcb' } },
  parts: { card: 'box', nav: 'block', detail: 'photo', auth: 'plain', dash: 'focus', welcome: 'art' },
  home: u => `<div class="pad">
    <div class="hbar">${u.place(18)}${u.bell()}</div>
    ${u.t('What would you like to do?', 26, { h: 1, w: 7, cls: 'ttl' })}
    <div class="big3">
      <div class="p" data-go="S-020">${u.ic('search', 32)}<span>${u.t('Search for a space', 18, { h: 1 })}${u.t('By area, type or landmark', 15)}</span></div>
      <div data-go="S-087">${u.ic('map', 32)}<span>${u.t('See spaces on a map', 18, { h: 1 })}${u.t('Closest to you first', 15, { c: 'c2' })}</span></div>
      ${u.guest ? `<div data-go="S-003">${u.ic('user', 32)}<span>${u.t('Log in', 18, { h: 1 })}${u.t('To save spaces and book visits', 15, { c: 'c2' })}</span></div>` : `<div data-go="S-048G">${u.ic('cal', 32)}<span>${u.t('Your next visit', 18, { h: 1 })}${u.t('Wed 23 Dec, 2:00&nbsp;PM, Guindy', 15, { c: 'c2' })}</span></div>`}
    </div>
    ${u.head('Choose a type', '', '', 20)}<div class="typ">${u.kinds.map(([t, i, go]) => `<div data-go="${go}">${u.ic(i, 26)}${u.t(t, 16, { w: 6, cls: 'f1' })}${u.ic('right', 20)}</div>`).join('')}</div>
    ${u.head('Near you', 'See all', 'S-022', 20)}<div class="hm-ls">${u.near()}</div>
  </div>`,
}
