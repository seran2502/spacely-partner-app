// What the app remembers on this device: the account, choices, enquiries, visits and listings (kept), and the page a
// person is on (kept until the tab closes).
const read = (box, key) => { try { return JSON.parse(box().getItem(key)) } catch { return null } }
const write = (box, key, value) => { try { value ? box().setItem(key, JSON.stringify(value)) : box().removeItem(key) } catch { /* private window: works without memory */ } }
const local = () => window.localStorage, tab = () => window.sessionStorage

/** first() gives the data a new device starts with. A new number throws away data of an older shape. */
export function openStore(app, first, shape = 1) {
  const key = `spacely-${app}`, old = read(local, key)
  const d = { ...first(), ...(old?.shape === shape ? old : {}), shape }
  return {
    d,
    save: () => write(local, key, d),
    /** Back to the first data, as after deleting the account. */
    clear() { for (const k in d) delete d[k]; Object.assign(d, first(), { shape }); write(local, key, d) },
    place: () => read(tab, key),
    keepPlace: p => write(tab, key, p),
  }
}
