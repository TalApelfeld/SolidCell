import { useEffect, useState } from "react";
import { FavCtx } from "../context/FavouritesContext";
import useAuth from "../hooks/useAuth";
import { ProductDetailDTO } from "../types";

export default function FavouritesProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user } = useAuth();
  const [favourites, setFavourites] = useState<ProductDetailDTO[] | []>([]);

  async function getFavourites() {
    const res = await fetch("http://localhost:8000/inventory/favourites/fav", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ userId: user?.id }),
    });

    const data = await res.json();
    console.log(data.data);

    setFavourites(data.data);
  }

  function updateFavourites(favs: ProductDetailDTO[]) {
    setFavourites(favs);
  }

  useEffect(() => {
    if (user) getFavourites();
  }, [user]);

  return (
    <FavCtx.Provider value={{ favourites, updateFavourites }}>
      {children}
    </FavCtx.Provider>
  );
}
