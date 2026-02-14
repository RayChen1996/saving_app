import { z } from "zod";

// ==================== 用戶相關 Schema ====================

export const registerSchema = z.object({
  email: z.string().email("請輸入有效的電子郵件"),
  password: z.string().min(6, "密碼至少需要6個字元"),
  nickname: z
    .string()
    .min(1, "暱稱不能為空")
    .max(50, "暱稱不能超過50個字元")
    .optional(),
});

export const loginSchema = z.object({
  email: z.string().email("請輸入有效的電子郵件"),
  password: z.string().min(1, "請輸入密碼"),
});

export const updateProfileSchema = z.object({
  nickname: z
    .string()
    .min(1, "暱稱不能為空")
    .max(50, "暱稱不能超過50個字元")
    .optional(),
  avatar: z.string().optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "請輸入目前密碼"),
  newPassword: z.string().min(6, "新密碼至少需要6個字元"),
});

// ==================== 分類相關 Schema ====================

export const categoryTypeSchema = z.enum(["income", "expense", "saving"]);

export const createCategorySchema = z.object({
  name: z
    .string()
    .min(1, "分類名稱不能為空")
    .max(50, "分類名稱不能超過50個字元"),
  type: categoryTypeSchema,
  icon: z.string().optional(),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "請輸入有效的顏色代碼")
    .optional(),
});

export const updateCategorySchema = createCategorySchema.partial();

// ==================== 儲蓄相關 Schema ====================

export const createSavingSchema = z.object({
  amount: z.number().positive("金額必須大於0"),
  description: z.string().max(500, "描述不能超過500個字元").optional(),
  date: z.string().datetime().optional(),
  categoryId: z.string().optional(),
});

export const updateSavingSchema = createSavingSchema.partial();

export const savingQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  categoryId: z.string().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
});

// ==================== 支出相關 Schema ====================

export const createExpenseSchema = z.object({
  amount: z.number().positive("金額必須大於0"),
  description: z.string().max(500, "描述不能超過500個字元").optional(),
  date: z.string().datetime().optional(),
  categoryId: z.string().optional(),
});

export const updateExpenseSchema = createExpenseSchema.partial();

export const expenseQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  categoryId: z.string().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
});

// ==================== 報表相關 Schema ====================

export const updateReportConfigSchema = z.object({
  enabled: z.boolean().optional(),
  sendTime: z
    .string()
    .regex(/^([01]\d|2[0-3]):([0-5]\d)$/, "請輸入有效的時間格式 HH:mm")
    .optional(),
});

// ==================== 統計相關 Schema ====================

export const statsQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  groupBy: z.enum(["day", "week", "month", "year"]).optional(),
});

// ==================== 類型導出 ====================

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
export type CreateSavingInput = z.infer<typeof createSavingSchema>;
export type UpdateSavingInput = z.infer<typeof updateSavingSchema>;
export type SavingQueryInput = z.infer<typeof savingQuerySchema>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateExpenseInput = z.infer<typeof updateExpenseSchema>;
export type ExpenseQueryInput = z.infer<typeof expenseQuerySchema>;
export type UpdateReportConfigInput = z.infer<typeof updateReportConfigSchema>;
export type StatsQueryInput = z.infer<typeof statsQuerySchema>;
