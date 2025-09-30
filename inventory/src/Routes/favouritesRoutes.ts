import { Router } from "express";
import {
  addFavourite,
  deleteFavourite,
  getFavourites,
} from "../controllers/favouritesControllers.js";

export const favouritesRouter = Router();

favouritesRouter.post("/", addFavourite);
favouritesRouter.post("/fav", getFavourites);
favouritesRouter.delete("/", deleteFavourite);
