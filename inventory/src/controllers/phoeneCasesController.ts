import type { Request, Response } from "express";
import { supabase } from "../infra/db.js";
import type { IPhoneCase } from "../types/types.js";
import { toCamelCase } from "../utils/caseConverter.js";

type ArrayOfPhones = { cases: IPhoneCase[]; test: string };

export async function insertPhoneCases(
  req: Request<{}, any, ArrayOfPhones>,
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
  try {
    const { data, error } = await supabase
      .from("phone_cases")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.error("Supabase query error:", error);
      return res.status(500).json({ error: error.message });
    }

    // map snake_case → camelCase for frontend consistency
    const cases = data?.map(toCamelCase) ?? [];

    res.json(cases);
  } catch (err: any) {
    console.error("Unexpected error:", err);
    res.status(500).json({ error: "Failed to fetch phone cases" });
  }

  // try {
  //   const result = await pool.query(
  //     "SELECT * FROM phone_cases ORDER BY id ASC"
  //   );

  //   const cases = result.rows.map(toCamelCase);

  //   res.json(cases);
  // } catch (err: any) {
  //   console.error(err);
  //   res.status(500).json({ error: "Failed to fetch phone cases" });
  // }
}
