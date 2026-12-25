import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Cyberpunk: a trading screen at night. The menu stands at the left, rents run down the right.
export default {
  id: '40', slug: '40-cyberpunk', css,
  fonts: [['Oxanium', 'oxanium']],
  art: { icons: 'line', ill: 'line', stroke: 1.8, pal: { ...mono('#fcee0a'), k3: '#8a8fa8', k4: '#3a3f57', k5: '#22263a', k6: '#10121d', a1: '#19e3ff', a2: '#0fa9c2', a3: '#123a48' } },
  parts: { card: 'line', nav: 'rail', detail: 'photo', auth: 'plain', dash: 'data', welcome: 'type' },
  home: u => {
    const rows = ['amb', 'red', 'bay', 'gui', 'mad', 'ora'].map(k => u.space(k)), per = s => +s.per.replace(/&nbsp;/g, ' ').match(/[\d.]+/)[0], most = Math.max(...rows.map(per))
    return `<div class="pad"><div class="hbar">${u.place(18)}${u.bell()}</div>
      ${u.search('Area, type or landmark')}
      <div class="hud" data-go="S-027"><div class="pic" style="background-image:${u.space('amb').photo}">${u.save('amb')}</div><div class="hx">${u.t('Closest, 1.2&nbsp;km', 13, { w: 6 })}${u.t('Ambattur Warehouse', 20, { h: 1 })}${u.t('₹20,000', 30, { h: 1, w: 7 })}${u.t('per month, free now', 14, { c: 'c2' })}</div></div>
      ${u.vis()}
      ${u.head('Rent per sq.&nbsp;ft.', 'Map', 'S-087', 18)}
      <div class="tck">${rows.map(s => `<div data-go="${s.go}"><span class="col">${u.t(s.ar, 15, { w: 6 })}${u.t(s.ty, 13, { c: 'c2' })}</span><i><b style="width:${((per(s) / most) * 100).toFixed(0)}%"></b></i>${u.t('₹' + per(s), 17, { h: 1 })}</div>`).join('')}</div>
      <div class="cmd">${u.kinds.map(([t, i, go]) => `<div data-go="${go}">${u.ic(i, 22)}${u.t(t, 14, { w: 6 })}</div>`).join('')}</div>
      ${u.head('Near you', 'See all', 'S-022', 18)}<div class="hm-ls">${u.near({}, ['amb', 'red', 'gui', 'mad'])}</div></div>`
  },
}
