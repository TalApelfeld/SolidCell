import type { Request, Response } from "express";
import type { IPhone } from "../types/types.js";
import { supabase } from "../infra/db.js";
import { toCamelCase } from "../utils/caseConverter.js";

type ArrayOfPhones = { phones: IPhone[] };

export async function insertPhones(
  req: Request<{}, any, ArrayOfPhones>,
  res: Response
) {
  const { phones } = req.body;

  if (!Array.isArray(phones) || phones.length === 0) {
    return res.status(400).json({ error: "Body must be { phones: Phone[] }" });
  }

  // Map camelCase → snake_case to match your Postgres columns
  const rows = phones.map((p) => ({
    slug: p.slug,
    title: p.title,
    brand: p.brand,
    images: p.images, // jsonb
    price_ils: p.priceILS,
    sale_price_ils: p.salePriceILS ?? null,
    rating: p.rating ?? null,
    tags: p.tags, // text[]
    compat: p.compat, // text[]
    sku: p.sku,
    warranty_months: p.warrantyMonths,
    importer_type: p.importerType,
    specs: p.specs, // jsonb
    in_the_box: p.inTheBox, // text[]
    shipping_options: p.shippingOptions, // text[]
    return_policy_url: p.returnPolicyUrl ?? null,
    radiation_info_url: p.radiationInfoUrl ?? null,
    // You can set updated_at here, or (recommended) use a DB trigger to set NOW()
    updated_at: new Date().toISOString(),
  }));

  // Single statement: insert or update on conflict by `slug`
  const { data, error } = await supabase
    .from("phones")
    .upsert(rows, { onConflict: "slug" }) // requires a UNIQUE index/constraint on phones.slug
    .select("slug"); // return something lightweight

  if (error) {
    console.error("Supabase upsert failed:", error);
    return res.status(500).json({ error: error.message });
  }

  return res.status(201).json({ ok: true, count: data?.length ?? 0 });

  //// local postgres approach
  // const client = await pool.connect();
  // try {
  //   await client.query("BEGIN");

  //   const text = `
  //         INSERT INTO phones (
  //           slug, title, brand, images, price_ils, sale_price_ils, rating,
  //           tags, compat, sku, warranty_months, importer_type, specs,
  //           in_the_box, shipping_options, return_policy_url, radiation_info_url, updated_at
  //         )
  //         VALUES (
  //           $1, $2, $3, $4::jsonb, $5, $6, $7,
  //           $8, $9, $10, $11, $12, $13::jsonb,
  //           $14, $15, $16, $17, NOW()
  //         )
  //         ON CONFLICT (slug) DO UPDATE SET
  //           title = EXCLUDED.title,
  //           brand = EXCLUDED.brand,
  //           images = EXCLUDED.images,
  //           price_ils = EXCLUDED.price_ils,
  //           sale_price_ils = EXCLUDED.sale_price_ils,
  //           rating = EXCLUDED.rating,
  //           tags = EXCLUDED.tags,
  //           compat = EXCLUDED.compat,
  //           sku = EXCLUDED.sku,
  //           warranty_months = EXCLUDED.warranty_months,
  //           importer_type = EXCLUDED.importer_type,
  //           specs = EXCLUDED.specs,
  //           in_the_box = EXCLUDED.in_the_box,
  //           shipping_options = EXCLUDED.shipping_options,
  //           return_policy_url = EXCLUDED.return_policy_url,
  //           radiation_info_url = EXCLUDED.radiation_info_url,
  //           updated_at = NOW();
  //       `;

  //   let inserted = 0;
  //   for (const p of phones) {
  //     await client.query(text, [
  //       p.slug,
  //       p.title,
  //       p.brand,
  //       JSON.stringify(p.images), // jsonb
  //       p.priceILS,
  //       p.salePriceILS ?? null,
  //       p.rating ?? null,
  //       p.tags, // text[]
  //       p.compat, // text[]
  //       p.sku,
  //       p.warrantyMonths,
  //       p.importerType,
  //       JSON.stringify(p.specs), // jsonb
  //       p.inTheBox, // text[]
  //       p.shippingOptions, // text[]
  //       p.returnPolicyUrl,
  //       p.radiationInfoUrl,
  //     ]);
  //     inserted++;
  //   }

  //   await client.query("COMMIT");
  //   res.status(201).json({ ok: true, count: inserted });
  // } catch (err: any) {
  //   await client.query("ROLLBACK");
  //   console.error(err);
  //   res.status(500).json({ error: err.message });
  // } finally {
  //   client.release();
  // }
}

