import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://sathnquwonjuyguzxbej.supabase.co";
const supabaseAnonKey = "sb_publishable_8jveoN8VmZ5lJs_KUiM_NQ_f-ZY1ux8";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
