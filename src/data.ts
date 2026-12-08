export type Category = 'national' | 'modern' | 'vocal'
export type LessonType = 'individual' | 'group'
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed'

export interface Instrument {
  id: string
  name: string
  category: Category
  description: string
  image_url: string | null
  is_active: boolean
}
export interface Teacher {
  id: string
  full_name: string
  bio: string
  image_url: string | null
  is_active: boolean
}
export interface TeacherInstrument {
  teacher_id: string
  instrument_id: string
}
export interface Slot {
  id: string
  teacher_id: string
  instrument_id: string
  starts_at: string
  ends_at: string
  lesson_type: LessonType
  is_active: boolean
}
export interface Booking {
  id: string
  parent_name: string
  parent_phone: string
  child_age: number
  slot_id: string
  status: BookingStatus
  created_at: string
}

export const categories = {national: 'Milli', modern: 'Müasir', vocal: 'Vokal'} as const
export const formats = {individual: 'Fərdi dərs', group: 'Qrup dərsi'} as const
declare global {
  interface Window {
    doremilandPreviewAssets?: Record<string, string>
  }
}
export function assetUrl(path: string) {
  return window.doremilandPreviewAssets?.[path] ?? path
}

const uuid = (n: number) => '00000000-0000-4000-8000-' + String(n).padStart(12, '0')
const catalog: [string, Category, string, string][] = [
  ['Tar','national','Azərbaycan musiqisinin tanış səsini simlərdə kəşf et.','tar'],
  ['Kamança','national','Yayı simlər üzərindən çək və yeni bir melodiya tap.','kamancha'],
  ['Nağara','national','Fərqli toxunuşlarla öz ritmini qur.','nagara'],
  ['Qaval','national','Barmaqlarınla yüngül və şən ritmlər yarat.','qaval'],
  ['Piano','modern','Ağ və qara dillərlə ilk melodiyanı çal.','piano'],
  ['Gitara','modern','Altı simin hər birində fərqli bir səs tap.','guitar'],
  ['Skripka','modern','Yayla incə və canlı səslər çıxarmağı sına.','violin'],
  ['Baraban','modern','Zərbələri birləşdir və musiqiyə ritm ver.','drums'],
  ['Fleyta','modern','Nəfəsinlə yüngül melodiyalar yarat.','flute'],
  ['Vokal','vocal','Öz səsini kəşf et və sevdiyin notları oxu.','vocals'],
]
export const instruments: Instrument[] = catalog.map(([name, category, description, slug], i) =>
  ({id: uuid(i + 1), name, category, description, image_url: assetUrl(`/assets/instrument-${slug}.webp`), is_active: true}))
const profiles = [
  {name:'Nurcan İsmayılova', instrument:5, image:'/assets/teacher-nurcan.webp'},
  {name:'Mehrin Mustafayeva', instrument:4, image:'/assets/teacher-mehrin.webp'},
  {name:'Laləzər Sərxanova', instrument:6, image:'/assets/teacher-lalezer.webp'},
]
export const teachers: Teacher[] = profiles.map((profile, i) =>
  ({id: uuid(i + 101), full_name: profile.name, bio: '', image_url: assetUrl(profile.image), is_active: true}))
export const assignments: TeacherInstrument[] = profiles.map((profile, i) =>
  ({teacher_id: teachers[i].id, instrument_id: instruments[profile.instrument].id}))
const demoTeacher: Teacher = {
  id: uuid(200), full_name: 'Sınaq müəllimi', bio: '', image_url: null, is_active: true,
}
export const bookingTeachers = [...teachers, demoTeacher]
const bookingAssignments = [...assignments, ...instruments
  .filter(instrument => !assignments.some(pair => pair.instrument_id === instrument.id))
  .map(instrument => ({instrument_id: instrument.id, teacher_id: demoTeacher.id}))]

export const islands = [
  {name:'Ritm adası', tone:'coral', icon:'drum', instruments:[2,3,7], description:'Nağara, qaval və barabanla ritmi tap.'},
  {name:'Melodiya adası', tone:'lavender', icon:'piano', instruments:[4,8], description:'Piano və fleyta ilə notların ardınca get.'},
  {name:'Simlər adası', tone:'mint', icon:'guitar', instruments:[0,1,5,6], description:'Tar, kamança, gitara və skripkanı tanı.'},
  {name:'Səs adası', tone:'yellow', icon:'mic', instruments:[9], description:'Melodiyada səsin necə dəyişdiyini kəşf et.'},
] as const

export function teacherInstruments(teacherId: string) {
  return instruments.filter(instrument => assignments.some(pair => pair.teacher_id === teacherId && pair.instrument_id === instrument.id))
}

export function teachersForBooking(instrumentId: string) {
  return bookingTeachers.filter(teacher => bookingAssignments.some(pair =>
    pair.teacher_id === teacher.id && pair.instrument_id === instrumentId))
}

export function upcomingDemoSlots(instrumentId: string, teacherId: string, lessonType: LessonType): Slot[] {
  const assignment = bookingAssignments.findIndex(pair => pair.teacher_id === teacherId && pair.instrument_id === instrumentId)
  if (assignment < 0) return []
  const parts = new Intl.DateTimeFormat('en', {timeZone:'Asia/Baku', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(new Date())
  const {year, month, day: dayOfMonth} = Object.fromEntries(parts.map(part => [part.type, part.value]))
  const midnight = Date.UTC(Number(year), Number(month) - 1, Number(dayOfMonth), -4)
  const day = 86400000
  const hour = 3600000
  const typeIndex = lessonType === 'individual' ? 0 : 1
  return [1, 3, 5].map((offset, i) => {
    const start = midnight + (offset + assignment) * day + (11 + i * 2 + typeIndex) * hour
    return {id: uuid(start / 60000), teacher_id: teacherId, instrument_id: instrumentId,
      starts_at: new Date(start).toISOString(), ends_at: new Date(start + 30 * 60000).toISOString(),
      lesson_type: lessonType, is_active: true}
  })
}

export const dateLabel = new Intl.DateTimeFormat('az-AZ', {timeZone:'Asia/Baku', dateStyle:'long', timeStyle:'short'})
export function normalizePhone(value: string) {
  if (!/^\+?[\d ()-]+$/.test(value.trim())) return null
  const compact = value.replace(/[ ()-]/g, '')
  const m = /^(?:\+?994|0)?([1-9]\d{8})$/.exec(compact)
  return m ? '+994' + m[1] : null
}
