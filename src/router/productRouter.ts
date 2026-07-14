import { Router } from "express";
import * as productController from "../controller/productController";

export const productRouter = Router();

productRouter.get("/", productController.getAllProducts);
productRouter.get("/search", productController.searchProduct);
productRouter.get("/:id", productController.getProductById);
productRouter.post("/", productController.createProduct);
productRouter.put("/:id", productController.updateProduct);
productRouter.put("/stock/:id", productController.updateProductStock);
productRouter.delete("/:id", productController.deleteProduct);