import { PaginationParams, Product } from "../dto/productDto";
import { AppError } from "../libs/error";
import { prisma } from "../libs/prisma";

export const getAllProducts = async ({ page, limit }: PaginationParams) => {
  const offset = (page - 1) * limit;

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      skip: offset,
      take: limit,
      select: {
        id: true,
        name: true,
        description: true,
        price: true,
        stock: true,
      },
    }),
    prisma.product.count(),
  ]);
  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPage: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};

export const importProductByExcel = async () => {
  
}

export const searchProduct = async (search: string) => {
  const products = await prisma.product.findMany({
    where: {
      name: {
        contains: search,
        mode: "insensitive",
      },
    },
    select: {
      id: true,
      name: true,
      description: true,
      price: true,
      stock: true,
    },
  });
  return products;
};

export const getProductById = async (id: number) => {
  const product = await prisma.product.findUnique({
    where: {
      id,
    },

    select: {
      id: true,
      name: true,
      description: true,
      price: true,
      stock: true,
    },
  });

  if (!product) {
    throw new AppError("Product not found", 404);
  }

  return product;
};

export const createProduct = async (data: Product) => {
  try {
    const existing = await prisma.product.findFirst({
      where: {
        name: data.name,
      },
    });

    if (existing) {
      throw new AppError("Product already exists", 400);
    }

    const product = await prisma.product.create({
      data: {
        name: data.name,
        description: data.description ?? null,
        price: Number(data.price),
        stock: data.stock,
      },
    });

    return product;
  } catch (error) {
    console.error(error);

    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Internal Server Error", 500);
  }
};

export const updateProduct = async (id: number, data: Partial<Product>) => {
  try {
    const existing = await prisma.product.findUnique({
      where: {
        id,
      },
    });

    if (!existing) {
      throw new AppError("Product not found", 404);
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.description !== undefined && {
          description: data.description,
        }),
        ...(data.price !== undefined && {
          price: data.price,
        }),
        ...(data.stock !== undefined && {
          stock: data.stock,
        }),
      },
    });

    return product;
  } catch (error) {
    console.error(error);

    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Internal Server Error", 500);
  }
};

export const updateProductStock = async (id: number, stock: number) => {
  try {
    const existing = await prisma.product.findUnique({
      where: {
        id,
      },
    });

    if (!existing) {
      throw new AppError("Product not found", 404);
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        stock,
      },
    });

    return product;
  } catch (error) {
    console.error(error);

    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Internal Server Error", 500);
  }
}

export const deleteProduct = async (id: number) => {
  try {
    const product = await prisma.product.delete({
      where: {
        id,
      },
    });

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    return {
      message: "Product deleted successfully",
    };
  } catch (error) {
    console.error(error);

    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Internal Server Error", 500);
  }
};
