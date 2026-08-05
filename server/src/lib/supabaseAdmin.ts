import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

export const SUPABASE_URL = process.env.SUPABASE_URL || "https://wfjofnwvsfjycymvdeou.supabase.co";
export const SUPABASE_KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_PUBLISHABLE_KEY || "your_supabase_secret_key_here";
export const SUPABASE_JWKS_URL = process.env.SUPABASE_JWKS_URL || "https://wfjofnwvsfjycymvdeou.supabase.co/auth/v1/.well-known/jwks.json";

export const supabaseAdmin = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export const getSupabaseUserClient = (jwt: string) => {
  return createClient(SUPABASE_URL, process.env.SUPABASE_PUBLISHABLE_KEY || process.env.SUPABASE_ANON_KEY || "sb_publishable_1fy5P5MzhwlAxSDb-Z8H0w_oGZ5AihZ", {
    global: {
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    },
  });
};
