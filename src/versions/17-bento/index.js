import css from './theme.css?inline'
import { dress, mark } from './icons.js'

// Bento: every answer in its own tile.
export default {
  id: '17', slug: '17-bento', css,
  fonts: [['Manrope', 'manrope']],
  art: { icons: 'line', ill: 'flat', stroke: 2, pal: { k1: '#1d2433', k2: '#4d5a73', k3: '#93a3bd', k4: '#cfdaea', k5: '#e9eff7', k6: '#ffffff', a1: '#f4b792', a2: '#dd8f60', a3: '#fbe3d6', r1: '#e4695a', r2: '#bf4a3d', r3: '#f7cfc9' } },
  parts: { card: 'box', nav: 'pill', detail: 'inset', auth: 'art', dash: 'bento', welcome: 'wall', sect: 'box' },
  dress,
  home: u => {
    const a = u.space('amb'), k = u.kinds
    const kind = (n, c) => `<div class="t0 ${c}" data-go="${k[n][2]}">${u.t(k[n][0], 15, { w: 6 })}${mark(k[n][1], 52)}</div>`
    return `<div class="pad"><div class="hbar">${u.t('Find your space', 24, { h: 1, w: 7 })}${u.bell()}</div><div class="bnt">
      <div class="t0 w4 srx" data-go="S-020">${u.ic('search', 22)}${u.t('Area, type or landmark', 16, { cls: 'f1' })}</div>
      <div class="t0 w3 h2 ph0" data-go="${a.go}" style="background-image:linear-gradient(180deg,rgba(29,36,51,0) 40%,rgba(29,36,51,.86)),${a.photo}">${u.save('amb')}<div>${u.t(a.n, 18, { h: 1 })}${u.t(a.r + ' / month', 15, { w: 6 })}${u.t(a.near + ' away, free now', 14)}</div></div>
      <div class="t0 mpx" data-go="S-087">${u.map(112, [])}${u.t('Map', 15, { w: 6 })}</div>
      <div class="t0 cx" data-go="S-019">${mark('pin', 44)}${u.t('Ambattur', 13, { w: 6 })}</div>
      ${u.guest ? `<div class="t0 w4 c1 vx" data-go="S-003">${u.t('Log in to save spaces and book visits', 16, { w: 6, cls: 'f1' })}${u.ic('right', 20)}</div>` : `<div class="t0 w4 c1 vx">${u.vis()}</div>`}
      ${kind(0, 'w2 c2x')}${kind(1, 'w2 c3x')}${kind(2, 'w2 c3x')}${kind(3, 'w2 c4x')}${kind(4, 'w2 c4x')}${kind(5, 'w2 c2x')}</div>
      ${u.head('Near you', 'See all', 'S-022', 20)}<div class="hm-ls">${u.near({}, ['red', 'gui', 'mad'])}</div></div>`
  },
}
