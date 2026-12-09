import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'YOUR_SUPABASE_URL'
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY'

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)

const handleLogin = async (email, password) => {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email,
    password: password,
  })
  if (error) alert(error.message);
  else {
    // data.session.access_token contains the JWT you will send to Spring Boot!
    localStorage.setItem('supabase_token', data.session.access_token);
  }
}

const token = localStorage.getItem('supabase_token');

const response = await fetch("http://localhost:8080/api/v1/monitors", {
  headers: {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
  }
});