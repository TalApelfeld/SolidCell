import { Router } from "express";
import {
  getPhoneCases,
  insertPhoneCases,
} from "../controllers/phoeneCasesController.js";

export const phoneCasesRouter = Router();

phoneCasesRouter.post("/", insertPhoneCases).get("/", getPhoneCases);
