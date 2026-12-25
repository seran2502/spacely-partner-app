import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Corporate: two sober columns, tables, and a path on every page that shows where you are.
export default {
  id: '38', slug: '38-corporate', css,
  fonts: [['Source Sans 3', 'source-sans-3']],
  art: { icons: 'line', ill: 'line', stroke: 1.8, pal: mono('#12304f') },
  parts: { card: 'spec', nav: 'crumb', detail: 'inset', auth: 'plain', dash: 'board', welcome: 'photo', sect: 'box' },
  home: u => `<div class="TP crp"><div class="pad"><div class="hbar">${u.logo(24)}${u.bell()}</div>${u.t('Warehouse and commercial space in Chennai', 24, { h: 1, w: 7, cls: 'ttl' })}${u.search()}</div></div>
    <div class="pad"><div class="cl2"><div>${u.t('Type of space', 14, { w: 6, c: 'c2', cls: 'hh' })}${u.kinds.map(([t, , go]) => u.t(t, 16, { w: 6, cls: 'lk', go })).join('')}</div>
        <div>${u.t('Area', 14, { w: 6, c: 'c2', cls: 'hh' })}${['amb', 'red', 'gui', 'mad', 'ora'].map(k => { const s = u.space(k); return `<div class="ar0" data-go="${s.go}">${u.t(s.ar, 16, { w: 6, cls: 'lk' })}${u.t(s.near, 14, { c: 'c2' })}</div>` }).join('')}${u.t('Open the map', 16, { w: 6, cls: 'lk', go: 'S-087' })}</div></div>
      ${u.vis()}
      ${u.head('Spaces near Ambattur', 'See all', 'S-022', 20)}
      <div class="tbc"><div class="h">${['Space', 'Free', 'Rent / month'].map(t => u.t(t, 13, { w: 6, c: 'c2' })).join('')}</div>${['amb', 'red', 'bay', 'gui', 'mad'].map(k => { const s = u.space(k); return `<div data-go="${s.go}"><span class="col">${u.t(s.n, 16, { w: 6 })}${u.t(`${s.size} sq.&nbsp;ft.`, 14, { c: 'c2' })}</span>${u.t(s.free.replace('Free from ', '').replace('Free now', 'Now'), 15)}${u.t(s.r, 16, { h: 1 })}</div>` }).join('')}</div>
      ${u.head('Look inside', '', '', 20)}<div class="hm-ls">${u.near({}, ['amb', 'red'])}</div></div>`,
}
