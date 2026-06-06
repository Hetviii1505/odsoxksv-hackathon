import { createClient } from '@supabase/supabase-js';

// Hardcoding these directly bypasses any Next.js environment variable loading bugs!
const supabaseUrl = "https://wofearkcmzkhlnbjuful.supabase.co"; 
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndvZmVhcmtjbXpraGxuYmp1ZnVsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA2ODUxMTQsImV4cCI6MjA5NjI2MTExNH0.y-0l94w6fYyzjoFBRroxtS0cXO34yEJ-9u_zyohCbHU";

if (!supabaseUrl || !supabaseUrl.startsWith('http')) {
  throw new Error('Please paste your real Supabase Project URL inside lib/supabase.ts');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);