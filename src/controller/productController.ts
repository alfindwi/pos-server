import { Request, Response } from "express";
import * as productService from "../services/productService";

export const getAllProducts = async (req: Request, res: Response) => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const products = await productService.getAllProducts({
    page,
    limit,
  });
  return res.status(200).json({
    success: true,
    data: products,
  });
};

export const searchProduct = async (req: Request, res: Response) => {
  const search = req.query.search as string;

  const searching = await productService.searchProduct(search);

  return res.status(200).json({
    success: true,
    data: searching,
  });
};

export const createProduct = async (req: Request, res: Response) => {
  const body = req.body;

  const product = await productService.createProduct(body);

  return res.status(201).json({
    success: true,
    data: product,
  });
};

export const getProductById = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const product = await productService.getProductById(id);
  return res.status(200).json({
    success: true,
    data: product,
  });
};

export const updateProduct = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const body = req.body;
  const product = await productService.updateProduct(id, body);
  return res.status(200).json({
    success: true,
    data: product,
  });
};

export const updateProductStock = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const stock = Number(req.body.stock);
  const product = await productService.updateProductStock(id, stock);
  return res.status(200).json({
    success: true,
    data: product,
  });
};

export const deleteProduct = async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  await productService.deleteProduct(id);
  return res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
};


