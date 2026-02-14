import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  getSavings,
  getSaving,
  createSaving,
  updateSaving,
  deleteSaving,
} from "../controllers/saving.controller";
import {
  createSavingSchema,
  updateSavingSchema,
  savingQuerySchema,
} from "../schemas";

const router = Router();

// 所有路由都需要認證
router.use(authMiddleware);

router.get("/", validate(savingQuerySchema, "query"), getSavings);
router.get("/:id", getSaving);
router.post("/", validate(createSavingSchema), createSaving);
router.patch("/:id", validate(updateSavingSchema), updateSaving);
router.delete("/:id", deleteSaving);

export default router;
