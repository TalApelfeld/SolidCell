import { Router } from "express";
import {
  getPhones,
  insertPhones,
  insertPhonesBulk,
} from "../controllers/phoensControllers.js";

export const phonesRouter = Router();

phonesRouter.post("/", insertPhones).get("/", getPhones);
phonesRouter.post("/bulk", insertPhonesBulk);
