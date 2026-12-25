import css from './theme.css?inline'

// Light: daylight white, thin lines and tidy lists, like a good to-do app.
export default {
  id: '43', slug: '43-light', css,
  fonts: [['Wix Madefor Text', 'wix-madefor-text']],
  art: { icons: 'line', ill: 'line', stroke: 1.6, pal: { k1: '#2b2f38', k2: '#6a7080', k3: '#a9aebb', k4: '#dcdfe6', k5: '#f2f3f6', k6: '#ffffff', a1: '#ff9d8a', a2: '#e4705a', a3: '#ffe2dc', r1: '#d94a5c', r2: '#ad2f40', r3: '#f7d0d5' } },
  parts: { card: 'row', nav: 'text', detail: 'inset', auth: 'plain', dash: 'agenda', welcome: 'icons' },
  home: u => {
    const item = (t, s, go, on, r = '') => `<div class="it0" data-go="${go}"><i class="${on ? 'on' : ''}">${on ? u.ic('check', 16, 3) : ''}</i><span class="col f1">${u.t(t, 16, { w: on ? 4 : 6, c: on ? 'c2' : '' })}${u.t(s, 14, { c: 'c2' })}</span>${r ? u.t(r, 14, { c: 'c2' }) : ''}</div>`
    return `<div class="pad"><div class="hbar">${u.place(16)}${u.bell()}</div>
      ${u.t('Monday', 30, { h: 1, w: 7, cls: 'ttl' })}${u.t('21 December', 16, { c: 'c2', cls: 'sub' })}
      ${u.search()}
      ${u.head(u.guest ? 'Start here' : 'This week', '', '', 18)}<div class="lst0">${u.guest ? item('Look at spaces near Ambattur', 'Closest first', 'S-022') + item('Log in', 'To save spaces and book visits', 'S-003') : item('Visit Guindy Commercial Space', 'With Meena, 2:00&nbsp;PM', 'S-048G', 0, 'Wed 23') + item('Look at spaces you saved', '3 spaces', 'S-053') + item('Send an enquiry', 'Sent', 'S-054', 1)}</div>
      ${u.head('Types', '', '', 18)}<div class="lst0">${u.kinds.map(([t, i, go]) => `<div class="it0 k" data-go="${go}">${u.ic(i, 22)}${u.t(t, 16, { cls: 'f1' })}${u.ic('right', 18)}</div>`).join('')}</div>
      ${u.head('Near you', 'Map', 'S-087', 18)}<div class="hm-ls">${u.near()}</div></div>`
  },
}
