import { useContext } from "react";
import { FavCtx } from "../context/FavouritesContext";

export default function useFav() {
  return useContext(FavCtx);
}
