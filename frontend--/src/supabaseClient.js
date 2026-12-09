import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://tbatloqjgvgoymwmnyph.supabase.co'
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ||
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_6-K7-LvGSMYIkTvWY8CQJw_Ynef4ESt'

export const supabase =
  SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
    : null

export const handleLogin = async (email, password) => {
  if (!supabase) {
    throw new Error('Supabase client is not configured')
  }
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })
  if (error) throw error
  if (data?.session?.access_token) {
    localStorage.setItem('supabase_token', data.session.access_token)
  }
  return data
}

// 1. Sign in with email & password
export async function signInWithEmail(email, password) {
  const data = await handleLogin(email, password)
  return data.session
}

export async function signUpWithEmail(email, password) {
  if (!supabase) {
    throw new Error('Supabase client is not configured')
  }
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  })
  if (error) throw error
  if (data?.session?.access_token) {
    localStorage.setItem('supabase_token', data.session.access_token)
  }
  return data
}

export async function signOut() {
  localStorage.removeItem('supabase_token')
  if (supabase) {
    const { error } = await supabase.auth.signOut()
    if (error) throw error
  }
}

export async function getAccessToken() {
  if (supabase) {
    const { data: { session } } = await supabase.auth.getSession()
    if (session?.access_token) {
      localStorage.setItem('supabase_token', session.access_token)
      return session.access_token
    }
    localStorage.removeItem('supabase_token')
    return null
  }
  return localStorage.getItem('supabase_token')
}

// 2. Helper to call Spring Boot with the current Supabase JWT
export async function apiFetch(path, options = {}) {
  const token = await getAccessToken()
  const baseOrigin = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1').replace(/\/api\/v1\/?$/, '')

  return fetch(`${baseOrigin}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  })
}