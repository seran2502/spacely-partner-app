import css from './theme.css?inline'

// Modular: equal blocks on one grid, each with its own job, like the workspace of an online tool.
const mod = (u, cls, title, body, go = '', icon = '') => `<section class="md0 ${cls}" ${go ? `data-go="${go}"` : ''}><header>${icon ? u.ic(icon, 18) : ''}${u.t(title, 14, { w: 6, c: 'c2' })}</header>${body}</section>`
export default {
  id: '37', slug: '37-modular', css,
  fonts: [['Geist', 'geist']],
  art: { icons: 'line', ill: 'line', stroke: 1.8, pal: { k1: '#1c1b19', k2: '#5c5852', k3: '#a29d94', k4: '#d9d5cd', k5: '#efede8', k6: '#ffffff', a1: '#e8773a', a2: '#bf5418', a3: '#fbdcc8', r1: '#d64545', r2: '#ab2d2d', r3: '#f6cfcf' } },
  parts: { card: 'row', nav: 'tabs', detail: 'inset', auth: 'plain', dash: 'bento', welcome: 'icons', sect: 'box' },
  home: u => {
    const a = u.space('amb')
    return `<div class="pad"><div class="hbar">${u.t('Find your space', 24, { h: 1, w: 7 })}${u.bell()}</div><div class="mdg">
      ${mod(u, 'w2', 'Search', u.search(), '', 'search')}
      ${mod(u, '', 'Area', `<div>${u.t('Ambattur', 20, { h: 1 })}${u.t('Chennai', 14, { c: 'c2' })}</div>`, 'S-019', 'pin')}
      ${mod(u, 'mm', 'Map', u.map(150, ['amb']), 'S-087', 'map')}
      ${mod(u, 'w2', 'Type', `<div class="tg0">${u.kinds.map(([t, i, go]) => `<span data-go="${go}">${u.ic(i, 20)}${u.t(t, 15, { w: 5 })}</span>`).join('')}</div>`, '', 'grid')}
      ${mod(u, 'ph1', 'Closest', `<div>${u.t(a.n, 17, { h: 1 })}${u.t(a.r, 15, { w: 6 })}</div>`, a.go).replace('class="md0 ph1"', `class="md0 ph1" style="background-image:linear-gradient(180deg,rgba(20,18,15,.6),rgba(20,18,15,0) 40%,rgba(20,18,15,.86)),${a.photo}"`)}
      ${u.guest ? mod(u, 'ac', 'Your account', `<div>${u.t('Log in to save spaces', 17, { h: 1 })}</div>`, 'S-003', 'user') : mod(u, 'ac', 'Next visit', `<div>${u.t('Wed 23 Dec', 20, { h: 1 })}${u.t('2:00&nbsp;PM, Guindy', 14)}</div>`, 'S-048G', 'cal')}
      ${mod(u, 'w2', 'Near you', `<div class="hm-ls">${u.near()}</div>`, '', 'list')}</div></div>`
  },
}
