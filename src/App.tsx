import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, Copy, Download, FileText, Globe2, Mail, Menu, Mouse, X, Moon, Sun, FolderOpen, GraduationCap, Bell, CalendarDays, Heart, Send, HeartHandshake, CodeXml, CheckCircle2, Pill } from 'lucide-react'
import { faGithub, faLinkedinIn, faFacebookF, faAws, type IconDefinition } from '@fortawesome/free-brands-svg-icons'

const email = 'dmasif.me@gmail.com'
const cv = './assets/MD_Asif_Hossain_CV.pdf'
const aws = 'https://www.facebook.com/people/AWS-Student-Builder-Group-GREEN-University/61595972318427/'
const pages = ['Home', 'Projects', 'About', 'Community', 'Contact']
const profiles: [string, string, IconDefinition][] = [
  ['GitHub', 'https://github.com/dm-asif', faGithub],
  ['LinkedIn', 'https://www.linkedin.com/in/dmasif143/', faLinkedinIn],
  ['Facebook', 'https://facebook.com/dmasif.me', faFacebookF],
]
const external = { target: '_blank', rel: 'noopener noreferrer' }

function Brand({ icon }: { icon: IconDefinition }) {
  const [width, height, , , path] = icon.icon
  return <svg aria-hidden="true" viewBox={`0 0 ${width} ${height}`} fill="currentColor"><path d={String(path)} /></svg>
}

function Socials() {
  return <div className="socials lens">
    {profiles.map(([name, href, icon]) => <a key={name} href={href} {...external} aria-label={name} title={name}><Brand icon={icon}/></a>)}
    <a href={'mailto:' + email} aria-label="Email Asif" title="Email"><Mail /></a>
  </div>
}

function Header() {
  const [night, setNight] = useState(() => document.documentElement.classList.contains('night'))
  useEffect(() => {
    document.documentElement.classList.toggle('night', night)
    try { localStorage.setItem('asif-mode', night ? 'night' : 'day') } catch { /* private browser */ }
  }, [night])
  const [active, setActive] = useState('Home')
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const nav = useRef<HTMLElement>(null)
  useEffect(() => {
    const lenses = Array.from(document.querySelectorAll<HTMLElement>('.lens')).map(el =>
      window.liquidGlass?.(el, { scale: el.matches('.socials') ? -64 : -30, chroma: 2, border:.15, mapBlur:6, blur:4, fallbackBlur:12 }))
    const highlight = (event: PointerEvent) => {
      if (!(event.target instanceof Element)) return
      const el = event.target.closest<HTMLElement>('.lens, .preview, .primary')
      if (!el) return
      const rect = el.getBoundingClientRect()
      el.style.setProperty('--x', (event.clientX - rect.left) + 'px')
      el.style.setProperty('--y', (event.clientY - rect.top) + 'px')
    }
    document.addEventListener('pointermove',highlight,{passive:true})
    const reveal = new IntersectionObserver(items => items.forEach(item => {
      if (item.isIntersecting) {
        item.target.classList.add('seen')
        reveal.unobserve(item.target)
      }
    }),{rootMargin:'80px'})
    document.querySelectorAll('.block').forEach(el=>reveal.observe(el))
    const sections = pages.map(name => document.getElementById(name.toLowerCase())!)
    const update = () => {
      const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 3
      let index = 0
      sections.forEach((section, i) => {
        if (section.getBoundingClientRect().top <= innerHeight * .34) index = i
      })
      setActive(bottom ? 'Contact' : pages[index])
      header.current?.classList.toggle('raised', scrollY > 30)
    }
    const followLegacyLink = () => {
      const key = location.hash.replace(/^#\/?/, '')
      if (!key) return
      const dest = key === 'activities' ? 'community' : key
      document.getElementById(dest)?.scrollIntoView({ behavior: 'instant' })
      setOpen(false)
    }
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && toggle.current?.getAttribute('aria-expanded') === 'true') {
        setOpen(false)
        toggle.current.focus()
      }
    }
    const onOutside = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setOpen(false)
    }
    const legacyChange = () => { if (location.hash.startsWith('#/')) followLegacyLink() }
    followLegacyLink()
    update()
    window.addEventListener('hashchange', legacyChange)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onOutside)
    document.addEventListener('focusin', onOutside)
    return () => {
      lenses.forEach(lens=>lens?.destroy())
      document.removeEventListener('pointermove',highlight)
      reveal.disconnect()
      window.removeEventListener('hashchange', legacyChange)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onOutside)
      document.removeEventListener('focusin', onOutside)
    }
  }, [])
  return <header ref={header}>
    <div className="wrap bar">
      <a className="mark" href="#home" aria-label="Asif, home" onClick={() => setOpen(false)}>
        <svg viewBox="4 14 60 36" fill="currentColor" aria-hidden="true"><path d="M5 47 22 16h8l8 31h-8l-6-22-10 22zm14 0 4-7h4l2 7zM34 16h7l2.6 11H50l-2.6-11h7l5 31h-7l-2-13h-6l3 13h-7z"/></svg>
      </a>
      <div className="utilities">
        <button className="circle lens" aria-label={night?'Switch to day':'Switch to night'} title={night?'Day mode':'Night mode'} onClick={()=>setNight(!night)}>{night?<Sun/>:<Moon/>}</button>
        <div className="cv lens"><a href={cv} {...external}><FileText/>View CV</a><a download="MD_Asif_Hossain_CV.pdf" aria-label="Download CV" title="Download CV" href={cv}><Download/></a></div>
        <button className="circle toggle lens" ref={toggle} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="navigation" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
      </div>
      <nav id="navigation" ref={nav} className={'lens '+(open?'open':'')} aria-label="Main">
        {pages.map(page => <a key={page} href={'#' + page.toLowerCase()} onClick={() => setOpen(false)} aria-current={page === active ? 'location' : undefined}>{page}</a>)}
      </nav>
    </div>
  </header>
}

