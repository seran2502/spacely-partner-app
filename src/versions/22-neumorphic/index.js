import css from './theme.css?inline'
import { dial } from '../../skin/parts.js'

// Neumorphic: one material, pressed in or raised, like the control panel of a smart home.
export default {
  id: '22', slug: '22-neumorphic', css,
  fonts: [['Urbanist', 'urbanist']],
  art: { icons: 'line', ill: 'line', stroke: 2, pal: { k1: '#22343c', k2: '#1c5f6b', k3: '#7e99a1', k4: '#c3ced4', k5: '#dde4e8', k6: '#f3f6f8', a1: '#e98a4b', a2: '#c96a2c', a3: '#f6d5bd', r1: '#c8553d', r2: '#a13e29', r3: '#efcabf' } },
  parts: { card: 'box', nav: 'dock', detail: 'inset', auth: 'plain', dash: 'gauge', welcome: 'icons', sect: 'box' },
  home: u => `<div class="pad"><div class="hbar">${u.place(22, 'Chennai')}${u.bell()}</div>
      ${u.search()}
      <div class="pan" data-go="S-087"><div class="knb">${dial(u, 1.2, 20, 178, ' km')}</div><div class="col g4">${u.t('Closest to you', 14, { c: 'c2' })}${u.t('Ambattur Warehouse', 20, { h: 1 })}${u.t('Free now', 15, { w: 6 })}${u.t('₹20,000 / month', 15, { c: 'c2' })}</div></div>
      <div class="sws">${u.kinds.map(([t, i, go]) => `<div data-go="${go}">${u.ic(i, 28)}${u.t(t, 14, { w: 6 })}</div>`).join('')}</div>
      ${u.vis()}${u.head('Near you', 'Map', 'S-087', 20)}<div class="hm-ls">${u.near()}</div></div>`,
}
