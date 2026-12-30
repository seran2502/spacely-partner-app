import css from './theme.css?inline'
import { dress, logo, mark } from './icons.js'

/** The design of the app: colours, icons and the home page, where every answer has its own tile. */
export default {
  css, dress, logo,
  home: u => {
    const a = u.space(u.my.top), k = u.kinds
    const kind = (n, c) => `<div class="t0 ${c}" data-go="${k[n][2]}">${u.t(k[n][0], 15, { w: 6 })}${mark(k[n][1], n === 1 ? 72 : 78)}</div>`
    return `<div class="pad"><div class="hbar">${u.t('Find your space', 24, { h: 1, w: 7 })}${u.bell()}</div><div class="bnt">
      <div class="t0 w4 srx" data-go="S-020">${u.ic('search', 22)}${u.t('Area, type or landmark', 16, { cls: 'f1' })}</div>
      <div class="t0 w3 h2 ph0" data-go="${a.go}" style="background-image:linear-gradient(180deg,rgba(74,48,40,0) 40%,rgba(74,48,40,.86)),${a.photo}">${u.save(u.my.top)}<div>${u.t(a.n, 18, { h: 1 })}${u.t(a.r + ' / month', 15, { w: 6 })}${u.t(`${a.near} away, ${a.free.toLowerCase().replace('jan', 'Jan')}`, 14)}</div></div>
      <div class="t0 mpx" data-go="S-087">${u.map(112, [])}${u.t('Map', 15, { w: 6 })}</div>
      <div class="t0 cx" data-go="S-019">${mark('pin', 44)}${u.t(u.my.area, 13, { w: 6 })}</div>
      ${u.guest ? `<div class="t0 w4 c1 vx" data-go="S-003">${u.t('Log in to save spaces and book visits', 16, { w: 6, cls: 'f1' })}${u.ic('right', 20)}</div>` : `<div class="t0 w4 c1 vx">${u.vis()}</div>`}
      ${kind(0, 'w2 c2x')}${kind(1, 'w2 c3x')}${kind(2, 'w2 c3x')}${kind(3, 'w2 c4x')}${kind(4, 'w2 c4x')}${kind(5, 'w2 c2x')}</div>
      ${u.head('Near you', 'See all', 'S-022', 20)}<div class="hm-ls">${u.near({}, u.my.near)}</div></div>`
  },
}
