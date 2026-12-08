import {useState} from 'react'
import {dateLabel, type Booking, type BookingStatus, type Instrument, type Slot, type Teacher} from '../data'

const statuses: Record<BookingStatus, string> = {
  pending: 'Gözləyir',
  confirmed: 'Təsdiqlənib',
  cancelled: 'Ləğv edilib',
  completed: 'Tamamlanıb',
}
const transitions: Record<BookingStatus, BookingStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  cancelled: [],
  completed: [],
}

export interface DashboardProps {
  bookings: Booking[]
  instruments: Instrument[]
  teachers: Teacher[]
  slots: Slot[]
  updateStatus: (bookingId: string, status: BookingStatus) => Promise<void>
}

export function Dashboard({bookings, instruments, teachers, slots, updateStatus}: DashboardProps) {
  const [status, setStatus] = useState<BookingStatus | ''>('')
  const [teacher, setTeacher] = useState('')
  const [instrument, setInstrument] = useState('')
  const [date, setDate] = useState('')
  const [updating, setUpdating] = useState<string>()
  const [error, setError] = useState('')
  const slotsById = new Map(slots.map(slot => [slot.id, slot]))
  const localDate = new Intl.DateTimeFormat('sv-SE', {timeZone:'Asia/Baku', dateStyle:'short'})
  const filtered = bookings.filter(booking => {
    const slot = slotsById.get(booking.slot_id)
    return (!status || booking.status === status) &&
      (!teacher || slot?.teacher_id === teacher) &&
      (!instrument || slot?.instrument_id === instrument) &&
      (!date || (slot && localDate.format(new Date(slot.starts_at)) === date))
  })
  const counts = [
    ['Müraciətlər', bookings.length],
    ['Gözləyən', bookings.filter(booking => booking.status === 'pending').length],
    ['Təsdiqlənən', bookings.filter(booking => booking.status === 'confirmed').length],
    ['Aktiv müəllimlər', teachers.filter(person => person.is_active).length],
    ['Aktiv alətlər', instruments.filter(item => item.is_active).length],
    ['Qarşıdakı dərs vaxtları', slots.filter(slot => slot.is_active && Date.parse(slot.starts_at) > Date.now()).length],
  ] as const

  async function save(bookingId: string, next: BookingStatus) {
    setUpdating(bookingId)
    setError('')
    try {
      await updateStatus(bookingId, next)
    } catch {
      setError('Status yenilənmədi. Yenidən cəhd edin.')
    } finally {
      setUpdating(undefined)
    }
  }

  return <section className="shell page admin-page">
    <h1>İdarəetmə paneli</h1>
    <dl className="admin-metrics">{counts.map(([label, count]) =>
      <div key={label}><dt>{label}</dt><dd>{count}</dd></div>
    )}</dl>
    <h2>Rezervasiya müraciətləri</h2>
    <div className="admin-filters">
      <label>Status <select value={status} onChange={event => setStatus(event.target.value as BookingStatus | '')}>
        <option value="">Hamısı</option>
        {Object.entries(statuses).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
      <label>Müəllim <select value={teacher} onChange={event => setTeacher(event.target.value)}>
        <option value="">Hamısı</option>
        {teachers.map(person => <option key={person.id} value={person.id}>{person.full_name}</option>)}
      </select></label>
      <label>Alət <select value={instrument} onChange={event => setInstrument(event.target.value)}>
        <option value="">Hamısı</option>
        {instruments.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
      </select></label>
      <label>Dərs tarixi <input type="date" value={date} onChange={event => setDate(event.target.value)}/></label>
    </div>
    {error && <p className="error" role="alert">{error}</p>}
    {filtered.length === 0 ? <p>Bu seçimlərə uyğun müraciət yoxdur.</p> : <div className="admin-table"><table>
      <thead><tr><th scope="col">Valideyn</th><th scope="col">Əlaqə</th><th scope="col">Uşağın yaşı</th><th scope="col">Dərsin vaxtı</th><th scope="col">Status</th><th scope="col">Statusu dəyiş</th></tr></thead>
      <tbody>{filtered.map(booking => {
        const slot = slotsById.get(booking.slot_id)
        return <tr key={booking.id}>
          <td>{booking.parent_name}</td><td>{booking.parent_phone}</td><td>{booking.child_age}</td>
          <td>{slot ? dateLabel.format(new Date(slot.starts_at)) : 'Vaxt mövcud deyil'}</td>
          <td>{statuses[booking.status]}</td>
          <td>{transitions[booking.status].length === 0 ? '—' : <select aria-label={booking.parent_name + ' üçün yeni status'} value="" disabled={updating !== undefined} onChange={event => {
            const next = transitions[booking.status].find(value => value === event.target.value)
            if (next) void save(booking.id, next)
          }}>
            <option value="">{updating === booking.id ? 'Yadda saxlanılır…' : 'Seçin'}</option>
            {transitions[booking.status].map(next => <option key={next} value={next}>{statuses[next]}</option>)}
          </select>}</td>
        </tr>
      })}</tbody>
    </table></div>}
  </section>
}
