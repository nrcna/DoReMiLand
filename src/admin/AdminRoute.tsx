import {useEffect, useState, type FormEvent} from 'react'
import {LockKeyhole} from 'lucide-react'
import {isInviteCallback, supabase} from '../supabase'
import {Dashboard, type DashboardProps} from './Dashboard'

import {CatalogEditor} from './CatalogEditor'
import type {TeacherInstrument} from '../data'

type AdminData = Omit<DashboardProps, 'updateStatus'> & {assignments: TeacherInstrument[]}

async function readAdmin() {
  if (!supabase) return null
  const {data: allowed, error} = await supabase.rpc('doremiland_is_admin')
  if (error) throw error
  if (allowed !== true) return null
  const [bookings, instruments, teachers, slots, assignments] = await Promise.all([
    supabase.from('bookings').select('*').order('created_at', {ascending: false}),
    supabase.from('instruments').select('*'),
    supabase.from('teachers').select('*'),
    supabase.from('lesson_slots').select('*'),
    supabase.from('teacher_instruments').select('*'),
  ])
  const failure = [bookings, instruments, teachers, slots, assignments].find(result => result.error)
  if (failure?.error) throw failure.error
  return {bookings:bookings.data ?? [], instruments:instruments.data ?? [], teachers:teachers.data ?? [], slots:slots.data ?? [], assignments:assignments.data ?? []}
}

export function AdminRoute() {
  const [settingPassword, setSettingPassword] = useState(false)
  const [data, setData] = useState<AdminData | null>(null)
  const [busy, setBusy] = useState(!!supabase)
  const [message, setMessage] = useState('')
  useEffect(() => {
    let mounted = true
    const subscription = supabase?.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT' && mounted) setData(null)
    }).data.subscription
    async function resume() {
      try {
        const session = await supabase?.auth.getSession()
        if (session?.data.session) {
          if (isInviteCallback) {
            const {data: allowed, error} = await supabase!.rpc('doremiland_is_admin')
            if (error || allowed !== true) throw new Error('Invite not authorized')
            if (mounted) setSettingPassword(true)
          } else {
            const next = await readAdmin()
            if (mounted) setData(next)
          }
        }
      } catch {
        if (mounted) setMessage('Admin sessiyasını yoxlamaq mümkün olmadı.')
      } finally {
        if (mounted) setBusy(false)
      }
    }
    void resume()
    return () => { mounted = false; subscription?.unsubscribe() }
  }, [])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || busy) return
    const form = new FormData(event.currentTarget)
    setBusy(true)
    setMessage('')
    try {
      const {error} = await supabase.auth.signInWithPassword({
        email:String(form.get('email')).trim(), password:String(form.get('password')),
      })
      if (error) throw error
      const next = await readAdmin()
      if (!next) {
        await supabase.auth.signOut()
        setMessage('Bu hesabın admin icazəsi yoxdur.')
      } else {
        setData(next)
      }
    } catch {
      setMessage('Giriş mümkün olmadı. Məlumatları yoxlayıb yenidən cəhd edin.')
    } finally {
      setBusy(false)
    }
  }

  async function savePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!supabase || busy || !settingPassword) return
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    if (password.length < 12 || password !== form.get('confirm')) {
      setMessage('Şifrələr eyni olmalı və ən azı 12 simvol olmalıdır.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const {error} = await supabase.auth.updateUser({password})
      if (error) throw error
      const next = await readAdmin()
      if (!next) throw new Error('Admin permission missing')
      setSettingPassword(false)
      setData(next)
    } catch {
      setMessage('Şifrəni saxlamaq mümkün olmadı. Yenidən cəhd edin.')
    } finally {
      setBusy(false)
    }
  }

  async function signOut() {
    if (!supabase) return
    const {error} = await supabase.auth.signOut()
    if (error) setMessage('Sessiyadan çıxmaq mümkün olmadı. Yenidən cəhd edin.')
    else {setData(null);setMessage('')}
  }

  if (data) return <main>
    <div className="shell admin-actions"><button className="button outline" onClick={() => void signOut()}>Çıxış</button></div>
    {message && <p className="shell error" role="alert">{message}</p>}
    <Dashboard {...data} updateStatus={async (id, status) => {
      if (!supabase) throw new Error('Supabase unavailable')
      const {error} = await supabase.rpc('doremiland_update_booking',{p_booking_id:id,p_status:status})
      if (error) throw error
      setData(previous => previous && ({...previous, bookings:previous.bookings.map(booking =>
        booking.id === id ? {...booking, status} : booking)}))
    }}/>
    <CatalogEditor {...data} reload={async () => {
      const next = await readAdmin()
      setData(next)
      if (!next) throw new Error('Admin access unavailable')
    }}/>
  </main>
  return <main className="shell page admin-page">
    <div className="feature lavender admin-login">
      <LockKeyhole size={27} aria-hidden="true"/>
      <h1>İdarəetmə paneli</h1>
      {settingPassword ? <form onSubmit={savePassword}>
        <p>Admin hesabın üçün şifrə təyin et.</p>
        <label>Yeni şifrə <input name="password" type="password" autoComplete="new-password" minLength={12} required/></label>
        <label>Şifrəni təkrar yaz <input name="confirm" type="password" autoComplete="new-password" minLength={12} required/></label>
        <button className="button primary" type="submit" disabled={busy}>Şifrəni saxla</button>
      </form> : supabase ? <form onSubmit={signIn}>
        <label>E-poçt <input name="email" type="email" autoComplete="username" required/></label>
        <label>Şifrə <input name="password" type="password" autoComplete="current-password" required/></label>
        <button type="submit" className="button primary" disabled={busy}>{busy ? 'Yoxlanılır…' : 'Daxil ol'}</button>
      </form> : <p>Admin girişi hazırda əlçatan deyil.</p>}
      {message && <p className="error" role="alert">{message}</p>}
    </div>
  </main>
}
