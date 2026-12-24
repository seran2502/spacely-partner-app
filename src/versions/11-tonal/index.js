import css from './theme.css?inline'

// Tonal: calm Android look with tonal surfaces and a search bar on top.
export default {
  id: '11', slug: '11-tonal', css,
  fonts: [['Roboto Flex', 'roboto-flex']],
  art: { icons: 'line', ill: 'flat', stroke: 1.9, pal: { k1: '#24421a', k2: '#4d7a39', k3: '#93b882', k4: '#cfe0c2', k5: '#e7efdd', k6: '#ffffff', a1: '#bcebcf', a2: '#7ec49e', a3: '#def5e6', r1: '#d8704a', r2: '#b35232', r3: '#f4d3c5' } },
  parts: { card: 'half', nav: 'm3', detail: 'inset', auth: 'plain', dash: 'tasks', welcome: 'art', sect: 'box', grid: true },
  home: u => `<div class="pad">
    ${u.search('Search Chennai', `<span class="sbx">${u.bell()}</span>`)}
    <div class="slide fch"><span class="ch on" data-go="S-019">${u.ic('pin', 18)}${u.t('Ambattur', 14, { w: 6 })}</span>${u.kinds.map(([t, , go]) => `<span class="ch" data-go="${go}">${u.t(t, 14, { w: 5 })}</span>`).join('')}</div>
    ${u.vis()}
    ${u.head('Near you', 'Map', 'S-087', 20)}<div class="grid0">${u.near({}, ['amb', 'red', 'gui', 'mad'])}</div>
    ${u.head('Browse by type', '', '', 20)}<div class="tls">${u.kinds.map(([t, i, go]) => `<div data-go="${go}">${u.ill(i, 56, 46)}${u.t(t, 15, { w: 6 })}</div>`).join('')}</div>
  </div>`,
}
