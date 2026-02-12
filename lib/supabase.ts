import { createClient as createSupabaseClient, type SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

declare global {
    var __supabaseClient: SupabaseClient | undefined
}

export function createClient() {
    if (typeof window === 'undefined') {
        return createSupabaseClient(supabaseUrl, supabaseAnonKey, {
            auth: {
                flowType: 'pkce',
            },
        })
    }

    if (!globalThis.__supabaseClient) {
        globalThis.__supabaseClient = createSupabaseClient(supabaseUrl, supabaseAnonKey, {
            auth: {
                flowType: 'pkce',
            },
        })
    }

    return globalThis.__supabaseClient
}
