import {useEffect, useState} from 'react'
import {Link, NavLink, Route, Routes, useLocation} from 'react-router-dom'
import {ArrowRight, CalendarDays, Menu, Printer, Sparkles, Star, X} from 'lucide-react'
import {assetUrl, categories, type Category} from './data'
import {Adventure} from './Adventure'
import {useCatalog} from './Catalog'
import {ContactLinks, ContactPage} from './Contact'
import {Results} from './Results'
import {BookingWizard} from './Booking'
import {BadgeNote, FAQ, InstrumentCard, IslandGrid, TeacherCard} from './UI'

const nav = [['/', 'Ana səhifə'], ['/aletler','Musiqi alətləri'], ['/muellimler','Müəllimlər'], ['/macera','Musiqi macərası'], ['/valideynler','Valideynlər'], ['/haqqimizda','Haqqımızda']]
const notePages = ['home', 'instruments', 'parents'] as const
type NotePage = typeof notePages[number]
type Notes = NotePage[]

function readNotes(): Notes {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem('doremiland-notes') ?? '[]')
    return Array.isArray(saved) ? notePages.filter(page => saved.includes(page)) : []
  } catch { return [] }
}

function Logo() {
  return <Link to="/" className="logo" aria-label="DoReMiLand ana səhifə">
    <span className="logo-mark piano-logo" aria-hidden="true">
      <i/><i/><i/><Star className="piano-logo-star" size={15} fill="currentColor"/>
    </span>DoReMi<span className="land">Land</span>
  </Link>
}

function Header({count}: {count: number}) {
  const [open, setOpen] = useState(false)
  const location = useLocation()
  useEffect(() => setOpen(false), [location.pathname])
  return <header className="site-header"><div className="shell topbar"><Logo/>
    <button type="button" className="menu-toggle" aria-label={open ? 'Menyunu bağla' : 'Menyunu aç'} aria-expanded={open} aria-controls="primary-nav" onClick={() => setOpen(!open)}>{open ? <X/> : <Menu/>}</button>
    <nav id="primary-nav" className={open ? 'nav open' : 'nav'} aria-label="Əsas menyu">
      {nav.map(([to,title]) => <NavLink end={to === '/'} key={to} to={to}>{title}</NavLink>)}
      <Link className="button primary nav-book" to="/rezervasiya"><CalendarDays size={15}/> Ödənişsiz ilk dərs</Link>
    </nav>
  </div><div className="note-bar"><Link to="/diplom"><Star size={14}/> Sehrli notalar: {count}/3</Link></div></header>
}

function BookLink() {
  return <Link className="button primary" to="/rezervasiya">Ödənişsiz ilk dərs <ArrowRight size={18}/></Link>
}

function Home({note}: {note: React.ReactNode}) {
  const {instruments, teachers} = useCatalog()
  return <>
    <section className="hero"><div className="shell hero-inner">
      <div className="hero-copy"><div className="eyebrow"><Sparkles size={15}/> BAKIDA UŞAQ MUSİQİ MƏKTƏBİ</div>
        <h1>Böyük bir səyahət <em>kiçik bir notadan</em> başlayır.</h1>
        <p>Mimi ilə yeni səsləri kəşf et, sevdiyin aləti tap və ilk musiqi macərana başla!</p>
        <div className="hero-actions"><Link className="button gold" to="/macera">Macəraya başla <ArrowRight size={18}/></Link><Link className="button hero-outline" to="/rezervasiya">Ödənişsiz ilk dərs</Link></div>
      </div>{note}
    </div></section>
    <div className="shell">
      <section className="section"><div className="eyebrow">MİMİ İLƏ KƏŞF ET</div><div className="split"><h2>Dörd ada, dörd yeni səs</h2><Link to="/macera" className="text-link">Macəranı aç <ArrowRight size={17}/></Link></div><IslandGrid/></section>
      <section className="section"><div className="split"><h2>İlk alətini tap</h2><Link to="/aletler" className="text-link">Bütün alətlər <ArrowRight size={17}/></Link></div><div className="cards">{instruments.slice(0,3).map(item => <InstrumentCard key={item.id} item={item}/>)}</div></section>
      <section className="section"><div className="split"><h2>Müəllimlərlə tanış ol</h2><Link className="text-link" to="/muellimler">Müəllimlər <ArrowRight size={17}/></Link></div><div className="cards">{teachers.map(person => <TeacherCard person={person} key={person.id}/>)}</div></section>
      <section className="section feature lavender"><div className="eyebrow">DOREMILAND · 6–12 YAŞ</div><h2>İlk notalar üçün öz tempini seç</h2><p>DoReMiLand Bakıda uşaqlar üçün musiqi məktəbi konseptidir. Fərdi dərsdə bir alətə fokuslana, qrup dərsində isə digər uşaqlarla birlikdə çala bilərsən.</p><Link className="text-link" to="/valideynler">Valideynlər üçün məlumat <ArrowRight size={17}/></Link></section>
      <section className="section"><h2>Tez-tez verilən suallar</h2><FAQ/></section>
      <section className="section feature yellow"><h2>İlk dərsə hazırsan?</h2><p>Tanışlıq dərsində seçdiyin aləti sına.</p><BookLink/></section>
    </div>
  </>
}

