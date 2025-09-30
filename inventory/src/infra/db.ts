// inventory/infra/db.ts

import dotenv from "dotenv";
dotenv.config({
  path: `.env.${process.env.NODE_ENV}`,
});

import { createClient } from "@supabase/supabase-js";
import { Pool } from "pg";

export const pool = new Pool({
  user: `${process.env.DB_USER}`,
  //// TODO : change on prod
  host: `${process.env.HOST}`,
  database: "inventory",
  password: `${process.env.DB_PASSWORD}`,
  port: 5432,
});

async function connectAndQueryWithPool() {
  let client;
  try {
    client = await pool.connect(); // Get a client from the pool
    console.log("Connected to PostgreSQL via pool!");

    const res = await client.query("SELECT NOW()");
    console.log("Current time from DB:", res.rows[0].now);
  } catch (err) {
    console.error("Connection error");
  } finally {
    if (client) {
      client.release(); // Release the client back to the pool
    }
  }
}
connectAndQueryWithPool();

const supabaseUrl = "https://jjxdopuicklitaesyyko.supabase.co";
const supabaseKey = process.env.SUPABASE_KEY!;
export const supabase = createClient(supabaseUrl, supabaseKey);
