import css from './theme.css?inline'

// Chettinad: floor-tile colours and arched doorways from Tamil Nadu houses.
const tile = '<svg class="tile" width="100%" height="24" aria-hidden="true"><defs><pattern id="ct" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#f3e3c3"/><path d="M0 0h12L0 12zM24 0v12L12 0zM0 24V12l12 12zM24 24H12l12-12z" fill="#7a1f2b"/><path d="m12 5 7 7-7 7-7-7z" fill="#e0a526"/><path d="m12 9 3 3-3 3-3-3z" fill="#0f5e5a"/></pattern></defs><rect width="100%" height="24" fill="url(#ct)"/></svg>'

export default {
  id: '13', slug: '13-chettinad', css,
  fonts: [['Catamaran', 'catamaran']],
  art: { icons: 'line', ill: 'flat', stroke: 2, pal: { k1: '#4a1119', k2: '#0f5e5a', k3: '#6fa39f', k4: '#d9cba9', k5: '#f3e3c3', k6: '#fffaf0', a1: '#e0a526', a2: '#bd8413', a3: '#f7dfa3', r1: '#a92c3b', r2: '#7a1f2b', r3: '#eec5c0' } },
  parts: { card: 'box', nav: 'line', detail: 'photo', auth: 'art', dash: 'number', welcome: 'art' },
  home: u => `<div class="TP dor"><div class="pad"><div class="hbar">${u.place(20, 'Chennai')}${u.bell()}</div>${u.t('Find your space', 30, { h: 1, w: 7, cls: 'ttl' })}${u.search()}</div>${tile}</div>
    <div class="pad"><div class="arc">${u.kinds.map(([t, i, go]) => `<div class="kn0" data-go="${go}"><i>${u.ill(i, 78, 64)}</i>${u.t(t, 15, { w: 6 })}</div>`).join('')}</div>
    ${u.vis()}${u.head('Near you', 'Map', 'S-087', 24)}<div class="hm-ls">${u.near()}</div></div>`,
}