const localTime = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Dhaka', hour: 'numeric', minute: '2-digit' })
function DhakaTime() {
  const [time, setTime] = useState(localTime.format())
  useEffect(() => {
    const id = window.setInterval(() => setTime(localTime.format()), 10000)
    return () => window.clearInterval(id)
  }, [])
  return <div className="location"><Globe2/> Dhaka, Bangladesh <span/> {time}</div>
}


function Hero(){
  return <section id="home">
    <div className="scene" aria-hidden="true"><div className="daySky"/><div className="nightSky"/><div className="shimmer"/></div>
    <div className="intro">
      <div className="role"><GraduationCap/> Software Engineering Student</div>
      <h1>Md. Asif Hossain</h1>
      <p>I study at Green University of Bangladesh and build Android apps. I like learning new things by trying them out in my own projects.</p>
      <div className="actions">
        <a className="button primary" href="#projects"><FolderOpen/>View projects</a>
        <a className="button lens" href="#contact"><Mail/>Get in touch</a>
      </div>
    </div>
    <div className="base wrap"><DhakaTime/><Socials/><a className="explore" href="#projects"><Mouse/> Scroll to explore</a></div>
  </section>
}

const work = [
  {name:'Student OS',repo:'Student-OS',icon:'student-os',tabs:['Classes','Tasks'],description:'I built Student OS to answer two questions I kept asking between classes. Where do I go next, and what’s due today? The timetable and assignments work offline, and a widget puts the next class on my home screen.'},
  {name:'HerCare',repo:'HerCare',icon:'hercare',tabs:['Daily log','Reminders'],description:'HerCare is a cycle tracker with a daily symptom log and medicine reminders. I made it available in Bangla and English. Records stay on the phone, and users can lock the app with their fingerprint.'}
]
const samples = [
  [['Data Structures','9:00 AM · Room 303'],['Database Systems','11:30 AM · Lab 2'],['Statistics','2:00 PM · Room 405']],
  [['SQL assignment','Due today'],['Lab report','Due tomorrow'],['Group presentation','Friday']],
  [['Mood','Feeling good'],['Sleep','8 hours'],['Notes','Morning walk']],
  [['Morning reminder','8:00 AM'],['Daily check-in','5:00 PM'],['Evening reminder','9:00 PM']]
]
function Project({index}:{index:number}){
  const [tab,setTab]=useState(0)
  const item=work[index]
  const key=index*2+tab
  const Icon=[CalendarDays,CheckCircle2,Heart,Pill][key]
  return <article>
    <div className={'preview '+item.icon}>
      <div className="phone">
        <div className="speaker"/>
        <div className="appTitle"><img src={'./assets/projects/'+item.icon+'-logo.jpg'} alt="" width="32" height="32" loading="lazy"/>{item.name}<Bell/></div>
        <section key={key} aria-live="polite">
          <div className="today">{['Today’s classes','Upcoming tasks','How are you today?','My reminders'][key]}</div>
          {samples[key].map(([main,sub])=><div className="sample" key={main}><Icon/><div>{main}<small>{sub}</small></div></div>)}
        </section>
      </div>
      <div className="switch lens" role="group" aria-label={item.name+' sample screens'}>
        {item.tabs.map((name,i)=><button key={name} aria-pressed={i===tab} onClick={()=>setTab(i)}>{name}</button>)}
      </div>
    </div>
    <div className="projectTitle"><h3>{item.name}</h3><a className="repo" href={'https://github.com/dm-asif/'+item.repo} {...external} aria-label={'View '+item.name+' on GitHub'}><Brand icon={faGithub}/>GitHub</a></div>
    <p>{item.description}</p>
    <div className="tech">{['Kotlin','Jetpack Compose','Room'].map(t=><span key={t}>{t}</span>)}</div>
  </article>
}

