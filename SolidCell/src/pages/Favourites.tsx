import { useEffect, useState } from "react";

import useAuth from "../hooks/useAuth";
import FavouritesCard from "../components/Favourites/FavouritesCard";
import { ProductDetailDTO } from "../types";

export default function Favourites() {
  const { user } = useAuth();
  const [products, setProducts] = useState<ProductDetailDTO[]>([]);

  async function getFavourites() {
    const res = await fetch("http://localhost:8000/inventory/favourites/fav", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId: user?.id }),
    });
    const data = await res.json();
    console.log(data);
    setProducts(data.data);
  }

  useEffect(() => {
    if (user) {
      getFavourites();
    }
  }, []);

  if (!user)
    return (
      <div className="h-[85vh] flex justify-center p-10">
        <h1 className="text-2xl">נדרש משתמש על מנת להוסיף מועדפים.</h1>
      </div>
    );

  if (products.length === 0)
    return (
      <div className="h-[85vh] flex justify-center p-10">
        <h1 className="text-2xl">אין מועדפים, הקלק על הלב להוספה.</h1>
      </div>
    );

  return (
    <div className="p-4">
      {products.map((product: ProductDetailDTO) => (
        <FavouritesCard
          product={product}
          setProducts={setProducts}
          key={product.sku}
        />
      ))}
    </div>
  );
}
