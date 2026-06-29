import { LoginDto, RegisterDto } from "../dto/authDto";
import bcrypt from "bcrypt";
import { prisma } from "../libs/prisma";
import jwt from "jsonwebtoken";
import { transporter } from "../libs/mailer";
import { emailQueue } from "../queue/emailQueue";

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
      throw new Error("Email atau username sudah digunakan");
    }

    const user = await prisma.user.create({
      data: {
        username: data.username,
        email: data.email,
        password: hashedPassword,
        fullName: data.fullName,

        isActive: true,
        createdById: createdById || null,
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
    if (error instanceof Error) {
      throw error;
    }

    throw new Error("Internal Server Error");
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
      throw new Error("Username/email atau password salah");
    }

    if (!user.isActive) {
      throw new Error("Akun tidak aktif");
    }

    const isPasswordValid = await bcrypt.compare(data.password, user.password);

    if (!isPasswordValid) {
      throw new Error("Username/email atau password salah");
    }

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        lastLoginAt: new Date(),
      },
    });

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET_NOT_SET");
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
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Internal Server Error");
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
      throw new Error("Email tidak ditemukan");
    }

    await prisma.passwordResetOTP.deleteMany({
      where: {
        userId: user.id,
        verified: false,
      },
    });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    const otpHash = bcrypt.hash(otp, 10);

    await prisma.passwordResetOTP.create({
      data: {
        userId: user.id,
        otp: await otpHash,
        expiresAt,
      },
    });

    await emailQueue.add("forgot-password", {
      email: user.email,
      otp,
    });


    return {
      message: "OTP berhasil dikirim ke email.",
    };
  } catch (error) {
    if (error instanceof Error) {
      throw error;
    }
    throw new Error("Internal Server Error");
  }
};

export const resetPassword = async (data: any) => {};