function Projects(){
  return <section id="projects" className="wrap block">
    <h2>Selected projects</h2>
    <p className="note">Switch between sample screens to explore each Android app.</p>
    <div className="pair"><Project index={0}/><Project index={1}/></div>
  </section>
}

const schools = [
  ['Green University of Bangladesh', 'B.Sc. in Software Engineering', '2025 – Present', 'CGPA 3.71 / 4.00'],
  ['Civil Aviation School and College', 'HSC, Science', '2024', 'GPA 4.75 / 5.00'],
  ['Gulshan Model High School and College', 'SSC, Science', '2022', 'GPA 4.78 / 5.00'],
]
const communities = [
  {
    name: 'AWS Student Builder Group GREEN University',
    role: 'Joint Community Engagement Lead',
    href: aws,
    icon: <Brand icon={faAws}/>,
    tone: 'amber',
  },
  {
    name: 'GUB Competitive Programming Community',
    role: 'Executive Member',
    href: 'https://www.facebook.com/gubcpc',
    icon: <CodeXml aria-hidden="true"/>,
    tone: 'blue',
  },
  {
    name: 'Amar Somoy, Amar Desh',
    role: 'Volunteer',
    href: 'https://www.facebook.com/amarsomoyamardesh',
    icon: <HeartHandshake aria-hidden="true"/>,
    tone: 'teal',
  },
]

function Profile(){
  return <>
    <section id="about" className="wrap block">
      <h2>About me</h2>
      <div className="pair">
        <div className="story">
          <p>I’m Asif, originally from Mymensingh and now based in Dhaka. I’m pursuing a degree in Software Engineering at Green University of Bangladesh.</p>
          <p>I’m especially interested in mobile apps. I like figuring out what people need to see first when they open an app and how to keep it useful when they’re offline.</p>
          <p>Outside of class, I enjoy travelling, meeting people and volunteering in my community.</p>
          <div id="skills"><h3><CodeXml/> Skills</h3>
            <div className="tech">{['C','C++','Java','Kotlin','MySQL','Jetpack Compose','Data structures','Object-oriented programming'].map(t=><span key={t}>{t}</span>)}</div>
          </div>
        </div>
        <div id="education">
          <h3><GraduationCap/>Education</h3>
          {schools.map(([name,degree,date,score],i)=><div className="entry" key={name}>
            <small>{date} · {score}</small><h4>{name}</h4><p>{degree}</p>
            {i===0 && <p>2nd place in semester 2 · 3rd place in semester 3</p>}
          </div>)}
        </div>
      </div>
    </section>
    <section id="community" className="wrap block">
      <h2>Community</h2>
      <div className="communities">
        {communities.map(({ name, role, href, icon, tone }) => (
          <a key={href} href={href} {...external} className={`community-card lens ${tone}`}>
            <span className="community-icon" aria-hidden="true">{icon}</span>
            <span className="community-role">{role} at </span>
            <h3>{name}</h3>
            <span className="visit"><Brand icon={faFacebookF}/>View on Facebook</span>
          </a>
        ))}
      </div>
    </section>
  </>
}

