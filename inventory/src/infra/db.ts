// inventory/infra/db.ts

import dotenv from "dotenv";
dotenv.config();
// import { Pool } from "pg";
// export const pool = new Pool({ connectionString: process.env.DATABASE_URL! });

import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://jjxdopuicklitaesyyko.supabase.co";
const supabaseKey = process.env.SUPABASE_KEY!;
export const supabase = createClient(supabaseUrl, supabaseKey);
