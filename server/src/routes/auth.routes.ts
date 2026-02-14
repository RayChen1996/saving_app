import { Router } from "express";
import { authMiddleware } from "../middleware/auth";
import { validate } from "../middleware/validate";
import {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
} from "../controllers/auth.controller";
import {
  registerSchema,
  loginSchema,
  updateProfileSchema,
  changePasswordSchema,
} from "../schemas";

const router = Router();

// 公開路由
router.post("/register", validate(registerSchema), register);
router.post("/login", validate(loginSchema), login);

// 需要認證的路由
router.get("/me", authMiddleware, getMe);
router.patch(
  "/profile",
  authMiddleware,
  validate(updateProfileSchema),
  updateProfile,
);
router.patch(
  "/password",
  authMiddleware,
  validate(changePasswordSchema),
  changePassword,
);

export default router;
