import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";
import { UpdateReportConfigInput } from "../schemas";
import { sendEmail, generateDailyReportHtml } from "../services/email.service";

// 獲取報表設定
export const getReportConfig = async (req: AuthRequest, res: Response) => {
  try {
    let config = await prisma.reportConfig.findUnique({
      where: { userId: req.user!.id },
    });

    if (!config) {
      config = await prisma.reportConfig.create({
        data: {
          userId: req.user!.id,
          enabled: true,
          sendTime: "08:00",
        },
      });
    }

    return res.json({ config });
  } catch (error) {
    console.error("GetReportConfig error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 更新報表設定
export const updateReportConfig = async (req: AuthRequest, res: Response) => {
  try {
    const { enabled, sendTime } = req.body as UpdateReportConfigInput;

    const config = await prisma.reportConfig.upsert({
      where: { userId: req.user!.id },
      create: {
        userId: req.user!.id,
        enabled: enabled ?? true,
        sendTime: sendTime || "08:00",
      },
      update: {
        ...(enabled !== undefined && { enabled }),
        ...(sendTime && { sendTime }),
      },
    });

    return res.json({
      message: "更新成功",
      config,
    });
  } catch (error) {
    console.error("UpdateReportConfig error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 手動發送報表 (測試用)
export const sendTestReport = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
    });

    if (!user) {
      return res.status(404).json({ error: "用戶不存在" });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [savings, expenses] = await Promise.all([
      prisma.saving.findMany({
        where: {
          userId: user.id,
          date: { gte: today, lt: tomorrow },
        },
        include: { category: true },
      }),
      prisma.expense.findMany({
        where: {
          userId: user.id,
          date: { gte: today, lt: tomorrow },
        },
        include: { category: true },
      }),
    ]);

    const totalSavings = savings.reduce((sum, s) => sum + s.amount, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    // 按分類聚合
    const savingsMap = new Map<
      string,
      { name: string; amount: number; icon?: string }
    >();
    savings.forEach((s) => {
      const name = s.category?.name || "未分類";
      const icon = s.category?.icon;
      const existing = savingsMap.get(name);
      if (existing) {
        existing.amount += s.amount;
      } else {
        savingsMap.set(name, {
          name,
          amount: s.amount,
          icon: icon || undefined,
        });
      }
    });

    const expensesMap = new Map<
      string,
      { name: string; amount: number; icon?: string }
    >();
    expenses.forEach((e) => {
      const name = e.category?.name || "未分類";
      const icon = e.category?.icon;
      const existing = expensesMap.get(name);
      if (existing) {
        existing.amount += e.amount;
      } else {
        expensesMap.set(name, {
          name,
          amount: e.amount,
          icon: icon || undefined,
        });
      }
    });

    const html = generateDailyReportHtml({
      nickname: user.nickname || user.email.split("@")[0],
      date: today.toLocaleDateString("zh-TW", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      totalSavings,
      totalExpenses,
      netBalance: totalSavings - totalExpenses,
      savingsBreakdown: Array.from(savingsMap.values()),
      expensesBreakdown: Array.from(expensesMap.values()),
    });

    const success = await sendEmail({
      to: user.email,
      subject: `📊 每日財務報表 - ${today.toLocaleDateString("zh-TW")}`,
      html,
    });

    if (success) {
      return res.json({ message: "報表已發送至您的郵箱" });
    } else {
      return res.status(500).json({ error: "郵件發送失敗，請檢查郵件設定" });
    }
  } catch (error) {
    console.error("SendTestReport error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};
