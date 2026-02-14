import { Router } from "express";
import authRoutes from "./auth.routes";
import savingRoutes from "./saving.routes";
import expenseRoutes from "./expense.routes";
import categoryRoutes from "./category.routes";
import statsRoutes from "./stats.routes";
import reportRoutes from "./report.routes";
import uploadRoutes from "./upload.routes";

const router = Router();

router.use("/auth", authRoutes);
router.use("/savings", savingRoutes);
router.use("/expenses", expenseRoutes);
router.use("/categories", categoryRoutes);
router.use("/stats", statsRoutes);
router.use("/report", reportRoutes);
router.use("/upload", uploadRoutes);

// 健康檢查
router.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

export default router;
