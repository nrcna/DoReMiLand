import {useEffect, useRef, useState} from 'react'
import {ArrowRight, Volume2, VolumeX, Star} from 'lucide-react'
import {Link, useSearchParams} from 'react-router-dom'
import {instruments, islands} from './data'
import {IslandGrid} from './UI'

const notes = [
  ['Do','1',261.63], ['Re','2',293.66], ['Mi','3',329.63], ['Fa','4',349.23],
  ['Sol','5',392], ['La','6',440], ['Si','7',493.88], ['Do','8',523.25],
] as const

export function Adventure() {
  const [search] = useSearchParams()
  const [selected, setSelected] = useState(() => {
    const value = search.get('ada')
    return value !== null && /^[0-3]$/.test(value) ? Number(value) : 1
  })
  const [muted, setMuted] = useState(false)
  const [played, setPlayed] = useState<number[]>([])
  const [achieved, setAchieved] = useState(() => { try {return localStorage.getItem('doremiland-melody') === 'yes'} catch {return false} })
  const audio = useRef<AudioContext | null>(null)
  const island = islands[selected]

  function play(index: number) {
    setPlayed(previous => previous.includes(index) ? previous : [...previous, index])
    if (muted || !window.AudioContext) return
    const context = audio.current ?? new AudioContext()
    audio.current = context
    void context.resume().catch(() => {})
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.type = 'sine'
    oscillator.frequency.value = notes[index][2]
    const start = context.currentTime
    gain.gain.setValueAtTime(.001, start)
    gain.gain.exponentialRampToValueAtTime(.22, start + .025)
    gain.gain.exponentialRampToValueAtTime(.001, start + .65)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start(start)
    oscillator.stop(start + .66)
  }
  useEffect(() => {
    if (played.length >= 4 && !achieved) {
      try {localStorage.setItem('doremiland-melody', 'yes')} catch {}
      setAchieved(true)
    }
  }, [played, achieved])
  useEffect(() => {
    if (selected !== 1) return
    const keydown = (event: KeyboardEvent) => {
      if (event.repeat || event.altKey || event.ctrlKey || event.metaKey || (event.target instanceof HTMLElement && event.target.closest('input,textarea,select,button,a,[contenteditable]'))) return
      const index = notes.findIndex(note => note[1] === event.key)
      if (index !== -1) play(index)
    }
    window.addEventListener('keydown', keydown)
    return () => window.removeEventListener('keydown', keydown)
  }, [selected, muted])
  useEffect(() => () => { if (audio.current) void audio.current.close() }, [])

  return <div className="shell page">
    <div className="eyebrow">DÖRD MUSİQİ ADASI</div><h1>Mimi ilə musiqi macərası</h1>
    <p className="lede">Bir ada seç, alətlərlə tanış ol və yeni səslər kəşf et.</p>
    <IslandGrid selected={selected} onSelect={setSelected}/>
    <section className={'activity ' + island.tone}>
      <div className="split"><h2>{island.name}</h2>{selected === 1 && <button type="button" className="button outline" aria-pressed={muted} onClick={() => setMuted(!muted)}>{muted ? <VolumeX size={19}/> : <Volume2 size={19}/>} Səsi susdur</button>}</div>
      {selected === 1 ? <>
        <p>Rəngli dillərə toxun və ya klaviaturada 1–8 düymələrini bas. Nişanı qazanmaq üçün dörd fərqli notu sına.</p>
        <div className="piano">{notes.map(([label,key], i) => <button type="button" key={key} className={played.includes(i) ? 'played' : ''} onClick={() => play(i)} aria-label={label + ' notu, düymə ' + key}><strong>{label}</strong><small>{key}</small></button>)}</div>
        <p className="tone-caption">Səslər sadə sintez olunmuş notlardır.</p>
        {achieved && <p role="status" className="reward"><Star size={20}/> Melodiya kəşfiyyatçısı nişanını qazandın!</p>}
      </> : <><p>{island.description}</p><div className="discovery">{island.instruments.map(index =>
        <div key={index}><strong>{instruments[index].name}</strong><p>{instruments[index].description}</p></div>)}</div></>}
      <Link to="/rezervasiya" className="button primary">İlk dərsini seç <ArrowRight size={18}/></Link>
    </section>
  </div>
}
