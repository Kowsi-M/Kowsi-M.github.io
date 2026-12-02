import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ME, STATS, WHAT_I_DO, SKILL_GROUPS, TERMINAL, EXPERIENCE, ACHIEVEMENTS, EDUCATION, WORK, TECH, LEARNING, CERTS } from './data'
import DemoModal from './Demos'
import { CommandPalette, ContactForm, GithubRepos, ResumeModal, Toast, fireConfetti, type Action } from './Extras'

gsap.registerPlugin(ScrollTrigger)

const ROLES = ['Full Stack Developer', 'Java and Spring Boot Developer', 'React Developer']
const NAV = [['About', '#about'], ['Skills', '#skills'], ['Experience', '#experience'], ['Projects', '#projects'], ['Education', '#education'], ['Contact', '#contact']]
const SECTIONS = [['About', '#about'], ['Skills', '#skills'], ['Experience', '#experience'], ['Projects', '#projects'], ['GitHub repos', '#github'], ['Education', '#education'], ['Learning', '#learning'], ['Terminal', '#terminal'], ['Contact', '#contact']]
const THEMES = ['green', 'red', 'purple', 'blue']
const DOT: Record<string, string> = { green: '#22C55E', red: '#FF3B4E', purple: '#A855F7', blue: '#38BDF8' }
const devicon = (i: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon@v2.16.0/icons/${i}/${i}-original.svg`

function Typing({ words }: { words: string[] }) {
  const [w, setW] = useState(0), [n, setN] = useState(0), [del, setDel] = useState(false)
  useEffect(() => {
    const full = words[w]
    const t = setTimeout(() => {
      if (!del && n < full.length) setN(n + 1)
      else if (!del) setDel(true)
      else if (n > 0) setN(n - 1)
      else { setDel(false); setW((w + 1) % words.length) }
    }, !del && n === full.length ? 1400 : del ? 40 : 80)
    return () => clearTimeout(t)
  }, [n, del, w, words])
  return <>{words[w].slice(0, n)}<span className="caret">|</span></>
}

function Cursor() {
  const dot = useRef<HTMLDivElement>(null)
  const ring = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return
    document.documentElement.classList.add('has-cursor')
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, raf = 0
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY
      const t = e.target as HTMLElement
      ring.current?.classList.toggle('hover', !!t.closest('a, button'))
      const card = t.closest<HTMLElement>('.card')
      if (card) {
        const r = card.getBoundingClientRect()
        card.style.setProperty('--mx', `${e.clientX - r.left}px`)
        card.style.setProperty('--my', `${e.clientY - r.top}px`)
      }
    }
    const tick = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18
      if (dot.current) dot.current.style.transform = `translate(${x}px,${y}px) translate(-50%,-50%)`
      if (ring.current) ring.current.style.transform = `translate(${rx}px,${ry}px) translate(-50%,-50%)`
      raf = requestAnimationFrame(tick)
    }
    addEventListener('pointermove', move); tick()
    return () => { removeEventListener('pointermove', move); cancelAnimationFrame(raf); document.documentElement.classList.remove('has-cursor') }
  }, [])
  return <><div id="cursor-dot" ref={dot} /><div id="cursor-ring" ref={ring} /></>
}

function ThemeSwitcher({ theme, setTheme, mode, setMode }: { theme: string; setTheme: (t: string) => void; mode: string; setMode: (m: string) => void }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="themes">
      {open && (
        <div className="tpanel">
          {THEMES.map(t => (
            <button key={t} aria-label={`${t} theme`} className={t === theme ? 'on' : ''} style={{ background: DOT[t] }} onClick={() => setTheme(t)} />
          ))}
          <button className="mode" aria-label="Toggle light or dark mode" onClick={() => setMode(mode === 'dark' ? 'light' : 'dark')}>{mode === 'dark' ? '☀' : '🌙'}</button>
        </div>
      )}
      <button className="tbtn" aria-label="Change theme" onClick={() => setOpen(!open)}>🎨</button>
    </div>
  )
}

type Project = (typeof WORK)[number]

function MockWindow({ w }: { w: Project }) {
  return (
    <div className="mock">
      <div className="win"><div className="wbar"><i /><i /><i /></div><div className="wbody"><b>{w.icon}</b><strong>{w.title}</strong><div className="skel"><u /><u /><u /></div></div></div>
    </div>
  )
}

// Auto-sliding screenshots from public/projects. A missing file is skipped; the styled mock shows only if none load.
function Shots({ w }: { w: Project }) {
  const [i, setI] = useState(0)
  const [bad, setBad] = useState<number[]>([])
  const good = w.shots.map((_, k) => k).filter(k => !bad.includes(k))
  const cur = good.includes(i) ? i : good[0]
  useEffect(() => {
    if (good.length < 2) return
    const t = setInterval(() => setI(x => good[(good.indexOf(x) + 1) % good.length] ?? good[0]), 3500)
    return () => clearInterval(t)
  }, [good.join(',')])
  if (good.length === 0) return <MockWindow w={w} />
  return (
    <div className="shots">
      <img key={cur} src={w.shots[cur]} alt={`${w.title} screenshot ${cur + 1}`} onError={() => setBad(b => (b.includes(cur) ? b : [...b, cur]))} />
      {good.length > 1 && <div className="sdots">{good.map(k => <button key={k} aria-label={`Screenshot ${k + 1}`} className={k === cur ? 'on' : ''} onClick={() => setI(k)} />)}</div>}
    </div>
  )
}

function Loader() {
  const [gone, setGone] = useState(false)
  useEffect(() => { const t = setTimeout(() => setGone(true), 1300); return () => clearTimeout(t) }, [])
  return <div className={`loader${gone ? ' gone' : ''}`}><div className="lmark">&lt;/&gt; KM</div><div className="lbar"><i /></div></div>
}

function Progress() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const f = () => {
      const h = document.documentElement.scrollHeight - innerHeight
      if (ref.current) ref.current.style.transform = `scaleX(${h > 0 ? scrollY / h : 0})`
    }
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  return <div className="progress" ref={ref} />
}

function Clock() {
  const [t, setT] = useState('')
  useEffect(() => {
    const f = () => setT(new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Kolkata' }).format(new Date()))
    f(); const id = setInterval(f, 30000)
    return () => clearInterval(id)
  }, [])
  return <p className="clock">🕒 {ME.location} · {t} IST</p>
}

function Header({ onPalette }: { onPalette: () => void }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  useEffect(() => {
    const ids = NAV.map(([, h]) => h.slice(1))
    const f = () => {
      let cur = ''
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) cur = id
      }
      setActive(cur)
    }
    f()
    addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  return (
    <header className="top">
      <div className="wrap bar">
        <a className="logo" href="#top"><span>&lt;/&gt;</span> {ME.name}</a>
        <nav className={open ? 'open' : ''} onClick={() => setOpen(false)}>
          {NAV.map(([n, h]) => <a key={n} href={h} className={active === h.slice(1) ? 'act' : ''}>{n}</a>)}
          <button className="kbtn" aria-label="Open command palette" onClick={onPalette}>Ctrl K</button>
          <a className="btn small" href={ME.resume} download="Kowsika_M_Resume.pdf">Resume ↓</a>
        </nav>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? '✕' : '☰'}</button>
      </div>
    </header>
  )
}

function Illustration() {
  return (
    <svg className="tavatar" viewBox="0 0 360 300" role="img" aria-label="Cartoon illustration of a developer at a laptop">
      <defs>
        <radialGradient id="glow" cx="50%" cy="85%" r="60%">
          <stop offset="0" style={{ stopColor: 'var(--accent2)', stopOpacity: 0.55 }} />
          <stop offset="1" style={{ stopColor: 'var(--accent)', stopOpacity: 0 }} />
        </radialGradient>
      </defs>
      <ellipse cx="180" cy="250" rx="170" ry="90" fill="url(#glow)" />
      <g className="bob">
        <circle cx="180" cy="128" r="54" fill="#1A0D10" />
        <circle cx="180" cy="76" r="26" fill="#1A0D10" />
        <circle cx="130" cy="130" r="18" fill="#1A0D10" />
        <circle cx="230" cy="130" r="18" fill="#1A0D10" />
        <path d="M105 300 C105 225 148 196 180 196 C212 196 255 225 255 300Z" className="shirt" />
        <rect x="168" y="168" width="24" height="32" rx="10" fill="#D9A07E" />
        <circle cx="180" cy="145" r="42" fill="#D9A07E" />
        <path d="M138 138 C140 108 220 108 222 138 C205 122 160 122 138 138Z" fill="#1A0D10" />
        <circle cx="165" cy="150" r="4" fill="#1A0D10" /><circle cx="195" cy="150" r="4" fill="#1A0D10" />
        <circle cx="158" cy="164" r="7" fill="#FF8A8A" opacity=".45" /><circle cx="202" cy="164" r="7" fill="#FF8A8A" opacity=".45" />
        <path d="M168 168 Q180 180 192 168" fill="none" stroke="#7A2A33" strokeWidth="3" strokeLinecap="round" />
      </g>
      <rect x="85" y="215" width="190" height="85" rx="10" strokeWidth="2" className="lap" />
      <circle cx="180" cy="258" r="11" className="shirt" />
      <circle cx="132" cy="262" r="12" fill="#D9A07E" /><circle cx="228" cy="262" r="12" fill="#D9A07E" />
    </svg>
  )
}

// Uses public/avatar.png (your own illustration) if it exists, otherwise the built-in cartoon
function Avatar() {
  const [ok, setOk] = useState(true)
  return ok
    ? <img className="tavatar" src="/avatar.png" alt={`${ME.name} illustration`} onError={() => setOk(false)} />
    : <Illustration />
}

function Hero() {
  return (
    <section id="top" className="hero wrap">
      <p className="hello">&gt; Hello, I’m</p>
      <h1>{ME.name}</h1>
      <p className="role"><Typing words={ROLES} /></p>
      <p className="lead">{ME.tagline}</p>
      <div className="cta">
        <a className="btn solid" href="#projects">&lt;/&gt; View Projects</a>
        <a className="btn" href="#contact">✉ Contact Me</a>
      </div>
      <Clock />
      <div className="term">
        <div className="tbar"><i /><i /><i /><span>kowsika@dev-workspace</span></div>
        <div className="tbody">
          <Avatar />
          <div>
            <div><span className="k">$</span> whoami</div>
            {TERMINAL.map(([k, v]) => <div key={k}><span className="k">{k}:</span> {v}</div>)}
            <div><span className="k">$</span> <span className="caret">▌</span></div>
          </div>
        </div>
      </div>
      <div className="glowbar" />
    </section>
  )
}

function Marquee() {
  const items = [...TECH, ...TECH]
  return (
    <div className="marquee"><div className="mtrack">
      {items.map((t, i) => <span key={i} className="mitem"><img src={devicon(t.icon)} alt="" onError={e => { e.currentTarget.style.display = 'none' }} />{t.name}</span>)}
    </div></div>
  )
}

const Title = ({ a, b, sub }: { a: string; b: string; sub?: string }) => (
  <div className="thead reveal"><h2 className="title">{a} <span>{b}</span></h2>{sub && <p className="muted">{sub}</p>}</div>
)

const Timeline = ({ items }: { items: { when: string; title: string; place: string; text: string }[] }) => (
  <ol className="tl">{items.map(c => (
    <li key={c.title}><span className="when">{c.when}</span><h3>{c.title}</h3><p className="muted">{c.place}</p><p>{c.text}</p></li>
  ))}</ol>
)

type Line = { kind: 'cmd' | 'out'; text: string }

// Interactive terminal: visitors type commands to explore the portfolio
function TerminalApp({ setTheme, setMode }: { setTheme: (t: string) => void; setMode: (m: string) => void }) {
  const [lines, setLines] = useState<Line[]>([{ kind: 'out', text: 'Welcome! Type "help" to see what I can do. Psst: there is a secret command.' }])
  const [val, setVal] = useState('')
  const box = useRef<HTMLDivElement>(null)
  const input = useRef<HTMLInputElement>(null)
  useEffect(() => { box.current?.scrollTo({ top: box.current.scrollHeight }) }, [lines])

  const run = (raw: string) => {
    const parts = raw.trim().toLowerCase().split(/\s+/)
    const cmd = parts[0] ?? ''
    const arg = parts[1] ?? ''
    const rest = parts.slice(1).join(' ')
    if (!cmd) return
    const out: string[] = []
    switch (cmd) {
      case 'help':
        out.push('about  skills  projects  experience  education', 'contact  resume  github  linkedin', 'theme <green|red|purple|blue|light|dark>  clear')
        break
      case 'about': out.push(ME.bio[0]); break
      case 'skills': SKILL_GROUPS.forEach(g => out.push(`${g.label}: ${g.items.join(', ')}`)); break
      case 'projects': WORK.forEach(w => out.push(`${w.title} - ${w.sub}`)); break
      case 'experience': EXPERIENCE.forEach(e => out.push(`${e.title}, ${e.place} (${e.when})`)); break
      case 'education': EDUCATION.forEach(e => out.push(`${e.title} (${e.when}) ${e.text}`)); break
      case 'contact': out.push(`Email: ${ME.email}`, `Location: ${ME.location}`); break
      case 'resume': {
        out.push('Downloading resume...')
        const a = document.createElement('a')
        a.href = ME.resume; a.download = 'Kowsika_M_Resume.pdf'; a.click()
        break
      }
      case 'github': window.open(ME.github, '_blank'); out.push('Opening GitHub...'); break
      case 'linkedin': window.open(ME.linkedin, '_blank'); out.push('Opening LinkedIn...'); break
      case 'theme':
        if (THEMES.includes(arg)) { setTheme(arg); out.push(`Theme set to ${arg}`) }
        else if (arg === 'light' || arg === 'dark') { setMode(arg); out.push(`Mode set to ${arg}`) }
        else out.push('Usage: theme green | red | purple | blue | light | dark')
        break
      case 'sudo':
        if (rest === 'hire kowsika') {
          fireConfetti()
          out.push('[sudo] password for recruiter: ********', 'Access granted.', `Great choice! Email me: ${ME.email}`)
        } else out.push('sudo: nice try. Hint: sudo hire kowsika')
        break
      case 'clear': setLines([]); return
      default: out.push(`command not found: ${cmd}. Type "help".`)
    }
    setLines(l => [...l, { kind: 'cmd', text: raw }, ...out.map(t => ({ kind: 'out' as const, text: t }))])
  }

  return (
    <div className="term live" onClick={() => input.current?.focus()}>
      <div className="tbar"><i /><i /><i /><span>kowsika@portfolio: ~</span></div>
      <div className="tout" ref={box}>
        {lines.map((l, i) => <div key={i}>{l.kind === 'cmd' ? <><span className="k">$</span> {l.text}</> : l.text}</div>)}
      </div>
      <form className="tin" onSubmit={e => { e.preventDefault(); run(val); setVal('') }}>
        <span className="k">$</span>
        <input ref={input} value={val} onChange={e => setVal(e.target.value)} placeholder='try "help"' spellCheck={false} autoComplete="off" />
      </form>
      <div className="quick">{['help', 'skills', 'projects', 'resume', 'clear'].map(c => <button key={c} onClick={() => run(c)}>{c}</button>)}</div>
    </div>
  )
}

function Contact({ toast }: { toast: (m: string) => void }) {
  const copy = async () => {
    try { await navigator.clipboard.writeText(ME.email); toast('Email copied to clipboard') } catch { toast(ME.email) }
  }
  return (
    <section id="contact" className="sec wrap">
      <Title a="Let’s" b="Work Together" sub="Open to full-time developer roles and interesting projects. Send me a message." />
      <div className="card contact reveal">
        <ContactForm toast={toast} />
        <div className="cinfo">
          <h3>Contact Info</h3>
          <p>✉ <a href={`mailto:${ME.email}`}>{ME.email}</a><button className="copy" onClick={copy}>Copy</button></p>
          <p>⌖ {ME.location}</p>
          <h3>Connect with Me</h3>
          <p><a href={ME.github} target="_blank" rel="noreferrer">GitHub ↗</a></p>
          <p><a href={ME.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a></p>
          <p><a href={ME.resume} download="Kowsika_M_Resume.pdf">Download Resume ↓</a></p>
        </div>
      </div>
    </section>
  )
}

// Photo that tilts in 3D when touched or hovered
function TiltPhoto() {
  const ref = useRef<HTMLImageElement>(null)
  const move = (e: ReactPointerEvent<HTMLImageElement>) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    el.style.transform = `perspective(600px) rotateY(${x * 28}deg) rotateX(${-y * 28}deg) scale(1.06)`
  }
  const reset = () => { if (ref.current) ref.current.style.transform = '' }
  return (
    <img
      ref={ref}
      className="pphoto tilt-photo"
      src="/photo.jpg"
      alt={ME.name}
      draggable={false}
      onPointerDown={e => { move(e); if ('vibrate' in navigator) navigator.vibrate(12) }}
      onPointerMove={move}
      onPointerUp={reset}
      onPointerLeave={reset}
      onPointerCancel={reset}
    />
  )
}

function ToTop() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const f = () => setShow(scrollY > 500)
    addEventListener('scroll', f); return () => removeEventListener('scroll', f)
  }, [])
  return show ? <button className="totop" aria-label="Back to top" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>↑</button> : null
}

export default function App() {
  const [demo, setDemo] = useState<string | null>(null)
  const [preview, setPreview] = useState(false)
  const [palette, setPalette] = useState(false)
  const [toast, setToast] = useState('')
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('theme') || 'green' } catch { return 'green' }
  })
  const [mode, setMode] = useState(() => {
    try { return localStorage.getItem('mode') || 'dark' } catch { return 'dark' }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('theme', theme) } catch { /* ignore */ }
  }, [theme])
  useEffect(() => {
    document.documentElement.dataset.mode = mode
    try { localStorage.setItem('mode', mode) } catch { /* ignore */ }
  }, [mode])

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setPalette(p => !p) }
    }
    addEventListener('keydown', f)
    return () => removeEventListener('keydown', f)
  }, [])

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.reveal').forEach(el =>
        gsap.from(el, { y: 40, opacity: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }))
      gsap.from('.hero .term', { y: 60, opacity: 0, duration: 1, delay: 0.3, ease: 'power3.out' })
    })
    return () => ctx.revert()
  }, [])

  const showToast = (m: string) => { setToast(m); setTimeout(() => setToast(''), 2200) }
  const go = (id: string) => document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' })
  const downloadResume = () => { const a = document.createElement('a'); a.href = ME.resume; a.download = 'Kowsika_M_Resume.pdf'; a.click() }
  const copyEmail = async () => {
    try { await navigator.clipboard.writeText(ME.email); showToast('Email copied to clipboard') } catch { showToast(ME.email) }
  }

  const actions: Action[] = [
    ...SECTIONS.map(([n, h]) => ({ label: `Go to ${n}`, hint: 'section', run: () => go(h) })),
    { label: 'Preview resume', hint: 'resume', run: () => setPreview(true) },
    { label: 'Download resume', hint: 'resume', run: downloadResume },
    { label: 'Copy email', hint: ME.email, run: copyEmail },
    { label: 'Open GitHub', hint: 'link', run: () => window.open(ME.github, '_blank') },
    { label: 'Open LinkedIn', hint: 'link', run: () => window.open(ME.linkedin, '_blank') },
    { label: 'Foodwala live demo', hint: 'demo', run: () => setDemo('Foodwala') },
    { label: 'Phishing detector live demo', hint: 'demo', run: () => setDemo('Phishing Website Detection') },
    ...THEMES.map(t => ({ label: `Theme: ${t}`, hint: 'color', run: () => setTheme(t) })),
    { label: mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode', hint: 'mode', run: () => setMode(mode === 'dark' ? 'light' : 'dark') },
    { label: 'Surprise me', hint: 'fun', run: fireConfetti }
  ]

  return (
    <>
      <Loader />
      <Progress />
      <Cursor />
      <Header onPalette={() => setPalette(true)} />
      <main>
        <Hero />
        <Marquee />

        <section id="about" className="sec wrap">
          <Title a="About" b="Me" sub="B.Tech IT graduate and full stack developer who enjoys building clean, reliable applications." />
          <div className="card profile reveal">
            <TiltPhoto />
            <div className="ptext">
              <h3 className="who">{ME.name}</h3>
              <p className="accent">{ME.role}</p>
              {ME.bio.map(p => <p key={p} className="muted">{p}</p>)}
              <ul className="facts">
                <li><span>Location</span>{ME.location}</li>
                <li><span>Education</span>B.Tech IT, 2026 (CGPA 8.48)</li>
                <li><span>Honour</span>Degree in AIML</li>
                <li><span>Status</span>Open to full-time roles</li>
              </ul>
              <div className="cta left">
                <a className="btn solid" href={ME.resume} download="Kowsika_M_Resume.pdf">Resume ↓</a>
                <button className="btn" onClick={() => setPreview(true)}>Preview ↗</button>
                <a className="btn" href={ME.github} target="_blank" rel="noreferrer">GitHub</a>
                <a className="btn" href={ME.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>
              </div>
            </div>
          </div>
          <div className="statrow reveal">{STATS.map(s => <div key={s.l}><b>{s.v}</b><span>{s.l}</span></div>)}</div>
          <div className="two">
            <div id="skills" className="card reveal">
              <h3>&lt;/&gt; My Toolbox</h3>
              {SKILL_GROUPS.map(g => (
                <div key={g.label} className="srow"><span className="muted">{g.label}</span><div className="chips">{g.items.map(i => <em key={i}>{i}</em>)}</div></div>
              ))}
            </div>
            <div className="card reveal">
              <h3>▸ What I Do</h3>
              {WHAT_I_DO.map(c => <div key={c.title} className="do"><b>{c.title}</b><p className="muted">{c.text}</p></div>)}
            </div>
          </div>
        </section>

        <section id="experience" className="sec wrap">
          <Title a="Work" b="Experience" />
          <div className="card reveal"><Timeline items={EXPERIENCE} /></div>
        </section>

        <section id="projects" className="sec wrap">
          <Title a="Latest" b="Projects" sub="A collection of my recent work and the technologies behind it." />
          <div className="pgrid">{WORK.map(w => (
            <article key={w.title} className="card pcard reveal">
              <div className="pimg"><Shots w={w} /></div>
              <div className="pbody">
                <h3>{w.title}</h3>
                <p className="muted">{w.text}</p>
                <div className="chips">{w.tech.split(' · ').map(t => <em key={t}>{t}</em>)}</div>
                <div className="prow">
                  {w.title === 'Foodwala' || w.title === 'Phishing Website Detection'
                    ? <button className="demo" onClick={() => setDemo(w.title)}>▶ Live Demo</button>
                    : <a className="demo" href="#terminal">▶ Try Terminal</a>}
                  <a className="more" href={w.link} target="_blank" rel="noreferrer">GitHub →</a>
                </div>
              </div>
            </article>
          ))}</div>
        </section>

        <GithubRepos />

        <section id="education" className="sec wrap">
          <Title a="Education &" b="Achievements" />
          <div className="two">
            <div className="card reveal"><h3>🏆 Achievements</h3><Timeline items={ACHIEVEMENTS} /></div>
            <div className="card reveal"><h3>🎓 Education</h3><Timeline items={EDUCATION} /></div>
          </div>
        </section>

        <section id="learning" className="sec wrap">
          <Title a="Learning &" b="Certifications" />
          <div className="two">
            <div className="card reveal">
              <h3>📚 Currently Learning</h3>
              {LEARNING.map(l => <div key={l.topic} className="do"><b>{l.topic}</b><p className="muted">{l.note}</p></div>)}
            </div>
            <div className="card reveal">
              <h3>📜 Certifications</h3>
              {CERTS.length
                ? <ul className="certs">{CERTS.map(c => <li key={c.title}><b>{c.title}</b><span className="muted">{c.issuer ? `${c.issuer} · ` : ''}{c.year}</span>{c.link && <a href={c.link} target="_blank" rel="noreferrer">View ↗</a>}</li>)}</ul>
                : <p className="muted">Certificates will be added here soon.</p>}
            </div>
          </div>
        </section>

        <section id="terminal" className="sec wrap">
          <Title a="Try My" b="Terminal" sub="Type a command to explore my portfolio. Try “help”." />
          <div className="reveal"><TerminalApp setTheme={setTheme} setMode={setMode} /></div>
        </section>

        <Contact toast={showToast} />
      </main>
      <footer className="foot wrap">© {new Date().getFullYear()} {ME.name}. Built with React and GSAP. Press Ctrl+K for shortcuts.</footer>
      {demo && <DemoModal which={demo} onClose={() => setDemo(null)} />}
      {preview && <ResumeModal onClose={() => setPreview(false)} />}
      <CommandPalette open={palette} onClose={() => setPalette(false)} actions={actions} />
      <Toast msg={toast} />
      <ThemeSwitcher theme={theme} setTheme={setTheme} mode={mode} setMode={setMode} />
      <ToTop />
    </>
  )
}