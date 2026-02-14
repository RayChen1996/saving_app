import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  getExpenses,
  getExpense,
  createExpense,
  updateExpense,
  deleteExpense,
} from "../controllers/expense.controller";
import {
  createExpenseSchema,
  updateExpenseSchema,
  expenseQuerySchema,
} from "../schemas";

const router = Router();

// 所有路由都需要認證
router.use(authMiddleware);

router.get("/", validate(expenseQuerySchema, "query"), getExpenses);
router.get("/:id", getExpense);
router.post("/", validate(createExpenseSchema), createExpense);
router.patch("/:id", validate(updateExpenseSchema), updateExpense);
router.delete("/:id", deleteExpense);

export default router;
