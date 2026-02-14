# 💳 記帳APP - Saving App

一個使用 Express + Vue + TypeScript + Zod 建構的全端記帳應用程式。

## 功能特色

- 🔐 **用戶系統**：註冊、登入、個人資料管理
- 👤 **頭像設定**：上傳自訂頭像
- 💰 **儲蓄管理**：新增、編輯、刪除儲蓄記錄
- 💸 **支出管理**：追蹤日常支出
- 📁 **分類管理**：自訂收支分類，支援圖示和顏色
- 📊 **統計報表**：視覺化圖表展示財務狀況
- 📧 **每日報表**：自動發送每日財務摘要到郵箱

## 技術棧

### 後端

- **Express.js** - Web 框架
- **TypeScript** - 類型安全
- **Prisma** - 資料庫 ORM
- **SQLite** - 資料庫 (可切換至 PostgreSQL/MySQL)
- **Zod** - 資料驗證
- **JWT** - 身份驗證
- **Nodemailer** - 郵件發送
- **Node-cron** - 定時任務

### 前端

- **Vue 3** - 前端框架
- **TypeScript** - 類型安全
- **Pinia** - 狀態管理
- **Vue Router** - 路由管理
- **Tailwind CSS** - 樣式框架
- **Chart.js** - 圖表視覺化
- **Zod** - 前端資料驗證

## 專案結構

```
saving_app/
├── server/                 # 後端
│   ├── prisma/            # Prisma 配置
│   │   └── schema.prisma  # 資料庫模型
│   ├── src/
│   │   ├── controllers/   # 控制器
│   │   ├── middleware/    # 中間件
│   │   ├── routes/        # 路由
│   │   ├── schemas/       # Zod 驗證
│   │   ├── services/      # 服務
│   │   ├── jobs/          # 定時任務
│   │   ├── lib/           # 工具庫
│   │   └── index.ts       # 入口
│   └── package.json
├── client/                 # 前端
│   ├── src/
│   │   ├── api/           # API 配置
│   │   ├── layouts/       # 佈局組件
│   │   ├── router/        # 路由配置
│   │   ├── stores/        # Pinia 狀態
│   │   ├── views/         # 頁面組件
│   │   ├── App.vue
│   │   └── main.ts
│   └── package.json
└── package.json            # 根配置
```

## 快速開始

### 1. 安裝依賴

```bash
# 安裝所有依賴
npm install

# 或分別安裝
cd server && npm install
cd ../client && npm install
```

### 2. 配置環境變數

```bash
# 複製環境變數範例
cp server/.env.example server/.env

# 編輯 .env 文件，配置以下內容：
# - DATABASE_URL
# - JWT_SECRET
# - SMTP 郵件設定
```

### 3. 初始化資料庫

```bash
cd server
npm run db:push
npm run db:generate
```

### 4. 啟動開發伺服器

```bash
# 在根目錄，同時啟動前後端
npm run dev

# 或分別啟動
# 終端 1 - 後端
cd server && npm run dev

# 終端 2 - 前端
cd client && npm run dev
```

### 5. 訪問應用

- 前端：http://localhost:5173
- 後端 API：http://localhost:3000/api

## API 文檔

### 認證 API

| 方法  | 路徑               | 說明         |
| ----- | ------------------ | ------------ |
| POST  | /api/auth/register | 用戶註冊     |
| POST  | /api/auth/login    | 用戶登入     |
| GET   | /api/auth/me       | 獲取當前用戶 |
| PATCH | /api/auth/profile  | 更新個人資料 |
| PATCH | /api/auth/password | 修改密碼     |

### 儲蓄 API

| 方法   | 路徑             | 說明         |
| ------ | ---------------- | ------------ |
| GET    | /api/savings     | 獲取儲蓄列表 |
| GET    | /api/savings/:id | 獲取單筆儲蓄 |
| POST   | /api/savings     | 新增儲蓄     |
| PATCH  | /api/savings/:id | 更新儲蓄     |
| DELETE | /api/savings/:id | 刪除儲蓄     |

### 支出 API

| 方法   | 路徑              | 說明         |
| ------ | ----------------- | ------------ |
| GET    | /api/expenses     | 獲取支出列表 |
| GET    | /api/expenses/:id | 獲取單筆支出 |
| POST   | /api/expenses     | 新增支出     |
| PATCH  | /api/expenses/:id | 更新支出     |
| DELETE | /api/expenses/:id | 刪除支出     |

### 分類 API

| 方法   | 路徑                | 說明         |
| ------ | ------------------- | ------------ |
| GET    | /api/categories     | 獲取分類列表 |
| POST   | /api/categories     | 新增分類     |
| PATCH  | /api/categories/:id | 更新分類     |
| DELETE | /api/categories/:id | 刪除分類     |

### 統計 API

| 方法 | 路徑                      | 說明         |
| ---- | ------------------------- | ------------ |
| GET  | /api/stats/summary        | 獲取統計摘要 |
| GET  | /api/stats/category/:type | 獲取分類統計 |
| GET  | /api/stats/trend          | 獲取趨勢數據 |

### 報表 API

| 方法  | 路徑               | 說明         |
| ----- | ------------------ | ------------ |
| GET   | /api/report/config | 獲取報表設定 |
| PATCH | /api/report/config | 更新報表設定 |
| POST  | /api/report/test   | 發送測試報表 |

### 上傳 API

| 方法 | 路徑               | 說明     |
| ---- | ------------------ | -------- |
| POST | /api/upload/avatar | 上傳頭像 |

## 郵件設定

要啟用每日報表功能，需要在 `.env` 中配置 SMTP 設定：

### Gmail 設定

1. 開啟 Google 帳戶的「兩步驟驗證」
2. 在「應用程式密碼」中建立新密碼
3. 在 `.env` 中填入：

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
```

## 生產環境部署

### 建構專案

```bash
# 建構前後端
npm run build
```

### 啟動生產伺服器

```bash
npm start
```

## 授權

MIT License
