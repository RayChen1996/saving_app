import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";
import {
  CreateSavingInput,
  UpdateSavingInput,
  SavingQueryInput,
} from "../schemas";

// 獲取儲蓄列表
export const getSavings = async (req: AuthRequest, res: Response) => {
  try {
    const {
      startDate,
      endDate,
      categoryId,
      page = 1,
      limit = 20,
    } = req.query as SavingQueryInput;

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

    const [savings, total] = await Promise.all([
      prisma.saving.findMany({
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
      prisma.saving.count({ where }),
    ]);

    return res.json({
      savings,
      pagination: {
        page: page || 1,
        limit: limit || 20,
        total,
        totalPages: Math.ceil(total / (limit || 20)),
      },
    });
  } catch (error) {
    console.error("GetSavings error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 獲取單筆儲蓄
export const getSaving = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const saving = await prisma.saving.findFirst({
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

    if (!saving) {
      return res.status(404).json({ error: "找不到此儲蓄記錄" });
    }

    return res.json({ saving });
  } catch (error) {
    console.error("GetSaving error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 新增儲蓄
export const createSaving = async (req: AuthRequest, res: Response) => {
  try {
    const { amount, description, date, categoryId } =
      req.body as CreateSavingInput;

    // 驗證分類是否屬於當前用戶
    if (categoryId) {
      const category = await prisma.category.findFirst({
        where: { id: categoryId, userId: req.user!.id, type: "saving" },
      });
      if (!category) {
        return res.status(400).json({ error: "無效的分類" });
      }
    }

    const saving = await prisma.saving.create({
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
      saving,
    });
  } catch (error) {
    console.error("CreateSaving error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 更新儲蓄
export const updateSaving = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { amount, description, date, categoryId } =
      req.body as UpdateSavingInput;

    // 確認記錄存在且屬於當前用戶
    const existingSaving = await prisma.saving.findFirst({
      where: { id, userId: req.user!.id },
    });

    if (!existingSaving) {
      return res.status(404).json({ error: "找不到此儲蓄記錄" });
    }

    // 驗證分類
    if (categoryId) {
      const category = await prisma.category.findFirst({
        where: { id: categoryId, userId: req.user!.id, type: "saving" },
      });
      if (!category) {
        return res.status(400).json({ error: "無效的分類" });
      }
    }

    const saving = await prisma.saving.update({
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
      saving,
    });
  } catch (error) {
    console.error("UpdateSaving error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 刪除儲蓄
export const deleteSaving = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const existingSaving = await prisma.saving.findFirst({
      where: { id, userId: req.user!.id },
    });

    if (!existingSaving) {
      return res.status(404).json({ error: "找不到此儲蓄記錄" });
    }

    await prisma.saving.delete({
      where: { id },
    });

    return res.json({ message: "刪除成功" });
  } catch (error) {
    console.error("DeleteSaving error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};
