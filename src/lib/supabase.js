import { createClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && anonKey
  ? createClient(url, anonKey)
  : null;

export const isSupabaseConfigured = Boolean(supabase);

export function supabaseConfigMessage() {
  if (supabase) return null;
  return "Chưa cấu hình VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Copy .env.example thành .env rồi dán publishable/anon key.";
}