import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import {
  LoginDto,
  RegisterDto,
  ResetPasswordDto,
  VerifyOTPDto,
} from "../dto/authDto";
import { prisma } from "../libs/prisma";
import { emailQueue } from "../queue/emailQueue";
import crypto from "crypto";
import { AppError } from "../libs/error";

export const register = async (data: RegisterDto, createdById: number) => {
  try {
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: data.email }, { username: data.username }],
      },
      select: {
        id: true,
      },
    });

    if (existingUser) {
      throw new AppError("Email atau username sudah digunakan");
    }

    const user = await prisma.user.create({
      data: {
        username: data.username,
        email: data.email,
        password: hashedPassword,
        fullName: data.fullName,

        isActive: true,
        createdById,
      },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        role: true,
        profilePicture: true,
      },
    });

    return user;
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Internal Server AppError");
  }
};

export const login = async (data: LoginDto) => {
  try {
    const user = await prisma.user.findFirst({
      where: {
        deletedAt: null,
        OR: [{ email: data.identifier }, { username: data.identifier }],
      },
      select: {
        id: true,
        username: true,
        email: true,
        fullName: true,
        role: true,
        password: true,
        isActive: true,
      },
    });

    if (!user) {
      throw new AppError("Username/email atau password salah");
    }

    if (!user.isActive) {
      throw new AppError("Akun tidak dapat digunakan");
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new AppError("Username/email atau password salah");
    }

    await Promise.all([
      prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          lastLoginAt: new Date(),
        },
      }),
    ]);

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new AppError("JWT_SECRET_NOT_SET");
    }

    const token = jwt.sign(
      { sub: user.id, role: user.role, username: user.username },
      secret,
      {
        expiresIn: "12h",
      },
    );

    return {
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
      token,
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError("Internal Server AppError");
  }
};

export const forgotPassword = async (email: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        email: email,
      },
    });

    if (!user) {
      throw new AppError("Email tidak ditemukan");
    }

    await prisma.passwordResetOTP.deleteMany({
      where: {
        userId: user.id,
        verified: false,
      },
    });

    const otp = crypto.randomInt(100000, 999999).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const otpHash = await bcrypt.hash(otp, 10);

    await prisma.passwordResetOTP.create({
      data: {
        userId: user.id,
        otp: await otpHash,
        expiresAt,
      },
    });

    await emailQueue.add(
      "forgot-password",
      {
        email: user.email,
        otp,
      },
      {
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 3000,
        },
      },
    );

    return {
      message: "OTP berhasil dikirim ke email.",
    };
  } catch (error) {
    console.error(error);

    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Internal Server Error", 500);
  }
};

export const verifyOTP = async (data: VerifyOTPDto) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (!user) {
      throw new AppError("Jika email terdaftar, OTP akan dikirim.");
    }

    const passwordReset = await prisma.passwordResetOTP.findFirst({
      where: {
        userId: user.id,
        verified: false,
        expiresAt: {
          gte: new Date(),
        },
      },
    });

    if (!passwordReset) {
      throw new AppError("OTP tidak valid atau sudah kedaluwarsa");
    }

    const isOtpValid = await bcrypt.compare(data.otp, passwordReset.otp);

    if (!isOtpValid) {
      throw new AppError("OTP tidak valid");
    }

    await prisma.passwordResetOTP.update({
      where: {
        id: passwordReset.id,
      },
      data: {
        verified: true,
        verifiedAt: new Date(),
      },
    });

    return {
      message: "OTP berhasil diverifikasi.",
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }

    throw new AppError("Internal Server Error", 500);
  }
};

export const resetPassword = async (data: ResetPasswordDto) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        email: data.email,
      },
    });

    if (!user) {
      throw new AppError("Email tidak ditemukan");
    }

    const passwordReset = await prisma.passwordResetOTP.findFirst({
      where: {
        userId: user.id,
        verified: true,
        expiresAt: {
          gte: new Date(),
        },
      },
    });

    if (!passwordReset) {
      throw new AppError("OTP tidak valid atau sudah kedaluwarsa");
    }

    const samePassword = await bcrypt.compare(data.password, user.password);

    if (samePassword) {
      throw new AppError("Password baru tidak boleh sama");
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);

    await prisma.$transaction([
      prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          password: hashedPassword,
        },
      }),
      prisma.passwordResetOTP.delete({
        where: {
          id: passwordReset.id,
        },
      }),
    ]);

    return {
      message: "Password berhasil direset.",
    };
  } catch (error) {
    if (error instanceof AppError) {
      throw error;
    }
    throw new AppError("Internal Server AppError");
  }
};
