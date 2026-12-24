import css from './theme.css?inline'

// Harbour: the space itself fills the screen and the controls sit on frosted panels.
export default {
  id: '06', slug: '06-harbour', css,
  fonts: [['Figtree', 'figtree']],
  art: { icons: 'line', ill: 'flat', stroke: 1.9, pal: { k1: '#062a2e', k2: '#2f7278', k3: '#7fb0b3', k4: '#c4dcdc', k5: '#e6f1f0', k6: '#ffffff', a1: '#f7b267', a2: '#dd8f3d', a3: '#fde3c4', r1: '#e2654a', r2: '#bb4630', r3: '#f8d2c8' } },
  parts: { card: 'over', nav: 'pill', detail: 'tall', auth: 'art', dash: 'tasks', welcome: 'photo', sect: 'box' },
  home: u => `<div class="hero0" style="background-image:linear-gradient(180deg,rgba(6,38,42,.78),rgba(6,38,42,.1) 34%,rgba(6,38,42,.35)),${u.photo('dock')}">
      <div class="pad"><div class="hbar">${u.place(20)}${u.bell()}</div></div>
      <div class="gls">${u.t('Find your space', 26, { h: 1, w: 7 })}${u.search()}
        <div class="gk">${u.kinds.map(([t, i, go]) => `<div class="kn0" data-go="${go}">${u.ic(i, 26)}${u.t(t, 13, { w: 6 })}</div>`).join('')}</div></div>
    </div>
    <div class="pad">${u.vis()}${u.head('Near you', 'Map', 'S-087', 20)}<div class="hm-ls">${u.near()}</div></div>`,
}
