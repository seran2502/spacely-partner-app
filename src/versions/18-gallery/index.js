import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Gallery: a property magazine. One photo at a time, few words.
export default {
  id: '18', slug: '18-gallery', css,
  fonts: [['Marcellus', 'marcellus-400', '300 900'], ['Mulish', 'mulish']],
  art: { icons: 'line', ill: 'line', stroke: 1.4, pal: mono('#3b1f33') },
  parts: { card: 'photo', nav: 'line', detail: 'tall', auth: 'plain', dash: 'number', welcome: 'photo' },
  home: u => {
    const a = u.space('amb')
    return `<div class="cov" style="background-image:linear-gradient(180deg,rgba(35,16,30,.72),rgba(35,16,30,.05) 30%,rgba(35,16,30,0) 48%,rgba(35,16,30,.86)),${u.photo('warehouse')}">
        <div class="pad"><div class="hbar">${u.logo(22)}${u.bell()}</div></div>
        <div class="cp pad" data-go="${a.go}">${u.t('Near Ambattur', 14)}${u.t('Find your space', 30, { h: 1, w: 7 })}</div></div>
      <div class="pad"><div class="srw">${u.search()}</div>
      <div class="slide txt">${u.kinds.map(([t, , go]) => u.t(t, 17, { h: 1, go })).join('')}</div>
      ${u.vis()}
      <div class="gal">${['amb', 'red', 'gui'].map(k => { const s = u.space(k); return `<div data-go="${s.go}"><div class="pic" style="background-image:${s.photo}">${u.save(k)}</div>${u.t(s.n, 24, { h: 1 })}<div class="row sp">${u.t(`${s.ar}, ${s.size} sq.&nbsp;ft.`, 15, { c: 'c2' })}${u.t(s.r + ' / month', 15, { w: 6 })}</div></div>` }).join('')}</div>
      ${u.t('See all on the map', 16, { w: 6, cls: 'lk ml0', go: 'S-087' })}</div>`
  },
}
