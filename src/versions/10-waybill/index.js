import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Waybill: brown paper, typed labels and tickets with a tear line.
export default {
  id: '10', slug: '10-waybill', css,
  fonts: [['IBM Plex Mono', 'ibm-plex-mono-400', '300 500'], ['IBM Plex Mono', 'ibm-plex-mono-600', '600 800'], ['IBM Plex Sans Condensed', 'ibm-plex-sans-condensed-400', '300 400'], ['IBM Plex Sans Condensed', 'ibm-plex-sans-condensed-500', '500'], ['IBM Plex Sans Condensed', 'ibm-plex-sans-condensed-600', '600 800']],
  art: { icons: 'line', ill: 'line', stroke: 1.7, pal: mono('#2b2118') },
  parts: { card: 'ticket', nav: 'block', detail: 'inset', auth: 'plain', dash: 'ledger', welcome: 'wall' },
  home: u => `<div class="pad">
    <div class="hbar">${u.t('Find your space', 24, { h: 1, w: 7 })}${u.bell()}</div>
    <div class="frm">
      <div data-go="S-019">${u.t('Area', 13, { h: 1, c: 'c2' })}<span class="row sp">${u.t('Ambattur, Chennai', 17, { w: 6 })}${u.ic('down', 20)}</span></div>
      <div data-go="S-020">${u.t('Looking for', 13, { h: 1, c: 'c2' })}<span class="row sp">${u.t('Area, type or landmark', 17, { c: 'c2' })}${u.ic('search', 20)}</span></div>
      <div>${u.t('Type of space', 13, { h: 1, c: 'c2' })}<div class="chk">${u.kinds.map(([t, , go]) => `<span class="row g8" data-go="${go}"><i class="cbx"></i>${u.t(t, 16, { w: 5 })}</span>`).join('')}</div></div>
      <div class="ft"><span class="btn pri fw tx z16 fb W6" data-go="S-022">See 12 spaces</span></div>
    </div>
    ${u.vis()}
    ${u.head('Near you', 'Map', 'S-087')}<div class="hm-ls">${u.near()}</div>
  </div>`,
}