function Instruments({note}: {note: React.ReactNode}) {
  const {instruments} = useCatalog()
  const [category, setCategory] = useState<Category | 'all'>('all')
  const filters = {all:'Hamısı', ...categories}
  return <div className="shell page"><div className="instrument-banner"><div><div className="eyebrow"><Sparkles size={15}/> MİMİ İLƏ KƏŞF ET</div><h1>Musiqi alətləri</h1>
    <p className="lede">Tarın simlərindən pianonun dillərinə qədər hər alətin öz səsi var. Hansını sınamaq istəyirsən?</p></div>{note}</div>
    <div className="filters" aria-label="Alət kateqoriyaları">{(Object.keys(filters) as (keyof typeof filters)[]).map(key => <button type="button" key={key} aria-pressed={category === key} onClick={() => setCategory(key)}>{filters[key]}</button>)}</div>
    <div className="cards">{instruments.filter(item => category === 'all' || item.category === category).map(item => <InstrumentCard item={item} key={item.id}/>)}</div>
  </div>
}

const team = [
  {name:'Shahmar Kazimov', image:'/assets/team-shahmar.webp'},
  {name:'Abutalib Hasanov', image:'/assets/team-abutalib.webp'},
]

function Teachers() {
  const {teachers} = useCatalog()
  return <div className="shell page">
    <div className="eyebrow">İLK MUSİQİ ADDIMIN</div><h1>Müəllimlər</h1>
    <p className="lede">Gitara, piano və skripka müəllimlərimizlə tanış ol və ilk dərsini seç.</p>
    <div className="cards">{teachers.map(person => <TeacherCard person={person} key={person.id}/>)}</div>
    <section className="section"><h2>Layihə rəhbərləri</h2><div className="cards">{team.map(person =>
      <article className="card teacher-card" key={person.name}>
        <div className="card-art teacher-art"><img src={assetUrl(person.image)} alt="" loading="lazy"/></div>
        <div className="card-body"><small>Layihə rəhbəri</small><h2>{person.name}</h2></div>
      </article>)}</div></section>
  </div>
}
function Parents({note}: {note: React.ReactNode}) {
  return <div className="shell page"><div className="split"><h1>Valideynlər üçün</h1>{note}</div><p className="lede">Uşağınızın musiqi ilə ilk tanışlığını birlikdə planlaşdıraq.</p><BookLink/>
    <section className="section parent-grid">
      <article className="feature mint"><h2>Kimlər üçündür?</h2><p>DoReMiLand 6–12 yaşlı uşaqlar üçün musiqi məktəbi konseptidir. Uşaqlar tar, kamança, piano, gitara və digər alətlərlə ilk tanışlığa başlaya bilərlər.</p></article>
      <article className="feature lavender"><h2>Dərsi necə seçmək olar?</h2><p>Alət, müəllim, fərdi və ya qrup formatı, sonra isə uyğun saatı seçin. İlk tanışlıq dərsi ödənişsizdir.</p></article>
    </section><h2>Tez-tez verilən suallar</h2><FAQ/>
  </div>
}
function About() {
  return <div className="shell page about-page">
    <div className="instrument-banner"><div><div className="eyebrow">BAKI · 6–12 YAŞ</div>
      <h1>DoReMiLand haqqında</h1>
      <p className="lede">Böyük bir səyahət kiçik bir notadan başlayır.</p>
    </div></div>
    <section className="section about-story">
      <h2>Musiqi ilə tanışlıq</h2>
      <p>DoReMiLand uşaqlar üçün Bakıda musiqi məktəbi ideyası olaraq yaranıb. Məqsədimiz 6–12 yaşlı uşaqlara ilk musiqi dərsinə maraqla və özünə inanaraq gəlmək üçün səbəb verməkdir.</p>
      <p>Saytda Mimi uşaqları dörd musiqi adasına aparır. Bir adada tar və kamançanı tanımaq, digərində piano dillərinə toxunub melodiya qurmaq olar. Beləcə uşaq dərsə gəlməzdən əvvəl hansı səsin və alətin ona maraqlı olduğunu kəşf edə bilər.</p>
      <Link className="text-link" to="/macera">Mimi ilə adaları kəşf et <ArrowRight size={17}/></Link>
    </section>
    <Results/>
    <section className="section parent-grid">
      <article className="feature mint"><h2>İlk dərs necə keçir?</h2><p>Ödənişsiz tanışlıq dərsində uşaq alətlə tanış olur və onu sınayır. Ailələr fərdi və ya qrup dərsi formatını seçə bilərlər.</p><BookLink/></article>
      <article className="feature lavender"><h2>Layihənin arxasında kim var?</h2><p>DoReMiLand TRIPOD Agency komandasının layihəsidir. Layihə rəhbərləri Shahmar Kazimov və Abutalib Hasanovdur. Nurcan, Mehrin və Laləzər layihə komandasının üzvləridir.</p><Link className="text-link" to="/muellimler">Müəllimlərlə tanış ol <ArrowRight size={17}/></Link></article>
    </section>
  </div>
}
function Diploma({count}: {count: number}) {
  return <div className="shell page diploma-page">
    {count === 3 ? <><section className="certificate"><div className="certificate-stars">✦ ★ ✦</div><p>DoReMiLand</p><h1>Gələcəyin musiqiçisi</h1><p>Afərin! Mimi ilə üç sehrli notanı tapdın.</p><div className="name-line" aria-label="Ad yazmaq üçün boş yer"/><small>Musiqi macərasının xatirəsi</small></section><button className="button primary print-button" type="button" onClick={() => window.print()}><Printer size={18}/> Diplomu çap et</button></> :
      <div className="feature yellow"><h1>Gələcəyin musiqiçisi</h1><p>Diplomu açmaq üçün üç sehrli notanı tap.</p><div className="certificate-stars" aria-hidden="true">{'★'.repeat(count)}{'☆'.repeat(3-count)}</div><p>Sehrli notalar: {count}/3</p><ul><li><Link to="/">Ana səhifə</Link></li><li><Link to="/aletler">Musiqi alətləri</Link></li><li><Link to="/valideynler">Valideynlər</Link></li></ul></div>}
  </div>
}
export function App() {
  const [notes, setNotes] = useState(readNotes)
  const location = useLocation()
  useEffect(() => {window.scrollTo(0, 0)}, [location.pathname, location.search])
  useEffect(() => { try {localStorage.setItem('doremiland-notes', JSON.stringify(notes))} catch {} }, [notes])
  const note = (page: NotePage) => <BadgeNote collected={notes.includes(page)} onCollect={() => setNotes(previous => previous.includes(page) ? previous : [...previous,page])}/>
  return <><a className="skip" href="#main" onClick={event => {event.preventDefault();document.getElementById('main')?.focus()}}>Məzmuna keç</a><Header count={notes.length}/><main id="main" tabIndex={-1}>
    <Routes>
      <Route path="/" element={<Home note={note('home')}/>}/>
      <Route path="/aletler" element={<Instruments note={note('instruments')}/>}/>
      <Route path="/muellimler" element={<Teachers/>}/>
      <Route path="/macera" element={<Adventure key={location.search}/>}/>
      <Route path="/valideynler" element={<Parents note={note('parents')}/>}/>
      <Route path="/haqqimizda" element={<About/>}/>
      <Route path="/rezervasiya" element={<BookingWizard key={location.search}/>}/>
      <Route path="/elaqe/:channel" element={<ContactPage/>}/>
      <Route path="/diplom" element={<Diploma count={notes.length}/>}/>
      <Route path="*" element={<div className="shell page"><div className="eyebrow">404</div><h1>Bu səhifə tapılmadı</h1><Link className="button primary" to="/">Ana səhifəyə qayıt <ArrowRight size={18}/></Link></div>}/>
    </Routes>
  </main><footer className="site-footer"><div className="shell footer-layout">
    <div><Logo/><p>Bakı, Azərbaycan</p><p>TRIPOD Agency</p><Link className="text-link" to="/diplom">Sehrli notalar: {notes.length}/3</Link></div>
    <div><h2>Əlaqə</h2><p>Nümunə əlaqə məlumatları</p><ContactLinks/></div>
  </div></footer></>
}
