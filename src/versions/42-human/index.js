import css from './theme.css?inline'

// Human-centred: people first, plain words, big targets and one clear thing to do next.
export default {
  id: '42', slug: '42-human', css,
  fonts: [['Rethink Sans', 'rethink-sans']],
  art: { icons: 'line', ill: 'flat', stroke: 2.2, pal: { k1: '#173b3f', k2: '#1d757a', k3: '#8bbdbd', k4: '#cfe5e3', k5: '#eef6f5', k6: '#ffffff', a1: '#f7a98a', a2: '#de7f5b', a3: '#fde0d4', r1: '#d9534a', r2: '#af352d', r3: '#f7cfcb' } },
  parts: { card: 'photo', nav: 'm3', detail: 'sheet', auth: 'art', dash: 'focus', welcome: 'art' },
  home: u => `<div class="pad"><div class="hbar">${u.place(18, 'Chennai')}${u.bell()}</div>
      ${u.t('How can we help you today?', 30, { h: 1, w: 7, cls: 'ttl' })}
      ${u.guest ? `<div class="prs" data-go="S-003"><div class="row g14"><span class="fc0">${u.ic('user', 30)}</span><div class="col f1">${u.t('Log in when you are ready', 18, { h: 1 })}${u.t('You can look around first. Log in to save spaces and book visits.', 16, { c: 'c2' })}</div></div><span class="btn pri fw tx z16 fb W6">Log in</span></div>`
        : `<div class="prs" data-go="S-048G"><div class="row g14"><span class="fc0">${u.t('M', 24, { h: 1 })}</span><div class="col f1">${u.t('Meena will show you the space', 18, { h: 1 })}${u.t('Wed 23 Dec, 2:00&nbsp;PM<br>Guindy Commercial Space', 16, { c: 'c2' })}</div></div><span class="btn pri fw tx z16 fb W6">See visit details</span></div>`}
      ${u.search()}
      ${u.t('I need space for', 20, { h: 1, cls: 'st0' })}
      <div class="nds">${[['Goods in boxes', 'Warehouse', 'boxes', 'S-023'], ['Things that must stay cold', 'Cold storage', 'cold', 'S-022'], ['People at desks', 'Office', 'office', 'S-022'], ['Vehicles', 'Parking', 'parking', 'S-022'], ['Making things', 'Industrial', 'shed', 'S-022'], ['Selling to customers', 'Commercial', 'shop', 'S-022']].map(([a, b, i, go]) => `<div data-go="${go}">${u.ill(i, 56, 48)}<span class="col f1">${u.t(a, 17, { w: 6 })}${u.t(b, 15, { c: 'c2' })}</span>${u.ic('right', 22)}</div>`).join('')}</div>
      ${u.head('Close to you', 'See the map', 'S-087', 20)}<div class="hm-ls">${u.near()}</div></div>`,
}
