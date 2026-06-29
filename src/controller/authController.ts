import { Request, Response } from "express";
import * as authService from "../services/authService";

export const login = async (req: Request, res: Response) => {
  try {
    const data = req.body;
    const result = await authService.login(data);
    res.status(200).json({
      success: true,
      result,
    });
  } catch (error) {
    if (error instanceof Error) {
      res.status(400).json({
        success: false,
        message: error.message,
      });
    }
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const result = await authService.register(req.body, res.locals.user.id);

    return res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Internal Server Error",
    });
  }
};

export const requestPasswordReset = async (req: Request, res: Response) => {
  try {
    const result = await authService.forgotPassword(req.body.email);

    return res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error instanceof Error ? error.message : "Internal Server Error",
    });
  }
};
