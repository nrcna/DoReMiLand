import {useState, type FormEvent, type ReactNode} from 'react'
import {categories, dateLabel, formats, type Instrument, type Slot, type Teacher, type TeacherInstrument} from '../data'
import {supabase} from '../supabase'

interface EditorProps {
  instruments: Instrument[]
  teachers: Teacher[]
  slots: Slot[]
  assignments: TeacherInstrument[]
  reload: () => Promise<void>
}

function Editor({heading, rows, save, children}: {
  heading: string
  rows: {id: string; label: string}[]
  save: (form: FormData, id: string) => Promise<void>
  children: (id: string) => ReactNode
}) {
  const [id,setId] = useState('')
  const [busy,setBusy] = useState(false)
  const [message,setMessage] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const data = new FormData(event.currentTarget)
    setBusy(true)
    setMessage('')
    try {
      await save(data,id)
      setMessage('Yadda saxlanıldı.')
    } catch {
      setMessage('Dəyişiklik saxlanılmadı. Dəyərləri yoxlayın.')
    } finally {setBusy(false)}
  }
  return <div className="feature lavender admin-editor">
    <h2>{heading}</h2>
    <label>Qeyd<select value={id} onChange={event => {setId(event.target.value);setMessage('')}} disabled={busy}>
      <option value="">Yeni qeyd</option>{rows.map(row => <option key={row.id} value={row.id}>{row.label}</option>)}
    </select></label>
    <form key={id} onSubmit={submit}>{children(id)}
      <button className="button primary" disabled={busy} type="submit">Yadda saxla</button>
    </form>
    {message && <p role="status">{message}</p>}
  </div>
}

const field = (data:FormData, name:string) => String(data.get(name) ?? '').trim()
function active(value = true) {
  return <label><input type="checkbox" name="active" defaultChecked={value}/> Aktiv</label>
}
function bakuLocal(value?:string) {
  return value ? new Date(Date.parse(value)+4*3600000).toISOString().slice(0,16) : ''
}

export function CatalogEditor({instruments,teachers,slots,assignments,reload}:EditorProps) {
  async function save(table: 'instruments' | 'teachers' | 'lesson_slots', values:Record<string, unknown>, id:string) {
    if (!supabase) throw new Error('Supabase unavailable')
    const request = supabase.from(table)
    const result = id ? await request.update(values).eq('id',id).select('id').single() : await request.insert(values).select('id').single()
    if (result.error) throw result.error
    await reload()
  }
  return <section className="shell page admin-page">
    <div className="admin-editors">
      <Editor heading="Musiqi alətləri" rows={instruments.map(item => ({id:item.id,label:item.name}))}
        save={(data,id) => save('instruments',{name:field(data,'name'),category:field(data,'category'),description:field(data,'description'),image_url:field(data,'image')||null,is_active:data.has('active')},id)}>
        {id => {
          const item = instruments.find(row => row.id === id)
          return <>
            <label>Ad<input name="name" defaultValue={item?.name} maxLength={100} required/></label>
            <label>Kateqoriya<select name="category" defaultValue={item?.category}>
              {Object.entries(categories).map(([key,value]) => <option key={key} value={key}>{value}</option>)}
            </select></label>
            <label>Təsvir<textarea name="description" defaultValue={item?.description}/></label>
            <label>Şəklin ünvanı<input name="image" defaultValue={item?.image_url ?? ''}/></label>
            {active(item?.is_active)}
          </>
        }}
      </Editor>
      <Editor heading="Müəllimlər" rows={teachers.map(person => ({id:person.id,label:person.full_name}))}
        save={(data,id) => save('teachers',{full_name:field(data,'name'),bio:field(data,'bio'),image_url:field(data,'image')||null,is_active:data.has('active')},id)}>
        {id => {
          const person = teachers.find(row => row.id === id)
          return <>
            <label>Ad və soyad<input name="name" defaultValue={person?.full_name} maxLength={100} required/></label>
            <label>Bioqrafiya<textarea name="bio" defaultValue={person?.bio}/></label>
            <label>Şəklin ünvanı<input name="image" defaultValue={person?.image_url ?? ''}/></label>
            {active(person?.is_active)}
          </>
        }}
      </Editor>
      <Editor heading="Müəllimə alət təyin et" rows={[]} save={async data => {
        if (!supabase) throw new Error('Supabase unavailable')
        const {error} = await supabase.from('teacher_instruments').insert({teacher_id:field(data,'teacher'),instrument_id:field(data,'instrument')})
        if (error) throw error
        await reload()
      }}>
        {() => <>
          <label>Müəllim<select name="teacher" required><option value="">Seçin</option>
            {teachers.map(person => <option key={person.id} value={person.id}>{person.full_name}</option>)}
          </select></label>
          <label>Alət<select name="instrument" required><option value="">Seçin</option>
            {instruments.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select></label>
        </>}
      </Editor>
      <Editor heading="Dərs vaxtları" rows={slots.map(slot => ({id:slot.id,label:dateLabel.format(new Date(slot.starts_at))+' · '+(teachers.find(person=>person.id===slot.teacher_id)?.full_name??'')}))}
        save={(data,id) => {
          const [teacher_id,instrument_id] = field(data,'assignment').split(',')
          return save('lesson_slots',{teacher_id,instrument_id,starts_at:field(data,'start')+'+04:00',ends_at:field(data,'end')+'+04:00',lesson_type:field(data,'format'),is_active:data.has('active')},id)
        }}>
        {id => {
          const slot = slots.find(row => row.id === id)
          return <>
            <label>Müəllim və alət<select name="assignment" required defaultValue={slot ? slot.teacher_id+','+slot.instrument_id : ''}>
              <option value="">Seçin</option>
              {assignments.map(pair => {
                const value = pair.teacher_id+','+pair.instrument_id
                return <option key={value} value={value}>{teachers.find(person=>person.id===pair.teacher_id)?.full_name} · {instruments.find(item=>item.id===pair.instrument_id)?.name}</option>
              })}
            </select></label>
            <label>Başlanğıc (Bakı vaxtı)<input name="start" type="datetime-local" defaultValue={bakuLocal(slot?.starts_at)} required/></label>
            <label>Son (Bakı vaxtı)<input name="end" type="datetime-local" defaultValue={bakuLocal(slot?.ends_at)} required/></label>
            <label>Format<select name="format" defaultValue={slot?.lesson_type}>
              {Object.entries(formats).map(([key,value]) => <option key={key} value={key}>{value}</option>)}
            </select></label>
            {active(slot?.is_active)}
          </>
        }}
      </Editor>
    </div>
  </section>
}
