import css from './theme.css?inline'

// Flat: plain solid colour, no lines and no shadows. Areas on the left, the talk about each space on the right.
export default {
  id: '45', slug: '45-flat', css,
  fonts: [['Nunito Sans', 'nunito-sans']],
  art: { icons: 'line', ill: 'flat', stroke: 2.2, pal: { k1: '#22313f', k2: '#34566f', k3: '#8fb0c4', k4: '#d5e2ea', k5: '#eef4f7', k6: '#ffffff', a1: '#f4c22b', a2: '#d59e00', a3: '#fcebb0', r1: '#e4593f', r2: '#b83c25', r3: '#f8cfc6' } },
  parts: { card: 'post', nav: 'm3', detail: 'photo', auth: 'art', dash: 'chat', welcome: 'art' },
  home: u => `<div class="TP ft0x"><div class="pad"><div class="hbar">${u.t('Find your space', 24, { h: 1, w: 7 })}${u.bell()}</div>${u.search()}</div></div>
    <div class="spl"><div class="ls0">${['amb', 'red', 'gui', 'mad', 'ora'].map((k, i) => { const s = u.space(k); return `<div class="${i ? '' : 'on'}" data-go="${s.go}"><i style="background-image:${s.photo}"></i>${u.t(s.ar, 13, { w: 6 })}</div>` }).join('')}</div>
      <div class="rs0"><div class="pic" data-go="S-027" style="background-image:${u.space('amb').photo}">${u.save('amb')}</div>
        <div class="b0">${u.t('Hello. Ambattur Warehouse is free now.', 16, { w: 5 })}</div>
        <div class="b0">${u.t('2,000 sq.&nbsp;ft., 1.2&nbsp;km away', 16, { w: 5 })}${u.t('₹20,000 / month', 18, { h: 1 })}</div>
        <div class="b0 me">${u.t('Can I see it this week?', 16, { w: 5 })}</div>
        <span class="btn pri fw tx z16 fb W6" data-go="${u.guest ? 'S-017' : 'S-042'}">Request a visit</span></div></div>
    <div class="pad">${u.vis()}${u.head('Choose a type', 'Map', 'S-087', 20)}<div class="fty">${u.kinds.map(([t, i, go], n) => `<div class="fk${n % 3}" data-go="${go}">${u.ill(i, 74, 58)}${u.t(t, 15, { w: 6 })}</div>`).join('')}</div>
      ${u.head('Near you', 'See all', 'S-022', 20)}<div class="hm-ls">${u.near()}</div></div>`,
}
