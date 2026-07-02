import { Router } from "express";
import * as authController from "../controller/authController";
import { authentication } from "../middleware/authentication";
import { authorize } from "../middleware/authorization";

export const authRouter = Router();

authRouter.post("/login", authController.login);
authRouter.post("/register", authentication, authorize("SUPER_ADMIN"), authController.register);
authRouter.post("/forgot-password", authController.forgotPasswordReset);
authRouter.post("/verify-otp", authController.verifyOTP);
authRouter.post("/reset-password", authController.resetPassword);


