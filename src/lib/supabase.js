import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const supabaseAnonKey = (
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
    ''
).trim();

export const STORAGE_BUCKET = 'portfolio-uploads';

export const slugify = (value = '') =>
    String(value)
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

export const isSupabaseConfigured = () => {
    return Boolean(
        supabaseUrl &&
        !supabaseUrl.includes('your-project-id') &&
        !supabaseUrl.includes('your-supabase-project-id') &&
        !supabaseUrl.includes('placeholder.supabase.co') &&
        supabaseAnonKey &&
        !supabaseAnonKey.includes('your-anon-key') &&
        !supabaseAnonKey.includes('your-supabase-anon-key') &&
        supabaseAnonKey !== 'placeholder-anon-key'
    );
};

export const supabase = createClient(
    isSupabaseConfigured() ? supabaseUrl : 'https://placeholder.supabase.co',
    isSupabaseConfigured() ? supabaseAnonKey : 'placeholder-anon-key',
    {
        auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
        }
    }
);

export default supabase;
