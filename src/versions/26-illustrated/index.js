import css from './theme.css?inline'

// Illustrated: drawings lead the way and rows slide, like choosing dinner.
export default {
  id: '26', slug: '26-illustrated', css,
  fonts: [['Grandstander', 'grandstander'], ['Nunito', 'nunito']],
  art: { icons: 'flat', ill: 'flat', stroke: 2.2, pal: { k1: '#2d3a2e', k2: '#3f7d58', k3: '#8fbf9f', k4: '#cfe6d4', k5: '#eaf5ec', k6: '#ffffff', a1: '#ffb52e', a2: '#e88f0c', a3: '#ffe3a6', r1: '#ee5a36', r2: '#c43e1d', r3: '#ffd0c0' } },
  parts: { card: 'photo', nav: 'bar', detail: 'sheet', auth: 'art', dash: 'chart', welcome: 'art' },
  home: u => `<div class="TP sky"><div class="pad"><div class="hbar">${u.place(20, 'Spaces near you')}${u.bell()}</div>${u.search()}</div>
      <div class="twn">${u.ill('office', 84, 92)}${u.ill('warehouse', 130, 104)}${u.ill('truck', 104, 70)}${u.ill('shop', 92, 84)}</div></div>
    <div class="pad">${u.t('What are you storing?', 24, { h: 1, w: 7, cls: 'ttl' })}</div>
    <div class="slide pls">${u.kinds.map(([t, i, go]) => `<div class="kn0" data-go="${go}"><i>${u.ill(i, 88, 74)}</i>${u.t(t, 15, { w: 6 })}</div>`).join('')}</div>
    <div class="pad">${u.head('Free now', 'See all', 'S-022', 24)}</div><div class="slide">${['amb', 'red', 'bay'].map(k => u.card(k)).join('')}</div>
    <div class="pad">${u.vis()}${u.head('Free in January', 'Map', 'S-087', 24)}</div><div class="slide">${['gui', 'mad'].map(k => u.card(k)).join('')}</div>`,
}
