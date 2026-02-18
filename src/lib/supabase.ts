import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY ?? ''

// Allow app to load without valid Supabase so user sees login page and can set up .env.local
const isConfigured =
  Boolean(supabaseUrl && supabaseAnonKey) &&
  !supabaseUrl.startsWith('your_') &&
  supabaseUrl.includes('supabase')

export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-anon-key'
)

export const isSupabaseConfigured = isConfigured
