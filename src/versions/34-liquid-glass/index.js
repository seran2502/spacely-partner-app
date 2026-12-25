import css from './theme.css?inline'

// Liquid Glass: clear, rounded glass that floats over a bright backdrop and bends the light at its edges.
export default {
  id: '34', slug: '34-liquid-glass', css,
  fonts: [['Inter', 'inter']],
  art: { icons: 'line', ill: 'flat', stroke: 1.9, pal: { k1: '#0c2638', k2: '#1c6e9c', k3: '#82b8d6', k4: '#cfe5f1', k5: '#eef7fb', k6: '#ffffff', a1: '#ffbe5c', a2: '#e2962a', a3: '#ffe7c2', r1: '#ff7463', r2: '#d94e3e', r3: '#ffd5cf' } },
  parts: { card: 'over', nav: 'dock', detail: 'tall', auth: 'plain', dash: 'tasks', welcome: 'photo', sect: 'box' },
  home: u => `<div class="fullp" style="background-image:linear-gradient(180deg,rgba(8,30,46,.42),rgba(8,30,46,0) 30%),${u.photo('warehouse')}">
      <div class="pad"><div class="hbar">${u.place(20)}${u.bell()}</div></div>
      <div class="gl1">${u.t('Find your space', 26, { h: 1, w: 7 })}${u.search()}</div></div>
    <div class="slide gk1">${u.kinds.map(([t, i, go]) => `<span data-go="${go}">${u.ic(i, 22)}${u.t(t, 15, { w: 6 })}</span>`).join('')}</div>
    <div class="pad">${u.vis()}${u.head('Near you', 'Map', 'S-087', 20)}<div class="hm-ls">${u.near({}, ['amb', 'red', 'gui', 'mad'])}</div></div>`,
}
