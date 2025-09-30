import { Router } from "express";
import {
  addProduct,
  getPhoneCases,
  getPhones,
  getProducts,
  insertPhoneCases,
  insertPhones,
  insertPhonesBulk,
} from "../controllers/productsControllers.js";

export const productRouter = Router();
//# ALL PRODUCTS
productRouter.get("/", getProducts).post("/", addProduct);

// #PHONES
productRouter.post("/phones", insertPhones).get("/phones", getPhones);
productRouter.post("/phones/bulk", insertPhonesBulk);

// #PHONE CASES
productRouter
  .post("/phoneCases", insertPhoneCases)
  .get("/phoneCases", getPhoneCases);
