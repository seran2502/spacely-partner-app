import css from './theme.css?inline'

// Futuristic: the app talks with you. Search is a conversation and the bar at the bottom offers the next step.
export default {
  id: '25', slug: '25-futuristic', css,
  fonts: [['Sora', 'sora']],
  art: { icons: 'line', ill: 'line', stroke: 1.6, pal: { k1: '#07191d', k2: '#0f3a40', k3: '#6b8a8f', k4: '#cfdcdd', k5: '#e9f0f0', k6: '#ffffff', a1: '#4be3c1', a2: '#17b795', a3: '#c9f7ec', r1: '#ff6b4a', r2: '#d9472a', r3: '#ffd6cc' } },
  parts: { card: 'half', nav: 'context', detail: 'sheet', auth: 'plain', dash: 'chat', welcome: 'type', grid: true },
  home: u => `<div class="pad"><div class="hbar">${u.logo(22)}${u.bell()}</div>
      <div class="core" aria-hidden="true"><i></i><i></i><i></i></div>
      ${u.t('What do you need space for?', 26, { h: 1, w: 7, cls: 'ttl' })}
      <div class="ans">${u.kinds.map(([t, , go]) => u.t(t, 15, { w: 6, go })).join('')}</div>
      <div class="me">${u.t('A warehouse near Ambattur', 16, { w: 5 })}</div>
      <div class="bot"><span class="bb">${u.t('I found these. Two are free now.', 16)}</span></div>
    </div><div class="slide thr">${['amb', 'bay', 'mad'].map(k => u.mid(k)).join('')}</div>
    <div class="pad">${u.guest ? '' : `<div class="bot"><span class="bb">${u.t('Your next visit is on Wednesday.', 16)}</span></div>${u.vis()}`}
      ${u.search('Ask for an area, type or size', `<span class="snd">${u.ic('up', 20, 2.2)}</span>`)}
      ${u.head('Near you', 'Map', 'S-087', 18)}<div class="grid0">${u.near({}, ['amb', 'red', 'gui', 'mad'])}</div></div>`,
}
