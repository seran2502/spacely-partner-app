import css from './theme.css?inline'

// Memphis: squiggles, dots and confetti around a feed of posts.
export default {
  id: '30', slug: '30-memphis', css,
  fonts: [['Lilita One', 'lilita-one-400', '300 900'], ['Work Sans', 'work-sans']],
  art: { icons: 'line', ill: 'flat', stroke: 2.4, pal: { k1: '#1b1b3a', k2: '#00857a', k3: '#5fd0c5', k4: '#c3f0ea', k5: '#f3fbfa', k6: '#ffffff', a1: '#ffd23f', a2: '#e0ab00', a3: '#fff0b5', r1: '#ff6f91', r2: '#d9426a', r3: '#ffd1dc' } },
  parts: { card: 'post', nav: 'pill', detail: 'inset', auth: 'art', dash: 'feed', welcome: 'art' },
  home: u => `<div class="TP prt"><div class="pad"><div class="hbar">${u.place(18)}${u.bell()}</div>${u.t('Find your space', 30, { h: 1, w: 7, cls: 'ttl' })}${u.search()}</div></div>
    <div class="slide sty">${u.kinds.map(([t, i, go]) => `<div class="kn0" data-go="${go}"><i>${u.ill(i, 58, 46)}</i>${u.t(t, 13, { w: 6 })}</div>`).join('')}</div>
    <div class="pad">${u.vis()}<div class="hm-ls">${u.near({}, ['amb', 'red', 'gui', 'mad'])}</div></div>`,
}
