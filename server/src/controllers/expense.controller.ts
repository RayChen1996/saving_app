import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";
import {
  CreateExpenseInput,
  UpdateExpenseInput,
  ExpenseQueryInput,
} from "../schemas";

// 獲取支出列表
export const getExpenses = async (req: AuthRequest, res: Response) => {
  try {
    const {
      startDate,
      endDate,
      categoryId,
      page = 1,
      limit = 20,
    } = req.query as ExpenseQueryInput;

    const where: any = {
      userId: req.user!.id,
    };

    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    if (categoryId) {
      where.categoryId = categoryId;
    }

    const [expenses, total] = await Promise.all([
      prisma.expense.findMany({
        where,
        include: {
          category: {
            select: { id: true, name: true, icon: true, color: true },
          },
        },
        orderBy: { date: "desc" },
        skip: ((page || 1) - 1) * (limit || 20),
        take: limit || 20,
      }),
      prisma.expense.count({ where }),
    ]);

    return res.json({
      expenses,
      pagination: {
        page: page || 1,
        limit: limit || 20,
        total,
        totalPages: Math.ceil(total / (limit || 20)),
      },
    });
  } catch (error) {
    console.error("GetExpenses error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 獲取單筆支出
export const getExpense = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const expense = await prisma.expense.findFirst({
      where: {
        id,
        userId: req.user!.id,
      },
      include: {
        category: {
          select: { id: true, name: true, icon: true, color: true },
        },
      },
    });

    if (!expense) {
      return res.status(404).json({ error: "找不到此支出記錄" });
    }

    return res.json({ expense });
  } catch (error) {
    console.error("GetExpense error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 新增支出
export const createExpense = async (req: AuthRequest, res: Response) => {
  try {
    const { amount, description, date, categoryId } =
      req.body as CreateExpenseInput;

    // 驗證分類是否屬於當前用戶
    if (categoryId) {
      const category = await prisma.category.findFirst({
        where: { id: categoryId, userId: req.user!.id, type: "expense" },
      });
      if (!category) {
        return res.status(400).json({ error: "無效的分類" });
      }
    }

    const expense = await prisma.expense.create({
      data: {
        amount,
        description,
        date: date ? new Date(date) : new Date(),
        categoryId,
        userId: req.user!.id,
      },
      include: {
        category: {
          select: { id: true, name: true, icon: true, color: true },
        },
      },
    });

    return res.status(201).json({
      message: "新增成功",
      expense,
    });
  } catch (error) {
    console.error("CreateExpense error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 更新支出
export const updateExpense = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { amount, description, date, categoryId } =
      req.body as UpdateExpenseInput;

    // 確認記錄存在且屬於當前用戶
    const existingExpense = await prisma.expense.findFirst({
      where: { id, userId: req.user!.id },
    });

    if (!existingExpense) {
      return res.status(404).json({ error: "找不到此支出記錄" });
    }

    // 驗證分類
    if (categoryId) {
      const category = await prisma.category.findFirst({
        where: { id: categoryId, userId: req.user!.id, type: "expense" },
      });
      if (!category) {
        return res.status(400).json({ error: "無效的分類" });
      }
    }

    const expense = await prisma.expense.update({
      where: { id },
      data: {
        ...(amount !== undefined && { amount }),
        ...(description !== undefined && { description }),
        ...(date && { date: new Date(date) }),
        ...(categoryId !== undefined && { categoryId }),
      },
      include: {
        category: {
          select: { id: true, name: true, icon: true, color: true },
        },
      },
    });

    return res.json({
      message: "更新成功",
      expense,
    });
  } catch (error) {
    console.error("UpdateExpense error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 刪除支出
export const deleteExpense = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const existingExpense = await prisma.expense.findFirst({
      where: { id, userId: req.user!.id },
    });

    if (!existingExpense) {
      return res.status(404).json({ error: "找不到此支出記錄" });
    }

    await prisma.expense.delete({
      where: { id },
    });

    return res.json({ message: "刪除成功" });
  } catch (error) {
    console.error("DeleteExpense error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};
