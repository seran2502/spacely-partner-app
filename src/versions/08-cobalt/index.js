import css from './theme.css?inline'

// Cobalt: one blue in several strengths, and a map before anything else.
export default {
  id: '08', slug: '08-cobalt', css,
  fonts: [['Lexend', 'lexend']],
  art: { icons: 'line', ill: 'flat', stroke: 2, pal: { k1: '#0b1a66', k2: '#1f3fe0', k3: '#7b91f5', k4: '#bcc8fb', k5: '#dfe5ff', k6: '#ffffff', a1: '#7b91f5', a2: '#4a67ee', a3: '#dfe5ff', r1: '#1f3fe0', r2: '#0b1a66', r3: '#bcc8fb' } },
  parts: { card: 'row', nav: 'm3', detail: 'sheet', auth: 'plain', dash: 'agenda', welcome: 'art' },
  home: u => `<div class="mapt">${u.map(430, ['amb', 'gui'])}
      <div class="ov pad">${u.search()}<div class="slide">${u.kinds.map(([t, i, go]) => `<span class="ch bgW" data-go="${go}">${u.ic(i, 18, 2.2)}${u.t(t, 14, { w: 5 })}</span>`).join('')}</div></div></div>
    <div class="shl pad"><div class="hbar">${u.place(20, 'Spaces near this area')}${u.bell()}</div>${u.vis()}${u.near()}</div>`,
}
