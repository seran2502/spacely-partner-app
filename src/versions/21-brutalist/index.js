import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Brutalist: a raw news page. Bare links, black rules, photos edge to edge, nothing decorated.
export default {
  id: '21', slug: '21-brutalist', css,
  fonts: [['Schibsted Grotesk', 'schibsted-grotesk']],
  art: { icons: 'line', ill: 'line', stroke: 2.4, pal: mono('#000000') },
  parts: { card: 'poster', nav: 'top', detail: 'photo', auth: 'plain', dash: 'number', welcome: 'type' },
  home: u => `<div class="pad"><div class="hbar">${u.place(16)}${u.bell()}</div>
      <div class="ttl">${u.t('Space for rent in Chennai', 30, { h: 1, w: 7 })}</div>
      <div class="lks">${u.kinds.map(([t, , go]) => u.t(t, 20, { w: 6, cls: 'lk', go })).join('')}${u.t('Map', 20, { w: 6, cls: 'lk', go: 'S-087' })}</div></div>
    ${u.search()}
    ${u.guest ? '' : `<div class="pad">${u.vis()}</div>`}
    <div class="feed">${u.near({}, ['amb', 'red', 'gui', 'mad'])}</div>`,
}
