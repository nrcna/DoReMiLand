import {useRef, useState, type FormEvent} from 'react'
import {useSearchParams, Link} from 'react-router-dom'
import {Check, ChevronLeft, ArrowRight} from 'lucide-react'
import {dateLabel, formats, normalizePhone, teacherInstruments, teachersForBooking, upcomingDemoSlots, type LessonType} from './data'

import {useCatalog} from './Catalog'
import {supabase} from './supabase'

const steps = ['Alət', 'Müəllim', 'Format', 'Vaxt', 'Valideyn', 'Yekun']

export function BookingWizard() {
  const [query] = useSearchParams()
  const {teachers, instruments, assignments, slots: availableSlots} = useCatalog()
  const availableTeachers = (id: string) => supabase
    ? teachers.filter(person => assignments.some(pair => pair.teacher_id === person.id && pair.instrument_id === id))
    : teachersForBooking(id)
  const presetTeacher = teachers.find(teacher => teacher.id === query.get('teacher'))
  const allowedInstruments = presetTeacher ? instruments.filter(item => supabase
    ? assignments.some(pair => pair.teacher_id === presetTeacher.id && pair.instrument_id === item.id)
    : teacherInstruments(presetTeacher.id).some(subject => subject.id === item.id)) : instruments
  const presetInstrument = allowedInstruments.find(instrument => instrument.id === query.get('instrument'))
  const initialInstrument = presetInstrument ?? (allowedInstruments.length === 1 ? allowedInstruments[0] : undefined)
  const [instrumentId, setInstrument] = useState(initialInstrument?.id ?? '')
  const [teacherId, setTeacher] = useState(presetTeacher?.id ?? availableTeachers(initialInstrument?.id ?? '')[0]?.id ?? '')
  const [format, setFormat] = useState<LessonType | ''>('')
  const [slotId, setSlot] = useState('')
  const [unavailableSlots, setUnavailableSlots] = useState<string[]>([])
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [age, setAge] = useState('')
  const [step, setStep] = useState(0)
  const [error, setError] = useState('')
  const [complete, setComplete] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const pending = useRef(false)
  const compatible = availableTeachers(instrumentId)
  const slots = supabase ? availableSlots.filter(slot => slot.instrument_id === instrumentId && slot.teacher_id === teacherId && slot.lesson_type === format && !unavailableSlots.includes(slot.id))
    : format ? upcomingDemoSlots(instrumentId, teacherId, format) : []
  const selectedSlot = slots.find(slot => slot.id === slotId)
  const contactValid = name.trim().length >= 2 && normalizePhone(phone) && /^(?:[6-9]|1[012])$/.test(age)
  const valid = [!!instrumentId, compatible.some(person => person.id === teacherId), !!format, !!selectedSlot, !!contactValid]

  async function advance() {
    if (pending.current) return
    if (step < 5 && !valid[step]) {
      setError(step === 4 ? 'Adı və telefon nömrəsini yoxlayın. Yaş 6–12 aralığında olmalıdır.' : ['Əvvəlcə musiqi alətini seçin.', 'Davam etmək üçün müəllimi seçin.', 'Dərsin formatını seçin.', 'Sizə uyğun tarix və saatı seçin.'][step])
      return
    }
    if (step === 5) {
      if (!valid.every(Boolean)) {
        setError('Zəhmət olmasa əvvəlki seçimləri yenidən yoxlayın.')
        return
      }
      if (!supabase) {setComplete(true);return}
      pending.current = true
      setSubmitting(true)
      setError('')
      try {
        const {error} = await supabase.rpc('doremiland_reserve', {
          p_slot_id:slotId, p_parent_name:name.trim(), p_parent_phone:normalizePhone(phone), p_child_age:Number(age),
        })
        if (error?.code === '23505' || error?.code === 'P0001') {
          setUnavailableSlots(previous => [...previous,slotId])
          setSlot('')
          setStep(3)
          setError('Bu vaxt artıq boş deyil. Başqa vaxt seçin.')
        } else if (error) throw error
        else setComplete(true)
      } catch {
        setError('Müraciət göndərilmədi. Yenidən cəhd edin.')
      } finally {
        pending.current = false
        setSubmitting(false)
      }
      return
    }
    setError('')
    setStep(step + 1)
  }

  return <div className="shell page booking-page">
    <div className="eyebrow">BAKI · 6–12 YAŞ</div>
    <h1>Ödənişsiz ilk dərs</h1>
    <p className="lede">Sevdiyiniz aləti və sizə uyğun vaxtı seçərək ilk musiqi addımını planlaşdırın.</p>
    <div className="booking-panel">
      {!supabase && <p className="demo">Sınaq rejimi. Yalnız uydurma əlaqə məlumatları daxil edin.</p>}
      {complete ? <div role="status" className="success">
        <Check size={38}/><h2>{supabase ? "Müraciət göndərildi!" : "Sınaq tamamlandı!"}</h2><p>{supabase ? "Məktəb müraciətinizi yoxlayıb sizinlə əlaqə saxlayacaq." : "Bu, sınaq müraciəti idi. Real rezervasiya yaradılmadı."}</p>
        <Link className="button primary" to="/">Ana səhifəyə qayıt</Link>
      </div> : <>
        <ol className="steps">{steps.map((label, i) =>
          <li key={label} aria-current={step === i ? 'step' : undefined}><span>{i < step ? '✓' : i + 1}</span>{label}</li>)}</ol>
        <form onSubmit={(event: FormEvent<HTMLFormElement>) => {event.preventDefault();advance()}} noValidate>
          <h2>{['Musiqi alətini seçin','Müəllimi seçin','Dərsin formatını seçin','Tarix və saatı seçin','Valideynin əlaqə məlumatı','Müraciəti yoxlayın'][step]}</h2>
          {step === 0 && <div className="fields"><label htmlFor="booking-instrument">Alət</label><select id="booking-instrument" value={instrumentId} onChange={e => {
            const next = e.target.value
            setInstrument(next)
            setTeacher(availableTeachers(next)[0]?.id ?? '')
            setError('')
            setSlot('')
          }}><option value="">Alət seçin</option>{allowedInstruments.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></div>}
          {step === 1 && (compatible.length ? <div className="fields"><label htmlFor="booking-teacher">Müəllim</label><select id="booking-teacher" value={teacherId} onChange={e => {setTeacher(e.target.value);setSlot('')}}><option value="">Müəllim seçin</option>{compatible.map(person => <option key={person.id} value={person.id}>{person.full_name}</option>)}</select></div> : <p>Bu alət üzrə hazırda müəllim seçimi açıq deyil. Geri qayıdıb başqa alət seçin.</p>)}
          {step === 2 && <div className="choices">{(Object.keys(formats) as LessonType[]).map(key =>
            <label key={key}><input type="radio" name="format" checked={format === key} onChange={() => {setFormat(key);setSlot('')}}/>{formats[key]}</label>)}</div>}
          {step === 3 && <><p>Bakı vaxtı ilə</p>{slots.length ? <div className="choices">{slots.map(slot =>
            <label key={slot.id}><input type="radio" name="slot" checked={slotId === slot.id} onChange={() => setSlot(slot.id)}/>{dateLabel.format(new Date(slot.starts_at))}</label>)}</div> : <p>Bu seçim üçün boş vaxt görünmür. Əvvəlki addıma qayıdın.</p>}</>}
          {step === 4 && <div className="fields">
            <label>Valideynin adı<input value={name} maxLength={100} onChange={e => setName(e.target.value)} placeholder="Nümunə: Aysel" required /></label>
            <label>Əlaqə nömrəsi<input value={phone} type="tel" maxLength={25} onChange={e => setPhone(e.target.value)} placeholder="+994 50 000 00 00" required /></label>
            <label>Uşağın yaşı<input value={age} type="number" min={6} max={12} onChange={e => setAge(e.target.value)} required /></label>
          </div>}
          {step === 5 && <><dl className="review">
            <div><dt>Alət</dt><dd>{instruments.find(item => item.id === instrumentId)?.name}</dd></div>
            <div><dt>Müəllim</dt><dd>{compatible.find(person => person.id === teacherId)?.full_name}</dd></div>
            <div><dt>Format</dt><dd>{format && formats[format]}</dd></div>
            <div><dt>Tarix və saat</dt><dd>{selectedSlot && dateLabel.format(new Date(selectedSlot.starts_at))}</dd></div>
            <div><dt>Valideyn</dt><dd>{name} · {normalizePhone(phone)}</dd></div>
            <div><dt>Uşağın yaşı</dt><dd>{age}</dd></div>
          </dl><strong>İlk dərs — ödənişsiz</strong><p>Yayımlanmış saytda müraciət məktəb tərəfindən təsdiqləndikdən sonra dərs rəsmiləşəcək.</p></>}
          {error && <p className="error" role="alert">{error}</p>}
          <div className="wizard-actions">
            {step > 0 && <button type="button" className="button outline" disabled={submitting} onClick={() => {setStep(step - 1);setError('')}}><ChevronLeft size={18}/> Geri</button>}
            <button className="button primary" type="submit" disabled={submitting} onClick={event => {event.preventDefault();advance()}}>{submitting ? 'Göndərilir…' : step === 5 ? (supabase ? 'Müraciəti göndər' : 'Sınaq müraciətini göndər') : 'Davam et'} <ArrowRight size={18}/></button>
          </div>
        </form>
      </>}
    </div>
  </div>
}
