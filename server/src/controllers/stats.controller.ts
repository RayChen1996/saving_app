import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";
import { StatsQueryInput } from "../schemas";

// 獲取統計摘要
export const getSummary = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query as StatsQueryInput;

    const dateFilter: any = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) dateFilter.lte = new Date(endDate);

    const where = {
      userId: req.user!.id,
      ...(Object.keys(dateFilter).length > 0 && { date: dateFilter }),
    };

    const [totalSavings, totalExpenses, savingsCount, expensesCount] =
      await Promise.all([
        prisma.saving.aggregate({
          where,
          _sum: { amount: true },
        }),
        prisma.expense.aggregate({
          where,
          _sum: { amount: true },
        }),
        prisma.saving.count({ where }),
        prisma.expense.count({ where }),
      ]);

    const savings = totalSavings._sum.amount || 0;
    const expenses = totalExpenses._sum.amount || 0;

    return res.json({
      summary: {
        totalSavings: savings,
        totalExpenses: expenses,
        netBalance: savings - expenses,
        savingsCount,
        expensesCount,
      },
    });
  } catch (error) {
    console.error("GetSummary error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 獲取分類統計
export const getCategoryStats = async (req: AuthRequest, res: Response) => {
  try {
    const { startDate, endDate } = req.query as StatsQueryInput;
    const { type } = req.params; // 'savings' or 'expenses'

    const dateFilter: any = {};
    if (startDate) dateFilter.gte = new Date(startDate);
    if (endDate) dateFilter.lte = new Date(endDate);

    const where = {
      userId: req.user!.id,
      ...(Object.keys(dateFilter).length > 0 && { date: dateFilter }),
    };

    if (type === "savings") {
      const stats = await prisma.saving.groupBy({
        by: ["categoryId"],
        where,
        _sum: { amount: true },
        _count: true,
      });

      const categories = await prisma.category.findMany({
        where: { userId: req.user!.id, type: "saving" },
      });

      const categoryMap = new Map(categories.map((c) => [c.id, c]));

      const result = stats.map((s) => ({
        category: s.categoryId
          ? categoryMap.get(s.categoryId)
          : { name: "未分類", icon: "📦", color: "#6b7280" },
        amount: s._sum.amount || 0,
        count: s._count,
      }));

      return res.json({ stats: result });
    } else {
      const stats = await prisma.expense.groupBy({
        by: ["categoryId"],
        where,
        _sum: { amount: true },
        _count: true,
      });

      const categories = await prisma.category.findMany({
        where: { userId: req.user!.id, type: "expense" },
      });

      const categoryMap = new Map(categories.map((c) => [c.id, c]));

      const result = stats.map((s) => ({
        category: s.categoryId
          ? categoryMap.get(s.categoryId)
          : { name: "未分類", icon: "📦", color: "#6b7280" },
        amount: s._sum.amount || 0,
        count: s._count,
      }));

      return res.json({ stats: result });
    }
  } catch (error) {
    console.error("GetCategoryStats error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 獲取趨勢數據
export const getTrend = async (req: AuthRequest, res: Response) => {
  try {
    const {
      startDate,
      endDate,
      groupBy = "day",
    } = req.query as StatsQueryInput;

    const now = new Date();
    const defaultStartDate = new Date(now.getFullYear(), now.getMonth(), 1);
    const start = startDate ? new Date(startDate) : defaultStartDate;
    const end = endDate ? new Date(endDate) : now;

    const where = {
      userId: req.user!.id,
      date: {
        gte: start,
        lte: end,
      },
    };

    const [savings, expenses] = await Promise.all([
      prisma.saving.findMany({
        where,
        select: { amount: true, date: true },
        orderBy: { date: "asc" },
      }),
      prisma.expense.findMany({
        where,
        select: { amount: true, date: true },
        orderBy: { date: "asc" },
      }),
    ]);

    // 根據 groupBy 聚合數據
    const formatDate = (date: Date): string => {
      switch (groupBy) {
        case "week":
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          return weekStart.toISOString().split("T")[0];
        case "month":
          return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
        case "year":
          return String(date.getFullYear());
        default:
          return date.toISOString().split("T")[0];
      }
    };

    const savingsMap = new Map<string, number>();
    const expensesMap = new Map<string, number>();

    savings.forEach((s) => {
      const key = formatDate(s.date);
      savingsMap.set(key, (savingsMap.get(key) || 0) + s.amount);
    });

    expenses.forEach((e) => {
      const key = formatDate(e.date);
      expensesMap.set(key, (expensesMap.get(key) || 0) + e.amount);
    });

    // 合併所有日期
    const allDates = new Set([...savingsMap.keys(), ...expensesMap.keys()]);
    const sortedDates = Array.from(allDates).sort();

    const trend = sortedDates.map((date) => ({
      date,
      savings: savingsMap.get(date) || 0,
      expenses: expensesMap.get(date) || 0,
    }));

    return res.json({ trend });
  } catch (error) {
    console.error("GetTrend error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};
