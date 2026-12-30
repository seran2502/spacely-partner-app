// The chat list and one chat, the same in both apps. A message is [who, words, time]; one word alone is a day;
// ['visit'] is the card of the visit that is planned.
import { all, make, put, nb, esc, norm, dayTile, when } from './dom.js'

export const NOW = '9:41 AM'
export const today = c => (c.list.some(m => m[0] === 'Today') ? [] : [['Today']])

export function chatList(el, chats, dress) {
  const rows = all(el, '.scroll>.row'), plain = rows.find(r => !r.querySelector('.f1 i.bgH')) || rows[0], line = el.querySelector('.scroll>.hr'), box = plain.parentElement
  all(el, '.scroll>.hr').forEach(e => e.remove())
  rows.forEach(e => e.remove())
  if (!chats.length) return box.append(make('<div class="fl-none"><div class="tx z20 fh W6">No chats yet</div><div class="c2 tx z15 fb W4">Your messages show up here.</div></div>'))
  chats.forEach((c, i) => {
    const r = plain.cloneNode(true), spans = all(r, '.f1.col .row>span'), d = dress(r, c)
    put(spans[0], d.name); put(spans[1], c.time); spans[2].textContent = nb(d.last)
    spans[2].classList.toggle('c2', !c.isNew)
    if (c.isNew) spans[2].after(make('<i class="bgH" style="width:10px;height:10px;border-radius:5px;flex:none"></i>'))
    if (i) box.append(line.cloneNode())
    box.append(r)
  })
}

const bubble = (mine, text, time) => `<div class="col" style="align-items:flex-${mine ? 'end' : 'start'};gap:4px;margin-top:16px!important"><div style="max-width:282px;padding:12px 16px!important;border-radius:${mine ? '22px 22px 6px' : '22px 22px 22px 6px'};overflow-wrap:anywhere" class="${mine ? 'bgA' : 'bgS'} tx z15 fb W4 ml">${nb(esc(text))}</div><span class="p3 c2 tx z13 fb W4" style="padding:0 6px">${nb(time)}</span></div>`
const chip = t => `<div class="row" style="justify-content:center;margin-top:16px!important"><span class="badge fl-day tx z13 fb W6">${nb(t)}</span></div>`

/** visit: { title, date, time, button } or nothing. */
export function chatPage(el, c, visit, hello) {
  const ct = el.querySelector('.scroll .ct'), tile = el.chatTile ||= ct.querySelector('.cd')
  ct.innerHTML = c.list.map(m => (m[0] === 'visit' ? (visit ? '<div data-here></div>' : '') : m.length === 1 ? chip(m[0]) : bubble(m[0] === 'me', m[1], m[2]))).join('') || `<div class="fl-none"><div class="tx z20 fh W6">Say hello</div><div class="c2 tx z15 fb W4">${hello}</div></div>`
  const here = ct.querySelector('[data-here]')
  if (here) {
    const t = tile.cloneNode(true), [a, b] = t.querySelectorAll('.f1 span')
    dayTile(t.querySelector('.sq'), visit.date)
    put(a, visit.title); put(b, `${when(visit.date).short}, ${visit.time}`)
    if (visit.button) put(t.querySelector('.btn'), visit.button)
    here.replaceWith(t)
  }
  const s = el.querySelector('.scroll')
  requestAnimationFrame(() => { s.scrollTop = s.scrollHeight })
}
/** Makes the drawn message field a real one. Returns the function that sends what was typed. */
export function chatField(el, send) {
  const bar = [...all(el, '.inp.f1')].at(-1), input = make('<input class="fl-in tx z16 fb W4" aria-label="Write a message" placeholder="Write a message" enterkeyhint="send">')
  bar.replaceChildren(input)
  const go = () => { const t = norm(input.value); input.value = ''; t ? send(t) : input.focus() }
  input.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); go() } }
  return go
}
