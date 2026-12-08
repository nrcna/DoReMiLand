const url = URL.parse(process.env.VITE_SUPABASE_URL ?? '')
const key = process.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ''

if (url?.protocol !== 'https:' || url.username || url.password) {
  console.error('Production requires a valid HTTPS VITE_SUPABASE_URL.')
  process.exit(1)
}

if (!/^sb_publishable_[A-Za-z0-9_-]+$/.test(key)) {
  console.error('Production requires a Supabase publishable key in VITE_SUPABASE_PUBLISHABLE_KEY.')
  process.exit(1)
}
