import nodemailer from "nodemailer";

interface EmailOptions {
  to: string;
  subject: string;
  html: string;
}

// 創建郵件傳送器
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

// 發送郵件
export const sendEmail = async (options: EmailOptions): Promise<boolean> => {
  try {
    const transporter = createTransporter();

    await transporter.sendMail({
      from: `"記帳APP" <${process.env.SMTP_USER}>`,
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    console.log(`Email sent to ${options.to}`);
    return true;
  } catch (error) {
    console.error("Send email error:", error);
    return false;
  }
};

// 生成每日報表 HTML
export const generateDailyReportHtml = (data: {
  nickname: string;
  date: string;
  totalSavings: number;
  totalExpenses: number;
  netBalance: number;
  savingsBreakdown: Array<{ name: string; amount: number; icon?: string }>;
  expensesBreakdown: Array<{ name: string; amount: number; icon?: string }>;
}): string => {
  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("zh-TW", {
      style: "currency",
      currency: "TWD",
      minimumFractionDigits: 0,
    }).format(amount);

  const savingsRows =
    data.savingsBreakdown.length > 0
      ? data.savingsBreakdown
          .map(
            (s) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${s.icon || "💰"} ${s.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right; color: #22c55e;">${formatCurrency(s.amount)}</td>
      </tr>
    `,
          )
          .join("")
      : '<tr><td colspan="2" style="padding: 8px; text-align: center; color: #9ca3af;">今日無儲蓄記錄</td></tr>';

  const expensesRows =
    data.expensesBreakdown.length > 0
      ? data.expensesBreakdown
          .map(
            (e) => `
      <tr>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb;">${e.icon || "📦"} ${e.name}</td>
        <td style="padding: 8px; border-bottom: 1px solid #e5e7eb; text-align: right; color: #ef4444;">${formatCurrency(e.amount)}</td>
      </tr>
    `,
          )
          .join("")
      : '<tr><td colspan="2" style="padding: 8px; text-align: center; color: #9ca3af;">今日無支出記錄</td></tr>';

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background-color: #f3f4f6; margin: 0; padding: 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: white; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
    <!-- Header -->
    <div style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 30px; text-align: center;">
      <h1 style="color: white; margin: 0; font-size: 24px;">📊 每日財務報表</h1>
      <p style="color: rgba(255,255,255,0.9); margin: 10px 0 0 0;">${data.date}</p>
    </div>

    <!-- Greeting -->
    <div style="padding: 20px 30px 0;">
      <p style="color: #374151; font-size: 16px;">Hi ${data.nickname}，</p>
      <p style="color: #6b7280; font-size: 14px;">以下是您的每日財務摘要：</p>
    </div>

    <!-- Summary Cards -->
    <div style="padding: 20px 30px; display: flex; gap: 15px;">
      <div style="flex: 1; background: #f0fdf4; border-radius: 8px; padding: 15px; text-align: center;">
        <p style="margin: 0; color: #22c55e; font-size: 12px;">總儲蓄</p>
        <p style="margin: 5px 0 0; color: #16a34a; font-size: 20px; font-weight: bold;">${formatCurrency(data.totalSavings)}</p>
      </div>
      <div style="flex: 1; background: #fef2f2; border-radius: 8px; padding: 15px; text-align: center;">
        <p style="margin: 0; color: #ef4444; font-size: 12px;">總支出</p>
        <p style="margin: 5px 0 0; color: #dc2626; font-size: 20px; font-weight: bold;">${formatCurrency(data.totalExpenses)}</p>
      </div>
      <div style="flex: 1; background: #eef2ff; border-radius: 8px; padding: 15px; text-align: center;">
        <p style="margin: 0; color: #6366f1; font-size: 12px;">淨餘額</p>
        <p style="margin: 5px 0 0; color: ${data.netBalance >= 0 ? "#16a34a" : "#dc2626"}; font-size: 20px; font-weight: bold;">${formatCurrency(data.netBalance)}</p>
      </div>
    </div>

    <!-- Savings Details -->
    <div style="padding: 0 30px 20px;">
      <h3 style="color: #374151; font-size: 16px; margin-bottom: 10px;">💰 儲蓄明細</h3>
      <table style="width: 100%; border-collapse: collapse;">
        ${savingsRows}
      </table>
    </div>

    <!-- Expenses Details -->
    <div style="padding: 0 30px 20px;">
      <h3 style="color: #374151; font-size: 16px; margin-bottom: 10px;">💸 支出明細</h3>
      <table style="width: 100%; border-collapse: collapse;">
        ${expensesRows}
      </table>
    </div>

    <!-- Footer -->
    <div style="background: #f9fafb; padding: 20px 30px; text-align: center;">
      <p style="color: #9ca3af; font-size: 12px; margin: 0;">此郵件由記帳APP自動發送</p>
      <p style="color: #9ca3af; font-size: 12px; margin: 5px 0 0;">如需停止接收，請至應用程式設定中關閉</p>
    </div>
  </div>
</body>
</html>
  `;
};
