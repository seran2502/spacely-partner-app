import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Swiss: one red, one very large number, everything on a strict grid.
export default {
  id: '02', slug: '02-swiss', css,
  fonts: [['Archivo', 'archivo']],
  art: { icons: 'line', ill: 'line', stroke: 2.25, pal: mono('#111111') },
  parts: { card: 'spec', nav: 'block', detail: 'photo', auth: 'plain', dash: 'number', welcome: 'type' },
  home: u => `<div class="TP pst pad">
      <div class="hbar">${u.place(16)}${u.bell()}</div>
      <div class="num0" data-go="S-022">${u.t('12', 90, { h: 1, w: 7 })}${u.t('spaces to rent<br>in Chennai', 24, { h: 1, w: 7 })}</div>
    </div>
    ${u.search()}
    <div class="grd">${u.kinds.map(([t, i, go]) => `<div data-go="${go}">${u.ic(i, 30)}${u.t(t, 15, { h: 1 })}</div>`).join('')}</div>
    <div class="pad">${u.vis()}${u.head('Near you', 'Map', 'S-087', 24)}<div class="hm-ls">${u.near()}</div></div>`,
}
