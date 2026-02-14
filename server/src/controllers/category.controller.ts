import { Response } from "express";
import { prisma } from "../lib/prisma";
import { AuthRequest } from "../middleware/auth";
import { CreateCategoryInput, UpdateCategoryInput } from "../schemas";

// 獲取分類列表
export const getCategories = async (req: AuthRequest, res: Response) => {
  try {
    const { type } = req.query;

    const where: any = {
      userId: req.user!.id,
    };

    if (type && ["income", "expense", "saving"].includes(type as string)) {
      where.type = type;
    }

    const categories = await prisma.category.findMany({
      where,
      orderBy: { createdAt: "asc" },
    });

    return res.json({ categories });
  } catch (error) {
    console.error("GetCategories error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 新增分類
export const createCategory = async (req: AuthRequest, res: Response) => {
  try {
    const { name, type, icon, color } = req.body as CreateCategoryInput;

    // 檢查是否已存在相同名稱的分類
    const existing = await prisma.category.findFirst({
      where: { userId: req.user!.id, name, type },
    });

    if (existing) {
      return res.status(400).json({ error: "已存在相同名稱的分類" });
    }

    const category = await prisma.category.create({
      data: {
        name,
        type,
        icon,
        color,
        userId: req.user!.id,
      },
    });

    return res.status(201).json({
      message: "新增成功",
      category,
    });
  } catch (error) {
    console.error("CreateCategory error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 更新分類
export const updateCategory = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { name, type, icon, color } = req.body as UpdateCategoryInput;

    const existing = await prisma.category.findFirst({
      where: { id, userId: req.user!.id },
    });

    if (!existing) {
      return res.status(404).json({ error: "找不到此分類" });
    }

    // 檢查名稱是否重複
    if (name && name !== existing.name) {
      const duplicate = await prisma.category.findFirst({
        where: {
          userId: req.user!.id,
          name,
          type: type || existing.type,
          NOT: { id },
        },
      });
      if (duplicate) {
        return res.status(400).json({ error: "已存在相同名稱的分類" });
      }
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(type && { type }),
        ...(icon !== undefined && { icon }),
        ...(color !== undefined && { color }),
      },
    });

    return res.json({
      message: "更新成功",
      category,
    });
  } catch (error) {
    console.error("UpdateCategory error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};

// 刪除分類
export const deleteCategory = async (req: AuthRequest, res: Response) => {
  try {
    const { id } = req.params;

    const existing = await prisma.category.findFirst({
      where: { id, userId: req.user!.id },
    });

    if (!existing) {
      return res.status(404).json({ error: "找不到此分類" });
    }

    // 將使用此分類的記錄的分類設為 null
    await prisma.$transaction([
      prisma.saving.updateMany({
        where: { categoryId: id },
        data: { categoryId: null },
      }),
      prisma.expense.updateMany({
        where: { categoryId: id },
        data: { categoryId: null },
      }),
      prisma.category.delete({
        where: { id },
      }),
    ]);

    return res.json({ message: "刪除成功" });
  } catch (error) {
    console.error("DeleteCategory error:", error);
    return res.status(500).json({ error: "伺服器錯誤" });
  }
};
