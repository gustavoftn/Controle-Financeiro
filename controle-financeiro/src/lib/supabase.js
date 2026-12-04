import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

/** false quando o .env.local não foi criado (ou está fora da pasta do projeto). */
export const supabaseConfigurado = Boolean(url && key)

export const supabase = supabaseConfigurado ? createClient(url, key) : null
