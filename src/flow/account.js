// Log in, sign up, codes, passwords, language and notification switches. The same in both apps.
import { all, by, first, put, field, value, fill, check, fail, isEmail, isPhone, make, textOf, radio, flip } from './dom.js'

/** The only code that is right in this sample. */
export const CODE = '407293'
const short = s => s.replace(/\s/g, '').slice(-3)
/** An address or a number with its middle hidden. */
export const hide = s => {
  if (!s.includes('@')) return `+91\u00a0•••••\u00a0••${short(s)}`
  const [name, host] = s.split('@'), dot = host.indexOf('.'), site = host.slice(0, dot)
  return `${name[0]}•••${name.length > 1 ? name.at(-1) : ''}@${site.length > 7 ? site.slice(0, 6) + '•••' : site}${host.slice(dot)}`
}

/** Six boxes that take a code. done(code) runs when all six are filled in. */
export function codeBoxes(el, { empty = true, wrong = false, done }) {
  const line = all(el, '.row').find(r => all(r, ':scope>.sq').length === 6)
  if (!line) return null
  const boxes = [...line.children]
  if (empty) boxes.forEach(b => { b.className = 'sq f1 row bgW tx z24 fh W7 ml'; b.textContent = '' })
  boxes.forEach(b => b.style.removeProperty('font'))
  line.style.position = 'relative'
  const input = make('<input class="fl-code" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="6-digit code">')
  line.append(input)
  const face = () => boxes.forEach((b, i) => {
    b.textContent = input.value[i] || ''
    const here = document.activeElement === input && i === Math.min(input.value.length, 5)
    b.style.boxShadow = `inset 0 0 0 ${here ? 2 : 1.4}px var(${here ? '--sel' : input.value[i] ? '--ink' : '--ln2'})`
  })
  input.addEventListener('input', () => {
    input.value = input.value.replace(/\D/g, '')
    el.querySelectorAll('.et').forEach(e => e.remove())
    face()
    if (input.value.length === 6) done?.(input.value)
  })
  for (const e of ['focus', 'blur']) input.addEventListener(e, () => { if (input.value || !wrong) face() })
  if (!wrong) face()
  return input
}
const ready = btn => { if (btn) btn.className = 'btn pri fw bgK cW tx z16 fb W6 ml' }

