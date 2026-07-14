import { Request, Response } from "express";
import * as authService from "../services/authService";
import { registerSchema } from "../schema/authSchema";

export const login = async (req: Request, res: Response) => {
  const data = req.body;
  const result = await authService.login(data);
  res.status(200).json({
    success: true,
    result,
  });
};

export const register = async (req: Request, res: Response) => {
  const data = registerSchema.safeParse(req.body);
  if (!data.success) {
    return res.status(400).json({
      success: false,
      message: data.error.issues.map((issue) => issue.message).join(", "),
    });
  }
  
  const result = await authService.register(data.data, res.locals.user.id);

  return res.status(201).json({
    success: true,
    data: result,
  });
};

export const forgotPasswordReset = async (req: Request, res: Response) => {
  const result = await authService.forgotPassword(req.body.email);

  return res.status(201).json({
    success: true,
    data: result,
  });
};

export const verifyOTP = async (req: Request, res: Response) => {
  const data = req.body;
  const result = await authService.verifyOTP(data);

  return res.status(200).json({
    success: true,
    data: result,
  });
};

export const resetPassword = async (req: Request, res: Response) => {
  const data = req.body;
  const result = await authService.resetPassword(data);

  return res.status(200).json({
    success: true,
    data: result,
  });
};
