import express from "express";
import cors from "cors";
import path from "path";
import dotenv from "dotenv";
import routes from "./routes";
import { startReportScheduler } from "./jobs/report.scheduler";

// 載入環境變數
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 靜態文件 (上傳的圖片)
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// API 路由
app.use("/api", routes);

// 錯誤處理
app.use(
  (
    err: any,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction,
  ) => {
    console.error("Error:", err);

    if (err.name === "MulterError") {
      if (err.code === "LIMIT_FILE_SIZE") {
        return res.status(400).json({ error: "檔案大小不能超過 5MB" });
      }
      return res.status(400).json({ error: "檔案上傳錯誤" });
    }

    res.status(500).json({ error: "伺服器錯誤" });
  },
);

// 404 處理
app.use((req, res) => {
  res.status(404).json({ error: "找不到此路徑" });
});

// 啟動伺服器
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📚 API documentation: http://localhost:${PORT}/api/health`);

  // 啟動每日報表排程
  startReportScheduler();
});
