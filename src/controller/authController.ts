import { Request, Response } from "express";
import * as authService from "../services/authService";

export const login = async (req: Request, res: Response) => {
  const data = req.body;
  const result = await authService.login(data);
  res.status(200).json({
    success: true,
    result,
  });
};

export const register = async (req: Request, res: Response) => {
  const result = await authService.register(req.body, res.locals.user.id);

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
