import {ArrowRight, ChevronDown, Drum, Guitar, Mic2, Music2, Piano, Star, UserRound} from 'lucide-react'
import {Link} from 'react-router-dom'
import {useCatalog} from './Catalog'
import {categories, islands, type Instrument, type Teacher} from './data'

const icons = {drum: Drum, piano: Piano, guitar: Guitar, mic: Mic2}

export function IslandGrid({selected, onSelect}: {selected?: number; onSelect?: (i: number) => void}) {
  return <div className="islands">{islands.map((island, i) => {
    const Icon = icons[island.icon]
    const item = <><span className="island-icon"><Icon size={31} strokeWidth={1.7}/></span><strong>{island.name}</strong><span>{island.description}</span><ArrowRight className="island-arrow" size={18}/></>
    const className = 'island ' + island.tone
    return onSelect ? <button type="button" key={island.name} className={className} aria-pressed={selected === i} onClick={() => onSelect(i)}>{item}</button>
      : <Link key={island.name} className={className} to={'/macera?ada=' + i}>{item}</Link>
  })}</div>
}

export function BadgeNote({collected, onCollect}: {collected: boolean; onCollect: () => void}) {
  return collected ? <span className="hidden-note" aria-label="Nota tapılıb"><Star size={19} fill="currentColor"/></span>
    : <button type="button" className="hidden-note" aria-label="Sehrli notanı topla" onClick={onCollect}><Music2 size={22}/></button>
}

export function InstrumentCard({item}: {item: Instrument}) {
  const instrumentIcons: Record<string, typeof Music2> = {Piano, Gitara:Guitar, Nağara:Drum, Baraban:Drum, Qaval:Drum, Vokal:Mic2}
  const Icon = instrumentIcons[item.name] ?? Music2
  return <article className="card instrument-card">
    <div className={'card-art instrument-art ' + ({national:'mint', modern:'lavender', vocal:'yellow'})[item.category]} style={item.image_url ? {backgroundImage: `linear-gradient(90deg,#2c1d43aa,#2c1d43aa),url("${item.image_url}")`} : undefined}>
      {item.image_url ? <img src={item.image_url} alt={item.name} loading="lazy"/> : <Icon size={62} strokeWidth={1.2} aria-hidden="true"/>}
    </div>
    <div className="card-body"><small>{categories[item.category]}</small><h2>{item.name}</h2><p>{item.description}</p>
      <Link className="button primary" to={'/rezervasiya?instrument=' + item.id}>Bu aləti seç <ArrowRight size={17}/></Link>
    </div>
  </article>
}

export function TeacherCard({person}: {person: Teacher}) {
  const {instruments, assignments} = useCatalog()
  const subjects = instruments.filter(item => assignments.some(pair => pair.teacher_id === person.id && pair.instrument_id === item.id))
  return <article className="card teacher-card"><div className="card-art teacher-art lavender">{person.image_url ? <img src={person.image_url} alt={person.full_name} loading="lazy"/> : <UserRound size={64} strokeWidth={1.3} aria-hidden="true"/>}</div><div className="card-body">
    <small>{subjects.map(item => item.name).join(' · ')} müəllimi</small>
    <h2>{person.full_name}</h2>{person.bio && <p>{person.bio}</p>}
    <Link className="text-link" to={'/rezervasiya?teacher=' + person.id}>Dərs vaxtı seç <ArrowRight size={17}/></Link>
  </div></article>
}

const faqs = [
  ['Uşağımın musiqi təcrübəsi olmalıdır?', 'İlk tanışlıq dərsi musiqiyə yeni başlayan 6–12 yaşlı uşaqlar üçün də nəzərdə tutulub.'],
  ['İlk dərs ödənişlidirmi?', 'İlk tanışlıq dərsi tamamilə ödənişsizdir.'],
  ['Hansı dərs formatları var?', 'Fərdi və qrup dərsləri var. Rezervasiya zamanı sizə uyğun formatı seçə bilərsiniz.'],
  ['Rezervasiya nə vaxt təsdiqlənir?', 'Müraciəti göndərdikdən sonra məktəb onu nəzərdən keçirir. Dərs vaxtı təsdiqdən sonra rəsmiləşir.'],
]
export function FAQ() {
  return <div className="faq">{faqs.map(([question, answer]) =>
    <details key={question}><summary>{question}<ChevronDown size={18}/></summary><p>{answer}</p></details>)}</div>
}
