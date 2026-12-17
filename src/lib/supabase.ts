import { createClient, SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Periksa apakah Supabase sudah diatur dengan URL dan Key valid (bukan placeholder)
export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnonKey &&
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-project-id') &&
  !supabaseAnonKey.includes('your-anon-key')
);

// Inisialisasi Supabase client jika konfigurasi tersedia
export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

/**
 * Cek koneksi Supabase saat runtime
 */
export async function testSupabaseConnection(): Promise<{ ok: boolean; message: string }> {
  if (!isSupabaseConfigured || !supabase) {
    return {
      ok: false,
      message: 'Supabase URL atau Anon Key belum diatur di file .env / Netlify.',
    };
  }

  try {
    const { error } = await supabase.from('profiles').select('id', { count: 'exact', head: true });
    if (error && error.code !== 'PGRST116') {
      return { ok: false, message: `Koneksi Supabase error: ${error.message}` };
    }
    return { ok: true, message: 'Terhubung ke database Supabase secara online.' };
  } catch (err: any) {
    return { ok: false, message: err?.message || 'Gagal menghubungi server Supabase.' };
  }
}
