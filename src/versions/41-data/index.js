import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Data-driven: rent against distance in one chart, then a table to compare every space.
export default {
  id: '41', slug: '41-data', css,
  fonts: [['Spline Sans Mono', 'spline-sans-mono'], ['Spline Sans', 'spline-sans']],
  art: { icons: 'line', ill: 'line', stroke: 1.8, pal: mono('#1a2420') },
  parts: { card: 'line', nav: 'line', detail: 'inset', auth: 'plain', dash: 'data', welcome: 'icons' },
  home: u => {
    const all = ['amb', 'bay', 'red', 'mad', 'gui', 'ora'].map(k => ({ ...u.space(k), k })), x = s => 34 + parseFloat(s.near) * 8.6, y = s => 172 - (+s.r.replace(/\D/g, '') / 50000) * 152
    const at = { amb: [-6, -11, 'start'], bay: [9, 5, 'start'], red: [9, 5, 'start'], mad: [9, 6, 'start'], gui: [9, 4, 'start'], ora: [-9, 4, 'end'] }
    return `<div class="pad"><div class="hbar">${u.place(18)}${u.bell()}</div>
      <div class="kp0"><div data-go="S-022">${u.t('Spaces', 13, { c: 'c2' })}${u.t('12', 26, { h: 1, w: 7 })}</div><div data-go="S-027">${u.t('Closest', 13, { c: 'c2' })}${u.t('1.2&nbsp;km', 26, { h: 1, w: 7 })}</div><div data-go="S-027">${u.t('Lowest rent', 13, { c: 'c2' })}${u.t('₹9.5k', 26, { h: 1, w: 7 })}</div></div>
      <div class="sct0" data-go="S-087">${u.t('Rent and distance from Ambattur', 16, { w: 6 })}${u.t('Rent each month, in thousand rupees', 13, { c: 'c2' })}
        <svg viewBox="0 0 330 204" width="100%" role="img" aria-label="Rent against distance for six spaces">${[0, 10, 20, 30, 40, 50].map(n => `<path class="g" d="M30 ${172 - n * 3.04}H326"/><text x="24" y="${176 - n * 3.04}" text-anchor="end">${n}</text>`).join('')}${[0, 10, 20, 30].map(n => `<text x="${34 + n * 8.6}" y="192" text-anchor="middle">${n ? n + ' km' : '0'}</text>`).join('')}${all.map(s => `<circle class="${s.free === 'Free now' ? 'now' : ''}" cx="${x(s).toFixed(1)}" cy="${y(s).toFixed(1)}" r="6"/><text class="n" x="${(x(s) + at[s.k][0]).toFixed(1)}" y="${(y(s) + at[s.k][1]).toFixed(1)}" text-anchor="${at[s.k][2]}">${s.k === 'bay' ? 'Cold Room' : s.ar}</text>`).join('')}</svg>
        <div class="lg0"><span><i class="now"></i>${u.t('Free now', 13)}</span><span><i></i>${u.t('Later or taken', 13)}</span></div></div>
      ${u.search()}
      <div class="slide fl0">${u.kinds.map(([t, , go]) => u.t(t, 15, { w: 5, go })).join('')}</div>
      ${u.vis()}
      ${u.head('Compare', 'Map', 'S-087', 18)}<div class="hm-ls">${u.near({}, ['amb', 'bay', 'red', 'mad', 'gui'])}</div></div>`
  },
}
