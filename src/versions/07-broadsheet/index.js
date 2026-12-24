import css from './theme.css?inline'
import { mono } from '../palettes.js'

// Broadsheet: a morning paper. The nearest space is the front-page story.
export default {
  id: '07', slug: '07-broadsheet', css,
  fonts: [['Newsreader', 'newsreader'], ['Libre Franklin', 'libre-franklin']],
  art: { icons: 'line', ill: 'line', stroke: 1.6, pal: { ...mono('#33302e'), a1: '#8c1d40' } },
  parts: { card: 'photo', nav: 'line', detail: 'inset', auth: 'plain', dash: 'ledger', welcome: 'type' },
  home: u => {
    const a = u.space('amb')
    return `<div class="pad">
      <div class="hbar mst">${u.place(14)}${u.logo(22)}${u.bell()}</div>
      <div class="dl">${u.t('Monday, 21 December 2026', 13)}${u.t('Chennai', 13)}</div>
      <div class="lead" data-go="${a.go}">${u.t('2,000 sq.&nbsp;ft. in Ambattur is free now', 30, { h: 1, w: 7 })}<div class="pic" style="background-image:${a.photo}">${u.save('amb')}</div>
        ${u.t('Ambattur Warehouse is 1.2&nbsp;km away, with a loading dock and power backup.', 16, { cls: 'std' })}${u.t('₹20,000 / month', 17, { h: 1 })}</div>
      ${u.search('Search area, type or landmark')}
      <div class="cols">${['red', 'gui'].map(k => { const s = u.space(k); return `<div data-go="${s.go}"><div class="pic" style="background-image:${s.photo}">${u.save(k, 19)}</div>${u.t(s.n, 18, { h: 1 })}${u.t(`${s.size} sq.&nbsp;ft., ${s.near}. ${s.free}.`, 14, { c: 'c2' })}${u.t(s.r + ' / month', 15, { w: 6 })}</div>` }).join('')}</div>
      ${u.vis()}
      ${u.head('Sections', 'Map', 'S-087', 20)}<div class="sct">${u.kinds.map(([t, , go]) => u.t(t, 17, { h: 1, go })).join('')}</div>
    </div>`
  },
}
