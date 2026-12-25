import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Motion: one space fills the screen at a time. Words roll past, photos drift and places change with a swipe.
const words = u => u.kinds.map(([t]) => u.t(t, 30, { h: 1, w: 7 })).join('')
export default {
  id: '36', slug: '36-motion', css,
  fonts: [['Big Shoulders Display', 'big-shoulders-display'], ['Figtree', 'figtree']],
  art: { icons: 'line', ill: 'line', stroke: 2.1, pal: mono('#1c0b06') },
  parts: { card: 'poster', nav: 'swipe', detail: 'tall', auth: 'plain', dash: 'number', welcome: 'photo' },
  home: u => `<div class="TP mv0"><div class="pad"><div class="hbar">${u.place(18)}${u.bell()}</div></div>
      <div class="mq0" aria-hidden="true"><div>${words(u)}${words(u)}</div></div>
      <div class="pad">${u.search()}</div></div>
    <div class="kdr">${u.kinds.map(([t, i, go], n) => `<div style="--n:${n}" data-go="${go}">${u.ic(i, 26)}${u.t(t, 14, { w: 6 })}</div>`).join('')}</div>
    ${u.guest ? '' : `<div class="pad">${u.vis()}</div>`}
    <div class="snp">${['amb', 'red', 'gui', 'mad'].map((k, i) => { const s = u.space(k); return `<div class="sc0" data-go="${s.go}" style="--n:${i}"><div class="bgp" style="background-image:${s.photo}"></div><div class="rl1">${u.t(`${i + 1} of 4`, 14, { w: 6 })}${u.save(k)}</div><div class="cpt">${u.t(s.ar, 30, { h: 1, w: 7 })}${u.t(`${s.n}, ${s.size} sq.&nbsp;ft.`, 16)}<div class="row sp">${u.t(s.r + ' / month', 18, { w: 6 })}${u.t(s.free, 15, { w: 6 })}</div></div></div>` }).join('')}</div>
    <div class="pad">${u.t('See all on the map', 17, { w: 6, cls: 'lk all', go: 'S-087' })}</div>`,
}
