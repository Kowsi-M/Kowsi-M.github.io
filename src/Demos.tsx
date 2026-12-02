import { useEffect, useState } from 'react'

type Item = { n: string; p: number }
const MENU: { name: string; items: Item[] }[] = [
  { name: 'Spice Garden', items: [{ n: 'Veg Biryani', p: 140 }, { n: 'Paneer Butter Masala', p: 180 }, { n: 'Parotta (2 pcs)', p: 40 }] },
  { name: 'Dosa Corner', items: [{ n: 'Masala Dosa', p: 70 }, { n: 'Idli (3 pcs)', p: 40 }, { n: 'Filter Coffee', p: 25 }] },
  { name: 'Burger Hub', items: [{ n: 'Veg Burger', p: 99 }, { n: 'French Fries', p: 79 }, { n: 'Cold Coffee', p: 89 }] }
]

function FoodDemo() {
  const [r, setR] = useState(0)
  const [cart, setCart] = useState<Record<string, number>>({})
  const [done, setDone] = useState(false)
  const all = MENU.flatMap(m => m.items)
  const lines = Object.entries(cart).filter(([, q]) => q > 0)
  const total = lines.reduce((s, [n, q]) => s + q * (all.find(i => i.n === n)?.p ?? 0), 0)
  const change = (n: string, d: number) => {
    setDone(false)
    setCart(c => ({ ...c, [n]: Math.max(0, (c[n] ?? 0) + d) }))
  }
  return (
    <div>
      <div className="rtabs">
        {MENU.map((m, i) => <button key={m.name} className={i === r ? 'on' : ''} onClick={() => setR(i)}>{m.name}</button>)}
      </div>
      {MENU[r].items.map(it => (
        <div key={it.n} className="mitemrow">
          <span>{it.n} <span className="muted">· ₹{it.p}</span></span>
          <span className="qty">
            <button aria-label={`Remove ${it.n}`} onClick={() => change(it.n, -1)}>−</button>
            {cart[it.n] ?? 0}
            <button aria-label={`Add ${it.n}`} onClick={() => change(it.n, 1)}>+</button>
          </span>
        </div>
      ))}
      <div className="cartbox">
        <strong>Your cart</strong>
        {lines.length === 0 && <p className="muted">Cart is empty. Add something tasty.</p>}
        {lines.map(([n, q]) => <div key={n} className="mitemrow"><span>{n} × {q}</span><span>₹{q * (all.find(i => i.n === n)?.p ?? 0)}</span></div>)}
        <div className="total"><span>Total</span><span>₹{total}</span></div>
        <button className="demo" disabled={total === 0} onClick={() => { setDone(true); setCart({}) }}>Place order</button>
        {done && <p className="v-ok">Order placed (demo). Thank you!</p>}
      </div>
      <p className="mnote">Front-end preview with a sample menu. The real Foodwala uses Java, Servlets, JSP, JDBC and MySQL.</p>
    </div>
  )
}

function analyze(raw: string) {
  let u: URL
  try { u = new URL(/^https?:\/\//i.test(raw) ? raw : 'https://' + raw) } catch { return null }
  const host = u.hostname
  const reasons: string[] = []
  let score = 0
  const add = (n: number, t: string) => { score += n; reasons.push(t) }
  if (/^http:\/\//i.test(raw)) add(20, 'Uses http instead of https')
  if (raw.includes('@')) add(20, 'Contains "@" in the URL')
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(host)) add(25, 'Uses an IP address instead of a domain name')
  if (raw.length > 75) add(10, 'Very long URL')
  if ((host.match(/-/g) ?? []).length >= 2) add(10, 'Many hyphens in the domain')
  if (host.split('.').length >= 4) add(15, 'Many subdomains')
  if (host.includes('xn--')) add(15, 'Lookalike (punycode) characters in the domain')
  const words = ['login', 'verify', 'secure', 'update', 'account', 'bank', 'free', 'gift', 'password'].filter(w => raw.toLowerCase().includes(w))
  if (words.length) add(Math.min(30, words.length * 10), `Suspicious words: ${words.join(', ')}`)
  return { score: Math.min(100, score), reasons }
}

function PhishDemo() {
  const [url, setUrl] = useState('')
  const [res, setRes] = useState<ReturnType<typeof analyze> | undefined>(undefined)
  const check = (v: string) => { setUrl(v); setRes(analyze(v.trim())) }
  const cls = res ? (res.score < 25 ? 'v-ok' : res.score < 55 ? 'v-warn' : 'v-bad') : ''
  const label = res ? (res.score < 25 ? 'Looks legitimate' : res.score < 55 ? 'Suspicious' : 'Likely phishing') : ''
  return (
    <div>
      <form className="urlrow" onSubmit={e => { e.preventDefault(); check(url) }}>
        <input value={url} onChange={e => setUrl(e.target.value)} placeholder="Paste a URL, e.g. https://github.com" spellCheck={false} />
        <button className="demo" type="submit">Check</button>
      </form>
      <div className="ex">
        {['https://github.com', 'http://192.168.1.5/secure-login/verify-account', 'http://mybank-account-verify.xyz/login?update=password'].map(e => (
          <button key={e} onClick={() => check(e)}>{e.length > 34 ? e.slice(0, 34) + '…' : e}</button>
        ))}
      </div>
      {res === null && <p className="v-warn">That does not look like a valid URL.</p>}
      {res && (
        <div>
          <div className={`verdict ${cls}`}>{label} · {res.score}/100</div>
          <div className="gauge"><i className={cls} style={{ width: `${res.score}%` }} /></div>
          <ul>{res.reasons.length ? res.reasons.map(r => <li key={r}>{r}</li>) : <li>No suspicious patterns found.</li>}</ul>
        </div>
      )}
      <p className="mnote">Simple rule-based demo for illustration. My real project uses a neural network trained on PhishTank data.</p>
    </div>
  )
}

export default function DemoModal({ which, onClose }: { which: string; onClose: () => void }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [onClose])
  const food = which === 'Foodwala'
  return (
    <div className="modal" onClick={onClose}>
      <div className="mbox" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <button className="mclose" aria-label="Close demo" onClick={onClose}>✕</button>
        <h3>{food ? 'Foodwala: mini demo' : 'Phishing detector: mini demo'}</h3>
        {food ? <FoodDemo /> : <PhishDemo />}
      </div>
    </div>
  )
}