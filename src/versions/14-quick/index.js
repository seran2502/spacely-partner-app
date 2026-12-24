import css from './theme.css?inline'

// Quick: a shop aisle. Types stay on the left, spaces to compare on the right.
export default {
  id: '14', slug: '14-quick', css,
  fonts: [['Onest', 'onest']],
  art: { icons: 'line', ill: 'flat', stroke: 2, pal: { k1: '#0b3d26', k2: '#0c6b3f', k3: '#7fb898', k4: '#c9e2d3', k5: '#e8f4ec', k6: '#ffffff', a1: '#c8f16b', a2: '#94c93a', a3: '#e9fac5', r1: '#ff7a59', r2: '#dc5636', r3: '#ffd8cd' } },
  parts: { card: 'half', nav: 'line', detail: 'inset', auth: 'art', dash: 'bento', welcome: 'icons', grid: true },
  home: u => `<div class="TP qk pad"><div class="hbar">${u.place(20, 'Spaces near you, free now or soon')}${u.bell()}</div>${u.search()}</div>
    <div class="ais"><div class="rl0">${u.kinds.map(([t, i, go], n) => `<div class="kn0 ${n ? '' : 'on'}" data-go="${go}"><i>${u.ill(i, 50, 40)}</i>${u.t(t, 12, { w: n ? 5 : 6 })}</div>`).join('')}</div>
      <div class="rr0">${u.vis()}<div class="sec0">${u.t('Near you', 18, { h: 1 })}${u.t('Map', 15, { w: 6, cls: 'lk', go: 'S-087' })}</div><div class="grid0">${u.near({}, ['amb', 'red', 'gui', 'mad', 'bay', 'ora'])}</div></div></div>`,
}
