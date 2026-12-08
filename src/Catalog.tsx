import {createContext, useContext, useEffect, useState, type ReactNode} from 'react'
import {useLocation} from 'react-router-dom'
import {assignments, instruments, teachers, type Instrument, type Slot, type Teacher, type TeacherInstrument} from './data'
import {supabase} from './supabase'

interface CatalogData {
  instruments: Instrument[]
  teachers: Teacher[]
  assignments: TeacherInstrument[]
  slots: Slot[]
}

const CatalogContext = createContext<CatalogData>({instruments, teachers, assignments, slots:[]})
export function useCatalog() {
  return useContext(CatalogContext)
}

export function CatalogProvider({children}: {children: ReactNode}) {
  const {pathname} = useLocation()
  const [catalog, setCatalog] = useState<CatalogData>()
  const [failed, setFailed] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    const client = supabase
    if (!client) return
    let current = true
    async function load() {
      if (!client) return
      try {
        const [items, staff, links, times] = await Promise.all([
          client.from('instruments').select('*').eq('is_active', true).order('name'),
          client.from('teachers').select('*').eq('is_active', true).order('full_name'),
          client.from('teacher_instruments').select('*'),
          client.rpc('doremiland_available_slots'),
        ])
        if ([items,staff,links,times].some(result => result.error)) throw new Error('Catalog unavailable')
        if (current) {
          setCatalog({instruments:items.data ?? [], teachers:staff.data ?? [], assignments:links.data ?? [], slots:times.data ?? []})
          setFailed(false)
        }
      } catch {
        if (current) setFailed(true)
      }
    }
    void load()
    return () => { current = false }
  }, [pathname, attempt])

  if (!supabase) return children
  if (failed) return <main className="shell page"><h1>Dərs məlumatları hazırda əlçatan deyil</h1>
    <button className="button primary" onClick={() => {setFailed(false);retry(attempt+1)}}>Yenidən yoxla</button></main>
  if (!catalog) return <main className="shell page"><p role="status">Dərs məlumatları yüklənir…</p></main>
  return <CatalogContext.Provider value={catalog}>{children}</CatalogContext.Provider>
}
