import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || "https://wfjofnwvsfjycymvdeou.supabase.co";
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || "sb_publishable_1fy5P5MzhwlAxSDb-Z8H0w_oGZ5AihZ";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
