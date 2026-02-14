import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  getReportConfig,
  updateReportConfig,
  sendTestReport,
} from "../controllers/report.controller";
import { updateReportConfigSchema } from "../schemas";

const router = Router();

// 所有路由都需要認證
router.use(authMiddleware);

router.get("/config", getReportConfig);
router.patch("/config", validate(updateReportConfigSchema), updateReportConfig);
router.post("/test", sendTestReport);

export default router;
