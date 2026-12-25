import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Bauhaus: circle, square and triangle in red, yellow and blue on an uneven grid. The menu fills the page.
const shapes = '<svg viewBox="0 0 353 250" width="100%" aria-hidden="true"><rect width="118" height="125" fill="#1f4fa3"/><path d="M118 125A118 125 0 0 0 0 0V125Z" fill="#f2b705"/><circle cx="235" cy="96" r="96" fill="#d7301f"/><path d="M0 125h118v125z" fill="#111"/><rect x="118" y="192" width="117" height="58" fill="#f2b705"/><path d="M353 250H235a118 118 0 0 1 118-118z" fill="#1f4fa3"/><path d="M235 0h118v96h-22A96 96 0 0 0 235 0" fill="#111"/><circle cx="235" cy="96" r="30" fill="#f1ede2"/></svg>'
export default {
  id: '29', slug: '29-bauhaus', css,
  fonts: [['Jost', 'jost']],
  art: { icons: 'line', ill: 'line', stroke: 2.4, pal: mono('#111111') },
  parts: { card: 'spec', nav: 'full', detail: 'photo', auth: 'plain', dash: 'mosaic', welcome: 'art' },
  welcome: () => `<div class="bh0">${shapes}</div>`,
  home: u => {
    const a = u.space('amb'), b = u.space('red'), c = u.space('gui')
    return `<div class="pad"><div class="hbar">${u.place(18)}${u.bell()}</div>
      <div class="cmp">${u.t('find<br>your<br>space', 30, { h: 1, w: 7 })}<i class="c1"></i><i class="c2x"></i><i class="c3x"></i></div>
      ${u.search()}
      <div class="kbh">${u.kinds.map(([t, i, go], n) => `<div class="s${n}" data-go="${go}">${u.ic(i, 30)}${u.t(t, 15, { w: 6 })}</div>`).join('')}</div>
      ${u.vis()}
      <div class="asy"><div class="a1" data-go="${a.go}"><div class="pic" style="background-image:${a.photo}">${u.save('amb')}</div>${u.t(a.n, 24, { h: 1 })}${u.t(`${a.size} sq.&nbsp;ft., ${a.near}. ${a.free}.`, 15)}${u.t(a.r + ' / month', 18, { h: 1 })}</div>
        <div class="a2" data-go="${b.go}"><div class="pic" style="background-image:${b.photo}">${u.save('red', 19)}</div>${u.t(b.n, 18, { h: 1 })}${u.t(b.r, 16, { h: 1 })}</div>
        <div class="a3" data-go="${c.go}"><div class="pic" style="background-image:${c.photo}">${u.save('gui', 19)}</div>${u.t(c.n, 18, { h: 1 })}${u.t(c.r, 16, { h: 1 })}</div></div>
      ${u.t('See all on the map', 17, { w: 6, cls: 'lk all', go: 'S-087' })}</div>`
  },
}
