import {createClient} from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

const fragment = new URLSearchParams(window.location.hash.slice(1))
export const isInviteCallback = window.location.pathname === '/idareetme' &&
  fragment.get('type') === 'invite' && fragment.has('access_token')

export const supabase = url && key ? createClient(url, key) : null
