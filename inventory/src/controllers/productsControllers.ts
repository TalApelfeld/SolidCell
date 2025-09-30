import type { Request, Response } from "express";
import type { IPhone, IPhoneCase } from "../types/types.js";
import { pool, supabase } from "../infra/db.js";
import { toCamelCase } from "../utils/caseConverter.js";

type ArrayOfPhones = { phones: IPhone[] };
type ArrayOfPhoneCases = { cases: IPhoneCase[]; test: string };

// # PHONES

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
  // local postgres approach
  try {
    const result = await pool.query("SELECT * FROM phones ORDER BY id ASC");

    // map each row to camelCase
    const phones = result.rows;
    res.json(phones);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch phones" });
  }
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

// # PHONE CASES
export async function insertPhoneCases(
  req: Request<{}, any, ArrayOfPhoneCases>,
  res: Response
) {
  const { cases } = req.body;

  if (!Array.isArray(cases) || cases.length === 0) {
    return res
      .status(400)
      .json({ error: "Body must be { cases: PhoneCase[] }" });
  }

  // Map camelCase → snake_case to match Postgres columns
  const rows = cases.map((c) => ({
    slug: c.slug,
    title: c.title,
    brand: c.brand,
    images: c.images ?? [], // jsonb
    price_ils: c.priceILS,
    sale_price_ils: c.salePriceILS ?? null,
    rating: c.rating ?? null,
    tags: c.tags ?? [], // text[]
    compat_models: c.compat ?? [], // text[]
    sku: c.sku ?? null,
    warranty_months: c.warrantyMonths ?? null,
    importer_type: c.importerType ?? null,
    specs: c.specs ?? {}, // jsonb
    in_the_box: c.inTheBox ?? [], // text[]
    shipping_options: c.shippingOptions ?? [], // text[]
    return_policy_url: c.returnPolicyUrl ?? null,
    updated_at: new Date().toISOString(), // or use a DB trigger
  }));

  // Optional guard for NOT NULL columns
  const missingPrice = rows.filter((r) => r.price_ils == null);
  if (missingPrice.length) {
    return res.status(400).json({
      error: "priceILS is required for all cases",
      slugs: missingPrice.map((x) => x.slug),
    });
  }

  // Single statement: insert or update on conflict by `slug`
  const { data, error } = await supabase
    .from("phone_cases")
    .upsert(rows, { onConflict: "slug" }) // requires UNIQUE(phone_cases.slug)
    .select("slug"); // return something lightweight

  if (error) {
    console.error("Supabase upsert failed:", error);
    return res.status(500).json({ error: error.message });
  }

  return res.status(201).json({
    ok: true,
    count: data?.length ?? 0,
    slugs: data?.map((d) => d.slug) ?? [],
  });

  //// local postgres approach
  // const sql = `
  //   INSERT INTO phone_cases (
  //     slug, title, brand, images, price_ils, sale_price_ils, rating,
  //     tags, compat_models, sku, warranty_months, importer_type, specs,
  //     in_the_box, shipping_options, return_policy_url, updated_at
  //   ) VALUES (
  //     $1, $2, $3, $4::jsonb, $5, $6, $7,
  //     $8, $9, $10, $11, $12, $13::jsonb,
  //     $14, $15, $16, NOW()
  //   )
  //   ON CONFLICT (slug) DO UPDATE SET
  //     title = EXCLUDED.title,
  //     brand = EXCLUDED.brand,
  //     images = EXCLUDED.images,
  //     price_ils = EXCLUDED.price_ils,
  //     sale_price_ils = EXCLUDED.sale_price_ils,
  //     rating = EXCLUDED.rating,
  //     tags = EXCLUDED.tags,
  //     compat_models = EXCLUDED.compat_models,
  //     sku = EXCLUDED.sku,
  //     warranty_months = EXCLUDED.warranty_months,
  //     importer_type = EXCLUDED.importer_type,
  //     specs = EXCLUDED.specs,
  //     in_the_box = EXCLUDED.in_the_box,
  //     shipping_options = EXCLUDED.shipping_options,
  //     return_policy_url = EXCLUDED.return_policy_url,
  //     updated_at = NOW();
  // `;

  // const client = await pool.connect();
  // try {
  //   await client.query("BEGIN");

  //   for (const c of cases) {
  //     await client.query(sql, [
  //       c.slug,
  //       c.title,
  //       c.brand,
  //       JSON.stringify(c.images),
  //       c.priceILS,
  //       c.salePriceILS ?? null,
  //       c.rating ?? null,
  //       c.tags,
  //       c.compat,
  //       c.sku,
  //       c.warrantyMonths,
  //       c.importerType,
  //       JSON.stringify(c.specs),
  //       c.inTheBox,
  //       c.shippingOptions,
  //       c.returnPolicyUrl ?? null,
  //     ]);
  //   }

  //   await client.query("COMMIT");
  //   res.status(201).json({ ok: true, count: cases.length });
  // } catch (err: any) {
  //   await client.query("ROLLBACK");
  //   console.error(err);
  //   res.status(500).json({ error: err.message });
  // } finally {
  //   client.release();
  // }
}

