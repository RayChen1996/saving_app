import { Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";
import {
  RegisterInput,
  LoginInput,
  UpdateProfileInput,
  ChangePasswordInput,
} from "../schemas";

// 生成 JWT Token
const generateToken = (userId: string, email: string): string => {
  const secret = process.env.JWT_SECRET || "fallback-secret";
  const expiresIn = process.env.JWT_EXPIRES_IN || "7d";
  return jwt.sign({ userId, email }, secret, { expiresIn });
};

// 註冊
export const register = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password, nickname } = req.body as RegisterInput;

    // 檢查郵箱是否已存在
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ error: "此電子郵件已被註冊" });
    }

    // 加密密碼
    const hashedPassword = await bcrypt.hash(password, 12);

    // 創建用戶
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        nickname: nickname || email.split("@")[0],
        reportConfig: {
          create: {
            enabled: true,
            sendTime: "08:00",
          },
        },
      },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatar: true,
        createdAt: true,
      },
    });

    // 創建預設分類
    await prisma.category.createMany({
      data: [
        {
          name: "薪資",
          type: "income",
          icon: "💰",
          color: "#22c55e",
          userId: user.id,
        },
        {
          name: "投資",
          type: "saving",
          icon: "📈",
          color: "#3b82f6",
          userId: user.id,
        },
        {
          name: "存款",
          type: "saving",
          icon: "🏦",
          color: "#6366f1",
          userId: user.id,
        },
        {
          name: "餐飲",
          type: "expense",
          icon: "🍔",
          color: "#f97316",
          userId: user.id,
        },
        {
          name: "交通",
          type: "expense",
          icon: "🚗",
          color: "#eab308",
          userId: user.id,
        },
        {
          name: "購物",
          type: "expense",
          icon: "🛍️",
          color: "#ec4899",
          userId: user.id,
        },
        {
          name: "娛樂",
          type: "expense",
          icon: "🎮",
          color: "#8b5cf6",
          userId: user.id,
        },
        {
          name: "其他",
          type: "expense",
          icon: "📦",
          color: "#6b7280",
          userId: user.id,
        },
      ],
    });

    const token = generateToken(user.id, user.email);

    return res.status(201).json({
      message: "註冊成功",
      user,
      token,
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 登入
export const login = async (req: AuthRequest, res: Response) => {
  try {
    const { email, password } = req.body as LoginInput;

    // 查找用戶
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: "電子郵件或密碼錯誤" });
    }

    // 驗證密碼
    const isValidPassword = await bcrypt.compare(password, user.password);

    if (!isValidPassword) {
      return res.status(401).json({ error: "電子郵件或密碼錯誤" });
    }

    const token = generateToken(user.id, user.email);

    return res.json({
      message: "登入成功",
      user: {
        id: user.id,
        email: user.email,
        nickname: user.nickname,
        avatar: user.avatar,
        createdAt: user.createdAt,
      },
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 獲取當前用戶資料
export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatar: true,
        createdAt: true,
        reportConfig: true,
      },
    });

    if (!user) {
      return res.status(404).json({ error: "用戶不存在" });
    }

    return res.json({ user });
  } catch (error) {
    console.error("GetMe error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 更新個人資料
export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const { nickname, avatar } = req.body as UpdateProfileInput;

    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        ...(nickname && { nickname }),
        ...(avatar && { avatar }),
      },
      select: {
        id: true,
        email: true,
        nickname: true,
        avatar: true,
        createdAt: true,
      },
    });

    return res.json({
      message: "更新成功",
      user,
    });
  } catch (error) {
    console.error("UpdateProfile error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 修改密碼
export const changePassword = async (req: AuthRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body as ChangePasswordInput;

    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
    });

    if (!user) {
      return res.status(404).json({ error: "用戶不存在" });
    }

    // 驗證當前密碼
    const isValidPassword = await bcrypt.compare(
      currentPassword,
      user.password,
    );

    if (!isValidPassword) {
      return res.status(400).json({ error: "目前密碼錯誤" });
    }

    // 更新密碼
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await prisma.user.update({
      where: { id: req.user!.id },
      data: { password: hashedPassword },
    });

    return res.json({ message: "密碼修改成功" });
  } catch (error) {
    console.error("ChangePassword error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};
