import { createClient } from "@supabase/supabase-js"

let cachedClient: ReturnType<typeof createClient> | null = null

function getSupabaseUrl() {
  if (typeof document !== "undefined") return process.env.NEXT_PUBLIC_SUPABASE_URL || ""
  return process.env.NEXT_PUBLIC_SUPABASE_URL || ""
}

function getSupabaseKey() {
  if (typeof document !== "undefined") return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
  return process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ""
}

export function getSupabase() {
  if (cachedClient) return cachedClient

  const url = getSupabaseUrl()
  const key = getSupabaseKey()

  if (!url || !key) {
    if (typeof window !== "undefined") {
      console.warn(
        "Supabase environment variables are not configured. " +
        "Create a .env.local file with NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
      )
    }
    cachedClient = null as any
    return null as any
  }

  cachedClient = createClient(url, key)
  return cachedClient
}
