import type { Request, Response } from "express";
import { pool, supabase } from "../infra/db.js";

export async function addFavourite(req: Request, res: Response) {
  // console.log(req.body);
  const { userId, sku } = req.body;
  // const { data, error } = await supabase
  //   .from("favourites")
  //   .insert([{ user_id: userId, sku: sku }])
  //   .select();
  // res.status(200).json(data);

  try {
    const data = await pool.query(
      "INSERT INTO favourites (user_id,sku) VALUES ($1,$2)",
      [userId, sku]
    );
    res.status(200).json({ created: sku });
  } catch (error) {
    console.log(error);
  }
}

export async function getFavourites(req: Request, res: Response) {
  const { userId } = req.body;

  try {
    const data = await pool.query(
      `SELECT 
          slug,
          title,
          brand,
          images,
          price_ils,
          sale_price_ils,
          rating,
          tags,
          fav.sku,
          warranty_months,
          importer_type,
          specs,
          in_the_box,
          shipping_options,
          return_policy_url,
          radiation_info_url
          FROM favourites AS fav JOIN detailed_inventory AS di ON fav.sku = di.sku
          WHERE fav.user_id = $1
          ORDER BY fav.created_at DESC;
      `,
      [userId]
    );

    res.status(200).json({ data: data.rows });
  } catch (error) {
    console.log(error);
  }
}

export async function deleteFavourite(req: Request, res: Response) {
  const { userId, sku } = req.query;

  await pool.query("DELETE FROM favourites WHERE user_id = $1 AND sku = $2", [
    userId,
    sku,
  ]);

  const result = await pool.query(
    `SELECT 
          slug,
          title,
          brand,
          images,
          price_ils,
          sale_price_ils,
          rating,
          tags,
          fav.sku,
          warranty_months,
          importer_type,
          specs,
          in_the_box,
          shipping_options,
          return_policy_url,
          radiation_info_url
          FROM favourites AS fav JOIN detailed_inventory AS di ON fav.sku = di.sku
          WHERE fav.user_id = $1
          ORDER BY fav.created_at DESC;`,
    [userId]
  );

  console.log(result.rows);
  res.status(200).json(result.rows);
}