export async function getPhoneCases(_req: Request, res: Response) {
  // try {
  //   const { data, error } = await supabase
  //     .from("phone_cases")
  //     .select("*")
  //     .order("id", { ascending: true });

  //   if (error) {
  //     console.error("Supabase query error:", error);
  //     return res.status(500).json({ error: error.message });
  //   }

  //   // map snake_case → camelCase for frontend consistency
  //   const cases = data?.map(toCamelCase) ?? [];

  //   res.json(cases);
  // } catch (err: any) {
  //   console.error("Unexpected error:", err);
  //   res.status(500).json({ error: "Failed to fetch phone cases" });
  // }

  try {
    const result = await pool.query(
      "SELECT * FROM phone_cases ORDER BY id ASC"
    );

    const cases = result.rows;

    res.json(cases);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch phone cases" });
  }
}

//# ALL PRODUCTS
export async function getProducts(req: Request, res: Response) {
  const data = await pool.query("SELECT * FROM detailed_inventory");

  res.status(200).json({ count: data.rowCount, data: data.rows });
}

export async function addProduct(req: Request, res: Response) {
  const data = {
    id: "52",
    slug: "TESTTT",
    title: "TEST",
    brand: "Apple",
    images: [
      "https://images.pexels.com/photos/4588065/pexels-photo-4588065.jpeg",
      "https://images.pexels.com/photos/7562313/pexels-photo-7562313.jpeg",
    ],
    price_ils: "189.00",
    sale_price_ils: null,
    rating: "4.4",
    tags: ["magsafe", "clear"],
    compat: [
      "iPhone 16",
      "iPhone 16 Plus",
      "iPhone 16 Pro",
      "iPhone 16 Pro Max",
    ],
    sku: "APL-CASE-16-TTo",
    warranty_months: 12,
    importer_type: "official",
    specs: {
      הגנה: "עד 2 מטר נפילה",
      חומר: "פוליקרבונט",
      שקיפות: "כן",
      "תאימות MagSafe": "כן",
    },
    in_the_box: ["כיסוי שקוף", "מדריך התקנה"],
    shipping_options: ["courier", "locker"],
    return_policy_url: "/returns",
    radiation_info_url: "null",
    product_type: "phone_case",
  };

  const query = `
    INSERT INTO detailed_inventory 
    (id, slug, title, brand, images, price_ils, sale_price_ils, rating, tags, 
     compat, sku, warranty_months, importer_type, specs, in_the_box, 
     shipping_options, return_policy_url, radiation_info_url, product_type)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19)
    RETURNING *
  `;

  const values = [
    data.id,
    data.slug,
    data.title,
    data.brand,
    JSON.stringify(data.images), // ← Stringify
    data.price_ils,
    data.sale_price_ils,
    data.rating,
    data.tags, // ← Stringify
    data.compat, // ← Stringify
    data.sku,
    data.warranty_months,
    data.importer_type,
    JSON.stringify(data.specs), // ← Stringify
    data.in_the_box,
    data.shipping_options, // ← Stringify
    data.return_policy_url,
    data.radiation_info_url,
    data.product_type,
  ];

  try {
    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: "Failed to insert product" });
  }
}
