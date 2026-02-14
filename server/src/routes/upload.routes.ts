import { Router, Response } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { authMiddleware, AuthRequest } from "../middleware/auth";
import { prisma } from "../lib/prisma";

const router = Router();

// 確保上傳目錄存在
const uploadDir = path.join(__dirname, "../../uploads/avatars");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer 設定
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req: AuthRequest, file, cb) => {
    const ext = path.extname(file.originalname);
    const filename = `${req.user?.id}-${Date.now()}${ext}`;
    cb(null, filename);
  },
});

const fileFilter = (
  req: any,
  file: Express.Multer.File,
  cb: multer.FileFilterCallback,
) => {
  const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("只支援 JPEG, PNG, GIF, WEBP 格式的圖片"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

// 上傳頭像
router.post(
  "/avatar",
  authMiddleware,
  upload.single("avatar"),
  async (req: AuthRequest, res: Response) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "請選擇要上傳的圖片" });
      }

      const avatarPath = `/uploads/avatars/${req.file.filename}`;

      // 刪除舊頭像
      const user = await prisma.user.findUnique({
        where: { id: req.user!.id },
        select: { avatar: true },
      });

      if (user?.avatar) {
        const oldPath = path.join(__dirname, "../..", user.avatar);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }

      // 更新用戶頭像
      await prisma.user.update({
        where: { id: req.user!.id },
        data: { avatar: avatarPath },
      });

      return res.json({
        message: "頭像上傳成功",
        avatar: avatarPath,
      });
    } catch (error) {
      console.error("Upload avatar error:", error);
      return res.status(500).json({ error: "伺服器錯誤" });
    }
  },
);

export default router;