/** ids: the screens of one app. */
export function account(x, ids) {
  const { d, save, st, say } = x, routes = {}, fills = {}, read = {}
  const own = () => d.account

  // ---------- log in
  const login = () => {
    const el = x.root(), mail = value(field(el, 'Email')), pass = value(field(el, 'Password'))
    if (!check([[field(el, 'Email'), !isEmail(mail), 'Enter a full email, like name@company.com'], [field(el, 'Password'), !pass, 'Enter your password']])) return 'done'
    if (pass.length < 8) { st.mail = mail; return ids.wrongLogin }
    d.remember = el.querySelector('.cbx')?.classList.contains('on') !== false
    save()
    return { login: 1 }
  }
  for (const id of ids.login) {
    routes[id] = { 'Log in': login }
    fills[id] = el => {
      fill(field(el, 'Email'), (id === ids.wrongLogin && st.mail) || own().email)
      if (id === ids.wrongLogin) all(el, '.inp').forEach(i => i.classList.add('er'))
    }
  }

  // ---------- a code by email or text message
  const target = () => (st.by === 'text' ? own().phone : st.flow === 'signup' && st.draft?.email || own().email)
  const verify = code => {
    if (code.length < 6) { say(`Enter all 6 digits. In this sample the code is ${CODE}.`, 5000); return 'done' }
    if (code !== CODE && x.root().querySelector('.et')) { say(`That code isn’t right. In this sample it is ${CODE}.`, 5000, 'note'); return 'done' }
    return { go: code === CODE ? ids.codeRight : ids.codeWrong, replace: 1 }
  }
  for (const id of [ids.code, ids.codeWrong]) {
    fills[id] = el => {
      put(by(el, /^We sent 6 digits to/), `We sent 6 digits to ${hide(target())}`)
      const input = codeBoxes(el, { empty: id === ids.code, wrong: id === ids.codeWrong, done: c => x.act(verify(c)) })
      const btn = by(el, 'Verify').closest('.btn')
      ready(btn)
      x.enter = () => x.act(verify(input.value || (id === ids.codeWrong ? '407298' : '')))
      if (id === ids.code) setTimeout(() => input.isConnected && say(`This is a sample, nothing was sent. The code is ${CODE}.`, 6000), 400)
    }
    routes[id] = { Verify: () => { x.enter(); return 'done' }, '.sq': () => { x.root().querySelector('.fl-code')?.focus(); return 'done' } }
  }
  routes[ids.codeWrong]['Send a new code'] = { go: ids.code, replace: 1 }
  routes[ids.codeEnded] = { 'Send a new code': { go: ids.code, replace: 1 } }
  fills[ids.codeRight] = el => put(by(el, /^We sent 6 digits to/), `We sent 6 digits to ${hide(target())}`)
  const another = () => (st.flow === 'signup' && ids.mobile ? ids.mobile : ids.reset)
  routes[ids.code]['Use another way'] = another
  routes[ids.codeEnded]['Use another way'] = another

  // ---------- a forgotten password
  const ways = el => all(el, '.sq').filter(e => e.querySelector('.radio'))
  const markWay = el => ways(el).forEach(e => {
    const on = /^Text/.test(textOf(e.querySelector('.f1'))) === (st.by === 'text')
    e.style.boxShadow = `inset 0 0 0 1.5px var(${on ? '--sel' : '--ln'})`
    e.classList.toggle('bgY', on)
    radio(all(e, '.radio'), () => on)
  })
  fills[ids.reset] = el => {
    st.by ||= 'email'
    ways(el).forEach(e => put(e.querySelector('.f1').lastElementChild, hide(/^Text/.test(textOf(e.querySelector('.f1'))) ? own().phone : own().email)))
    markWay(el)
  }
  read[ids.reset] = el => { st.by = ways(el).findIndex(e => e.querySelector('.radio.on')) === 1 ? 'text' : 'email'; markWay(el) }
  routes[ids.reset] = { 'Send code': { go: ids.code, set: { flow: 'reset' } } }

  // ---------- a new password: the lines below the fields say what is still missing
  const passwords = el => {
    const now = value(field(el, 'Current password')), a = value(field(el, 'New password')), b = value(field(el, 'Type it again'))
    return { long: a.length >= 8, same: !!a && a === b, other: !field(el, 'Current password') || a !== now, now }
  }
  const rules = el => {
    const p = passwords(el)
    for (const [text, ok] of [[/^At least 8 characters$/, p.long], [/^Both passwords match$/, p.same], [/^Different from your current/, p.other]]) {
      const line = by(el, text)
      if (line) { const r = line.closest('.row') || line; r.style.opacity = ok ? '' : '.55'; r.querySelector('svg')?.style.setProperty('visibility', ok ? '' : 'hidden') }
    }
  }
  const savePassword = after => () => {
    const el = x.root(), p = passwords(el)
    return check([
      [field(el, 'Current password'), !p.now, 'Enter your current password'],
      [field(el, 'New password'), !p.long || !p.other, p.long ? 'Use a password you don’t have now' : 'Use at least 8 characters'],
      [field(el, 'Type it again'), p.long && !p.same, 'The two passwords are different'],
    ]) ? after : 'done'
  }
  for (const id of [ids.newPassword, ids.changePassword]) {
    fills[id] = el => { x.passwords(el); if (id === ids.changePassword) { const now = field(el, 'Current password'); now.querySelector('input').value = 'spacely2026' } rules(el); el.addEventListener('input', () => rules(el)) }
  }
  routes[ids.newPassword] = { 'Save password': savePassword({ reset: ids.passwordDone }) }
  routes[ids.changePassword] = { 'Save password': savePassword({ back: 1, then: { say: 'Password saved.' } }) }

  // ---------- language and notification switches
  let lang = ''
  const LANGS = ['English', 'Tamil', 'Hindi'], lines = el => all(el, '.radio').map((r, i) => [r, LANGS[i]])
  const show = el => {
    lines(el).forEach(([r, name]) => { radio([r], () => name === lang); r.setAttribute('aria-label', name); r.parentElement.querySelector('.lng')?.classList.toggle('on', name === lang) })
  }
  fills[ids.language] = el => { lang = d.language; show(el) }
  read[ids.language] = el => { lang = lines(el).find(([r]) => r.classList.contains('on'))?.[1] || lang; show(el) }
  routes[ids.language] = { Save: () => { d.language = lang; save(); return { back: 1, then: { say: lang === 'English' ? 'Language saved.' : `${lang} saved. The words in this sample stay in English.` } } } }
  fills[ids.switches] = el => all(el, '.sw').forEach((s, i) => { if (d.switches[i] !== undefined) flip(s, d.switches[i]) })
  read[ids.switches] = el => { all(el, '.sw').forEach((s, i) => { d.switches[i] = s.classList.contains('on') }); save() }

  return { routes, fills, read }
}
export { isEmail, isPhone, fail, first }
