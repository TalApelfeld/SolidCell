import { createContext } from "react";
import { ProductDetailDTO } from "../types";

export const FavCtx = createContext<{
  favourites: ProductDetailDTO[];
  updateFavourites: (favs: ProductDetailDTO[]) => void;
}>({
  favourites: [],
  updateFavourites: (favs: ProductDetailDTO[]) => {},
});
