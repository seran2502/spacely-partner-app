import css from './theme.css?inline'

// Gradient: a dawn sky behind everything, and areas chosen like places to travel to.
export default {
  id: '32', slug: '32-gradient', css,
  fonts: [['Plus Jakarta Sans', 'plus-jakarta-sans']],
  art: { icons: 'line', ill: 'flat', stroke: 2, pal: { k1: '#2b1d3f', k2: '#33658f', k3: '#8fb8d8', k4: '#d3e6f5', k5: '#fff4ec', k6: '#ffffff', a1: '#ffb27a', a2: '#ef8750', a3: '#ffe0c8', r1: '#f0607a', r2: '#c93f5b', r3: '#ffd0d8' } },
  parts: { card: 'over', nav: 'tabs', detail: 'sheet', auth: 'plain', dash: 'chart', welcome: 'type' },
  home: u => `<div class="dwn"><div class="pad"><div class="hbar">${u.logo(24)}${u.bell()}</div>
      ${u.t('Where to?', 30, { h: 1, w: 7, cls: 'ttl' })}
      <div class="trp"><div data-go="S-019">${u.ic('pin', 22)}<span class="col">${u.t('From', 13, { c: 'c2' })}${u.t('Ambattur, Chennai', 17, { w: 6 })}</span></div><div data-go="S-020">${u.ic('search', 22)}<span class="col">${u.t('Looking for', 13, { c: 'c2' })}${u.t('Area, type or landmark', 17, { w: 5 })}</span></div><span class="btn pri fw tx z16 fb W6" data-go="S-022">Show spaces</span></div></div></div>
    <div class="pad">${u.vis()}${u.head('Areas to look in', 'Map', 'S-087', 20)}</div>
    <div class="slide dst">${['amb', 'red', 'gui', 'mad', 'ora'].map(k => { const s = u.space(k); return `<div data-go="${s.go}" style="background-image:linear-gradient(180deg,rgba(43,29,63,0) 40%,rgba(43,29,63,.85)),${s.photo}">${u.t(s.ar, 20, { h: 1 })}${u.t(s.away, 14)}</div>` }).join('')}</div>
    <div class="pad"><div class="chp">${u.kinds.map(([t, i, go]) => `<span data-go="${go}">${u.ic(i, 20)}${u.t(t, 15, { w: 6 })}</span>`).join('')}</div>
      ${u.head('Near you', 'See all', 'S-022', 20)}<div class="hm-ls">${u.near()}</div></div>`,
}
