import css from './theme.css?inline'

// Block: thick black outlines, hard shadows, three loud flat colours.
export default {
  id: '04', slug: '04-block', css,
  fonts: [['Bricolage Grotesque', 'bricolage-grotesque']],
  art: { icons: 'line', ill: 'flat', stroke: 2.5, pal: { k1: '#111111', k2: '#3b3b3b', k3: '#7cb7ff', k4: '#cfe4ff', k5: '#f3f0ff', k6: '#ffffff', a1: '#ffd83d', a2: '#f2b705', a3: '#fff0a8', r1: '#ff5a5f', r2: '#d43d43', r3: '#ffc2dc' } },
  parts: { card: 'box', nav: 'block', detail: 'inset', auth: 'art', dash: 'bento', welcome: 'icons', sect: 'box' },
  home: u => `<div class="pad">
    <div class="hbar">${u.place(20)}${u.bell()}</div>
    ${u.t('Find your space', 30, { h: 1, w: 7, cls: 'ttl' })}
    ${u.search()}
    <div class="blk">${u.kinds.map(([t, i, go]) => `<div data-go="${go}">${u.ill(i, 74, 56)}${u.t(t, 16, { h: 1 })}</div>`).join('')}</div>
    ${u.vis()}
    ${u.head('Near you', 'Map', 'S-087', 24)}<div class="hm-ls">${u.near()}</div>
  </div>`,
}
