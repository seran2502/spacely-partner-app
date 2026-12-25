import css from './theme.css?inline'

// Clay: soft modelled shapes and one question at a time, like a lesson.
export default {
  id: '23', slug: '23-clay', css,
  fonts: [['Fredoka', 'fredoka']],
  art: { icons: 'line', ill: 'flat', stroke: 2.4, pal: { k1: '#3a2a55', k2: '#7a5fc0', k3: '#b6a2e6', k4: '#dcd0f7', k5: '#efe9fd', k6: '#ffffff', a1: '#ffc24d', a2: '#ec9a1c', a3: '#ffe6b0', r1: '#ff8069', r2: '#e05a44', r3: '#ffd3c9' } },
  parts: { card: 'box', nav: 'm3', detail: 'inset', auth: 'art', dash: 'quest', welcome: 'art', sect: 'box' },
  home: u => `<div class="pad"><div class="hbar">${u.logo(24)}${u.bell()}</div>
      <div class="stp">${[['1', 'Type', 'S-020'], ['2', 'Area', 'S-019'], ['3', 'Space', 'S-022']].map(([n, t, go], i) => `<div class="${i ? '' : 'on'}" data-go="${go}">${u.t(n, 16, { h: 1 })}${u.t(t, 15, { w: 6 })}</div>`).join('')}</div>
      ${u.t('What kind of space do you need?', 30, { h: 1, w: 7, cls: 'ttl' })}
      <div class="cly">${u.kinds.map(([t, i, go], n) => `<div class="cq${n % 4}" data-go="${go}">${u.ill(i, 96, 74)}${u.t(t, 17, { h: 1 })}</div>`).join('')}</div>
      ${u.search('Or type an area or landmark')}
      ${u.vis()}${u.head('Near Ambattur', 'Map', 'S-087', 20)}<div class="hm-ls">${u.near()}</div></div>`,
}