export async function getPhones(_req: Request, res: Response) {
  try {
    const { data, error } = await supabase
      .from("phones")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error("Supabase query error:", error);
      return res.status(500).json({ error: error.message });
    }

    // map snake_case → camelCase if you want consistency with your frontend
    const phones = data?.map(toCamelCase) ?? [];

    res.json(phones);
  } catch (err: any) {
    console.error("Unexpected error:", err);
    res.status(500).json({ error: "Failed to fetch phones" });
  }

  //// local postgres approach
  // try {
  //   const result = await pool.query("SELECT * FROM phones ORDER BY id ASC");
  //   // map each row to camelCase
  //   const phones = result.rows.map(toCamelCase);
  //   res.json(phones);
  // } catch (err: any) {
  //   console.error(err);
  //   res.status(500).json({ error: "Failed to fetch phones" });
  // }
}

export async function insertPhonesBulk(
  req: Request<{}, any, ArrayOfPhones>,
  res: Response
) {
  // const { phones } = req.body;
  // if (!Array.isArray(phones) || phones.length === 0) {
  //   return res.status(400).json({ error: "Body must be { phones: Phone[] }" });
  // }
  // const client = await pool.connect();
  // try {
  //   await client.query("BEGIN");
  //   // One query. We pass the entire array as JSON once.
  //   const sql = `
  //     WITH src AS (
  //       SELECT *
  //       FROM jsonb_to_recordset($1::jsonb) AS x (
  //         slug                text,
  //         title               text,
  //         brand               text,
  //         images              jsonb,
  //         "priceILS"          integer,
  //         "salePriceILS"      integer,
  //         rating              numeric,
  //         tags                text[],
  //         compat              text[],
  //         sku                 text,
  //         "warrantyMonths"    integer,
  //         "importerType"      text,
  //         specs               jsonb,
  //         "inTheBox"          text[],
  //         "shippingOptions"   text[],
  //         "returnPolicyUrl"   text,
  //         "radiationInfoUrl"  text
  //       )
  //     )
  //     INSERT INTO phones (
  //       slug, title, brand, images, price_ils, sale_price_ils, rating,
  //       tags, compat, sku, warranty_months, importer_type, specs,
  //       in_the_box, shipping_options, return_policy_url, radiation_info_url, updated_at
  //     )
  //     SELECT
  //       slug, title, brand, images,
  //       "priceILS", "salePriceILS", rating,
  //       tags, compat, sku, "warrantyMonths", "importerType", specs,
  //       "inTheBox", "shippingOptions", "returnPolicyUrl", "radiationInfoUrl", NOW()
  //     FROM src
  //     ON CONFLICT (slug) DO UPDATE SET
  //       title              = EXCLUDED.title,
  //       brand              = EXCLUDED.brand,
  //       images             = EXCLUDED.images,
  //       price_ils          = EXCLUDED.price_ils,
  //       sale_price_ils     = EXCLUDED.sale_price_ils,
  //       rating             = EXCLUDED.rating,
  //       tags               = EXCLUDED.tags,
  //       compat             = EXCLUDED.compat,
  //       sku                = EXCLUDED.sku,
  //       warranty_months    = EXCLUDED.warranty_months,
  //       importer_type      = EXCLUDED.importer_type,
  //       specs              = EXCLUDED.specs,
  //       in_the_box         = EXCLUDED.in_the_box,
  //       shipping_options   = EXCLUDED.shipping_options,
  //       return_policy_url  = EXCLUDED.return_policy_url,
  //       radiation_info_url = EXCLUDED.radiation_info_url,
  //       updated_at         = NOW();
  //   `;
  //   const { rowCount } = await client.query(sql, [JSON.stringify(phones)]);
  //   await client.query("COMMIT");
  //   // rowCount counts inserted+updated rows for INSERT ... ON CONFLICT
  //   return res.status(201).json({ ok: true, count: rowCount });
  // } catch (err: any) {
  //   await client.query("ROLLBACK");
  //   console.error(err);
  //   return res.status(500).json({ error: err.message });
  // } finally {
  //   client.release();
  // }
}
