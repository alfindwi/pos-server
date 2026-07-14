import { Router } from "express";
import { authRouter } from "./authRouter";
import { productRouter } from "./productRouter";

const router = Router();

router.use("/auth", authRouter);
router.use("/products", productRouter);

export default router;
