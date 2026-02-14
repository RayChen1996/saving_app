import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  getSummary,
  getCategoryStats,
  getTrend,
} from "../controllers/stats.controller";
import { statsQuerySchema } from "../schemas";

const router = Router();

// 所有路由都需要認證
router.use(authMiddleware);

router.get("/summary", validate(statsQuerySchema, "query"), getSummary);
router.get(
  "/category/:type",
  validate(statsQuerySchema, "query"),
  getCategoryStats,
);
router.get("/trend", validate(statsQuerySchema, "query"), getTrend);

export default router;
