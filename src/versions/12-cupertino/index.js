import css from './theme.css?inline'

// Cupertino: feels at home on an iPhone, with grouped lists and a large title.
export default {
  id: '12', slug: '12-cupertino', css,
  fonts: [['Inter', 'inter']],
  art: { icons: 'line', ill: 'flat', stroke: 1.9, pal: { k1: '#1c1c1e', k2: '#48484a', k3: '#8e8e93', k4: '#d1d1d6', k5: '#e5e5ea', k6: '#ffffff', a1: '#7cb8ff', a2: '#3b93f5', a3: '#d6e9ff', r1: '#ff6961', r2: '#d9453d', r3: '#ffd6d3' } },
  parts: { card: 'photo', nav: 'bar', detail: 'inset', auth: 'plain', dash: 'tasks', welcome: 'photo', sect: 'box' },
  home: u => `<div class="pad">
    <div class="hbar">${u.place(16)}${u.bell()}</div>
    ${u.t('Spaces', 30, { h: 1, w: 7, cls: 'ttl' })}
    ${u.search('Search')}
    ${u.vis('grp')}
    <div class="grp lst">${u.kinds.map(([t, i, go], n) => `<div data-go="${go}"><i class="q${n}">${u.ic(i, 20, 2)}</i>${u.t(t, 17, { cls: 'f1' })}${u.ic('right', 18, 2.2)}</div>`).join('')}</div>
    ${u.head('Near you', 'Map', 'S-087', 20)}<div class="slide">${u.near()}</div>
  </div>`,
}
