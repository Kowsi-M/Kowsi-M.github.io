import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { ME } from './data'

// Optional: fill these 3 values to make the contact form send real emails (see EmailJS steps).
const EMAILJS = { service: '', template: '', key: '' }

export function fireConfetti() {
  const box = document.createElement('div')
  box.className = 'confetti-box'
  const colors = ['#22C55E', '#FF3B4E', '#A855F7', '#38BDF8', '#FBBF24', '#FFFFFF']
  for (let i = 0; i < 90; i++) {
    const s = document.createElement('span')
    s.style.left = Math.random() * 100 + 'vw'
    s.style.background = colors[i % colors.length]
    s.style.animationDelay = Math.random() * 0.6 + 's'
    s.style.animationDuration = 2 + Math.random() * 1.5 + 's'
    s.style.transform = `rotate(${Math.random() * 360}deg)`
    box.appendChild(s)
  }
  document.body.appendChild(box)
  setTimeout(() => box.remove(), 4200)
}

export function Toast({ msg }: { msg: string }) {
  return <div className={`toast${msg ? ' show' : ''}`} role="status">{msg}</div>
}

export function ResumeModal({ onClose }: { onClose: () => void }) {
  useEffect(() => {
    const f = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [onClose])
  return (
    <div className="modal" onClick={onClose}>
      <div className="mbox wide" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <button className="mclose" aria-label="Close" onClick={onClose}>✕</button>
        <h3>Resume</h3>
        <iframe className="pdf" title="Resume preview" src={`${ME.resume}#view=FitH`} />
        <a className="demo" href={ME.resume} download="Kowsika_M_Resume.pdf">Download PDF ↓</a>
      </div>
    </div>
  )
}

type Repo = { id: number; name: string; html_url: string; description: string | null; language: string | null; stargazers_count: number; updated_at: string; fork: boolean }

// Live list of public repositories from GitHub
export function GithubRepos() {
  const user = ME.github.split('/').filter(Boolean).pop() as string
  const [repos, setRepos] = useState<Repo[] | null>(null)
  const [err, setErr] = useState(false)
  useEffect(() => {
    fetch(`https://api.github.com/users/${user}/repos?sort=updated&per_page=12`)
      .then(r => { if (!r.ok) throw new Error(String(r.status)); return r.json() })
      .then((d: Repo[]) => setRepos(d.filter(x => !x.fork).slice(0, 6)))
      .catch(() => setErr(true))
  }, [user])
  return (
    <section id="github" className="sec wrap">
      <div className="thead"><h2 className="title">Live from <span>GitHub</span></h2><p className="muted">My latest public repositories, loaded directly from GitHub.</p></div>
      {err && <p className="muted center">Could not load repositories right now. Visit <a href={ME.github} target="_blank" rel="noreferrer">my GitHub profile</a>.</p>}
      {!err && repos === null && <p className="muted center">Loading repositories…</p>}
      {repos && repos.length === 0 && <p className="muted center">No public repositories yet.</p>}
      {repos && repos.length > 0 && (
        <div className="repos">{repos.map(r => (
          <a key={r.id} className="card repo" href={r.html_url} target="_blank" rel="noreferrer">
            <h3>{r.name}</h3>
            <p className="muted">{r.description?.trim() || (r.name.toLowerCase() === 'portfolio' ? ME.bio[0] : 'No description yet.')}</p>
            <div className="rmeta">
              {r.language && <span><i className="ldot" />{r.language}</span>}
              <span>★ {r.stargazers_count}</span>
              <span>{new Date(r.updated_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</span>
            </div>
          </a>
        ))}</div>
      )}
    </section>
  )
}

export type Action = { label: string; hint: string; run: () => void }

// Ctrl+K command palette
export function CommandPalette({ open, onClose, actions }: { open: boolean; onClose: () => void; actions: Action[] }) {
  const [q, setQ] = useState('')
  const [i, setI] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const list = useMemo(() => actions.filter(a => (a.label + ' ' + a.hint).toLowerCase().includes(q.toLowerCase())), [actions, q])
  useEffect(() => { if (open) { setQ(''); setI(0); setTimeout(() => inputRef.current?.focus(), 30) } }, [open])
  useEffect(() => { setI(0) }, [q])
  if (!open) return null
  const go = (a?: Action) => { if (!a) return; onClose(); setTimeout(a.run, 60) }
  return (
    <div className="modal at-top" onClick={onClose}>
      <div className="palette" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <input
          ref={inputRef}
          value={q}
          onChange={e => setQ(e.target.value)}
          placeholder="Type a command or search…"
          spellCheck={false}
          onKeyDown={e => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setI(x => Math.min(x + 1, list.length - 1)) }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setI(x => Math.max(x - 1, 0)) }
            else if (e.key === 'Enter') go(list[i])
            else if (e.key === 'Escape') onClose()
          }}
        />
        <ul>
          {list.map((a, k) => (
            <li key={a.label} className={k === i ? 'on' : ''} onMouseEnter={() => setI(k)} onClick={() => go(a)}><span>{a.label}</span><em>{a.hint}</em></li>
          ))}
          {list.length === 0 && <li className="none">No results</li>}
        </ul>
        <div className="phint">↑↓ navigate · Enter select · Esc close</div>
      </div>
    </div>
  )
}

// Sends a real email through EmailJS when configured, otherwise opens your mail app
export function ContactForm({ toast }: { toast: (m: string) => void }) {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error' | 'mail'>('idle')
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const f = new FormData(form)
    const name = String(f.get('name')), email = String(f.get('email')), message = String(f.get('message'))
    if (!EMAILJS.service || !EMAILJS.template || !EMAILJS.key) {
      setState('mail')
      location.href = `mailto:${ME.email}?subject=${encodeURIComponent('Portfolio message from ' + name)}&body=${encodeURIComponent(message + '\n\n– ' + name + ' (' + email + ')')}`
      return
    }
    setState('sending')
    try {
      const r = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ service_id: EMAILJS.service, template_id: EMAILJS.template, user_id: EMAILJS.key, template_params: { from_name: name, reply_to: email, message } })
      })
      if (!r.ok) throw new Error(String(r.status))
      setState('sent'); form.reset(); toast('Message sent. Thank you!')
    } catch { setState('error') }
  }
  return (
    <form onSubmit={send}>
      <h3>✉ Send a Message</h3>
      <label>Name<input name="name" placeholder="Your Name" required /></label>
      <label>Email<input name="email" type="email" placeholder="Your Email" required /></label>
      <label>Message<textarea name="message" rows={5} placeholder="Your Message" required /></label>
      <button className="btn solid" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send Message →'}</button>
      {state === 'sent' && <p className="v-ok">Message sent. I will reply soon.</p>}
      {state === 'error' && <p className="v-bad">Could not send. Please email me directly at {ME.email}.</p>}
      {state === 'mail' && <p className="muted">Your email app should open with the message ready. Press Send there. If nothing opened, email me directly at {ME.email}.</p>}
    </form>
  )
}