import cron from "node-cron";
import { prisma } from "../lib/prisma";
import { sendEmail, generateDailyReportHtml } from "../services/email.service";

// 發送用戶每日報表
const sendDailyReportToUser = async (userId: string) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const [savings, expenses] = await Promise.all([
      prisma.saving.findMany({
        where: {
          userId: user.id,
          date: { gte: today, lt: tomorrow },
        },
        include: { category: true },
      }),
      prisma.expense.findMany({
        where: {
          userId: user.id,
          date: { gte: today, lt: tomorrow },
        },
        include: { category: true },
      }),
    ]);

    const totalSavings = savings.reduce((sum, s) => sum + s.amount, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

    // 按分類聚合
    const savingsMap = new Map<
      string,
      { name: string; amount: number; icon?: string }
    >();
    savings.forEach((s) => {
      const name = s.category?.name || "未分類";
      const icon = s.category?.icon;
      const existing = savingsMap.get(name);
      if (existing) {
        existing.amount += s.amount;
      } else {
        savingsMap.set(name, {
          name,
          amount: s.amount,
          icon: icon || undefined,
        });
      }
    });

    const expensesMap = new Map<
      string,
      { name: string; amount: number; icon?: string }
    >();
    expenses.forEach((e) => {
      const name = e.category?.name || "未分類";
      const icon = e.category?.icon;
      const existing = expensesMap.get(name);
      if (existing) {
        existing.amount += e.amount;
      } else {
        expensesMap.set(name, {
          name,
          amount: e.amount,
          icon: icon || undefined,
        });
      }
    });

    const html = generateDailyReportHtml({
      nickname: user.nickname || user.email.split("@")[0],
      date: today.toLocaleDateString("zh-TW", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      totalSavings,
      totalExpenses,
      netBalance: totalSavings - totalExpenses,
      savingsBreakdown: Array.from(savingsMap.values()),
      expensesBreakdown: Array.from(expensesMap.values()),
    });

    await sendEmail({
      to: user.email,
      subject: `📊 每日財務報表 - ${today.toLocaleDateString("zh-TW")}`,
      html,
    });

    console.log(`Daily report sent to ${user.email}`);
  } catch (error) {
    console.error(`Failed to send report to user ${userId}:`, error);
  }
};

// 檢查並發送報表
const checkAndSendReports = async () => {
  const now = new Date();
  const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

  console.log(`Checking reports for time: ${currentTime}`);

  try {
    // 找出所有啟用且設定為當前時間發送的用戶
    const configs = await prisma.reportConfig.findMany({
      where: {
        enabled: true,
        sendTime: currentTime,
      },
      select: { userId: true },
    });

    console.log(`Found ${configs.length} users to send reports`);

    for (const config of configs) {
      await sendDailyReportToUser(config.userId);
    }
  } catch (error) {
    console.error("Check and send reports error:", error);
  }
};

// 啟動定時任務 - 每分鐘檢查一次
export const startReportScheduler = () => {
  console.log("Starting daily report scheduler...");

  // 每分鐘執行一次，檢查是否有用戶需要發送報表
  cron.schedule("* * * * *", () => {
    checkAndSendReports();
  });

  console.log("Daily report scheduler started");
};