const service = import.meta.env.VITE_EMAILJS_SERVICE_ID
const template = import.meta.env.VITE_EMAILJS_TEMPLATE_ID
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY
function MessageForm() {
  const [state, setState] = useState<'ready' | 'sending' | 'sent' | 'error'>('ready')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    if (state === 'sending') return
    if (!service || !template || !publicKey) {
      const body = fields.message + '\n\n' + fields.from_name + '\n' + fields.from_email
      window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent(String(fields.subject)) + '&body=' + encodeURIComponent(body)
      return
    }
    setState('sending')
    try {
      const result = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(20000),
        body: JSON.stringify({ service_id: service, template_id: template, user_id: publicKey, template_params: { ...fields, to_email: email } })
      })
      if (!result.ok) throw new Error()
      form.reset()
      setState('sent')
    } catch {
      setState('error')
    }
  }
  return <div className="compose lens">
    <form onSubmit={submit} onInput={() => state !== 'sending' && setState('ready')}>
      <label>Name<input required name="from_name" autoComplete="name" maxLength={100}/></label>
      <label>Email<input required type="email" name="from_email" autoComplete="email" maxLength={200}/></label>
      <label>Subject<input required name="subject" maxLength={160}/></label>
      <label>Message<textarea required name="message" rows={5} maxLength={4000}/></label>
      <button className="button primary" disabled={state === 'sending'}><Send/>{state === 'sending' ? 'Sending…' : service && template && publicKey ? 'Send message' : 'Open email app'}</button>
      <span role="status">{state === 'sent' ? 'Thanks, your message was sent.' : state === 'error' ? 'Couldn’t send your message. Please email me directly.' : ''}</span>
    </form>
  </div>
}

function Contact() {
  const [feedback, setFeedback] = useState('')
  useEffect(() => {
    if (!feedback) return
    const timer = window.setTimeout(() => setFeedback(''), 3000)
    return () => window.clearTimeout(timer)
  }, [feedback])
  async function copy() {
    try {
      await navigator.clipboard.writeText(email)
      setFeedback('Copied')
    } catch {
      const address = document.querySelector('.address a')
      if (address) {
        const range = document.createRange()
        range.selectNodeContents(address)
        window.getSelection()?.removeAllRanges()
        window.getSelection()?.addRange(range)
      }
      setFeedback('Address selected. Choose Copy.')
    }
  }
  return <section id="contact"><div className="scene" aria-hidden="true"><div className="daySky"/><div className="nightSky"/></div>
    <div className="wrap block split">
      <div><h2>Get in touch</h2>
        <p>Have a question about an app, a campus event or an internship opportunity? Email is the easiest way to reach me.</p>
        <div className="address">
          <a href={'mailto:' + email}>{email}</a>
          <button onClick={copy} aria-label="Copy email address" title="Copy email">{feedback === 'Copied' ? <Check/> : <Copy/>}</button>
          <span role="status">{feedback}</span>
        </div>
        <Socials/>
      </div>
      <MessageForm/>
    </div>
    <footer className="wrap"><span>© {new Date().getFullYear()} Md. Asif Hossain</span><a href="#home">Back to top</a></footer>
  </section>
}

export default function App() {
  return <>
    <a className="skip" href="#projects">Skip to projects</a>
    <Header/>
    <main><Hero/><Projects/><Profile/><Contact/></main>
  </>
}
