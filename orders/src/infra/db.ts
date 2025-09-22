// orders/infra/db.ts
import dotenv from "dotenv";
dotenv.config();
import { Pool } from "pg";
import { createClient } from "@supabase/supabase-js";

export const pool = new Pool({ connectionString: process.env.DATABASE_URL! });

const supabaseUrl = "https://iofuqnkrfspuwdolfkih.supabase.co";
const supabaseKey = process.env.SUPABASE_KEY!;
export const supabase = createClient(supabaseUrl, supabaseKey);
