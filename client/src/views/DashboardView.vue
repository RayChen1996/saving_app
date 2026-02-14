<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { Line, Doughnut } from "vue-chartjs";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
} from "chart.js";
import api from "@/api";

// 註冊 Chart.js 組件
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
);

interface Summary {
  totalSavings: number;
  totalExpenses: number;
  netBalance: number;
  savingsCount: number;
  expensesCount: number;
}

interface TrendData {
  date: string;
  savings: number;
  expenses: number;
}

interface CategoryStat {
  category: { name: string; icon?: string; color?: string } | null;
  amount: number;
  count: number;
}

const summary = ref<Summary | null>(null);
const trendData = ref<TrendData[]>([]);
const expenseStats = ref<CategoryStat[]>([]);
const loading = ref(true);

// 格式化金額
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    minimumFractionDigits: 0,
  }).format(amount);
};

// 取得本月日期範圍
const getMonthRange = () => {
  const now = new Date();
  const startDate = new Date(now.getFullYear(), now.getMonth(), 1);
  const endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return {
    startDate: startDate.toISOString(),
    endDate: endDate.toISOString(),
  };
};

// 趨勢圖表數據
const lineChartData = computed(() => ({
  labels: trendData.value.map((d) => d.date),
  datasets: [
    {
      label: "儲蓄",
      data: trendData.value.map((d) => d.savings),
      borderColor: "#22c55e",
      backgroundColor: "rgba(34, 197, 94, 0.1)",
      fill: true,
      tension: 0.4,
    },
    {
      label: "支出",
      data: trendData.value.map((d) => d.expenses),
      borderColor: "#ef4444",
      backgroundColor: "rgba(239, 68, 68, 0.1)",
      fill: true,
      tension: 0.4,
    },
  ],
}));

const lineChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "top" as const,
    },
  },
  scales: {
    y: {
      beginAtZero: true,
    },
  },
};

// 支出分類圓餅圖數據
const doughnutChartData = computed(() => ({
  labels: expenseStats.value.map((s) => s.category?.name || "未分類"),
  datasets: [
    {
      data: expenseStats.value.map((s) => s.amount),
      backgroundColor: expenseStats.value.map(
        (s) => s.category?.color || "#6b7280",
      ),
    },
  ],
}));

const doughnutChartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: "right" as const,
    },
  },
};

// 獲取數據
const fetchData = async () => {
  loading.value = true;
  const { startDate, endDate } = getMonthRange();

  try {
    const [summaryRes, trendRes, expenseStatsRes] = await Promise.all([
      api.get("/stats/summary", { params: { startDate, endDate } }),
      api.get("/stats/trend", {
        params: { startDate, endDate, groupBy: "day" },
      }),
      api.get("/stats/category/expenses", { params: { startDate, endDate } }),
    ]);

    summary.value = summaryRes.data.summary;
    trendData.value = trendRes.data.trend;
    expenseStats.value = expenseStatsRes.data.stats;
  } catch (error) {
    console.error("Failed to fetch dashboard data:", error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchData();
});
</script>

<template>
  <div class="p-6">
    <!-- 標題 -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">總覽</h1>
      <p class="text-gray-500 mt-1">本月財務摘要</p>
    </div>

    <!-- 載入中 -->
    <div v-if="loading" class="flex items-center justify-center h-64">
      <div
        class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"
      ></div>
    </div>

    <template v-else>
      <!-- 摘要卡片 -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">總儲蓄</p>
              <p class="text-2xl font-bold text-green-600 mt-1">
                {{ formatCurrency(summary?.totalSavings || 0) }}
              </p>
              <p class="text-xs text-gray-400 mt-1">
                {{ summary?.savingsCount || 0 }} 筆記錄
              </p>
            </div>
            <div class="text-4xl">💰</div>
          </div>
        </div>

        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">總支出</p>
              <p class="text-2xl font-bold text-red-600 mt-1">
                {{ formatCurrency(summary?.totalExpenses || 0) }}
              </p>
              <p class="text-xs text-gray-400 mt-1">
                {{ summary?.expensesCount || 0 }} 筆記錄
              </p>
            </div>
            <div class="text-4xl">💸</div>
          </div>
        </div>

        <div class="card">
          <div class="flex items-center justify-between">
            <div>
              <p class="text-sm text-gray-500">淨餘額</p>
              <p
                :class="[
                  'text-2xl font-bold mt-1',
                  (summary?.netBalance || 0) >= 0
                    ? 'text-green-600'
                    : 'text-red-600',
                ]"
              >
                {{ formatCurrency(summary?.netBalance || 0) }}
              </p>
              <p class="text-xs text-gray-400 mt-1">儲蓄 - 支出</p>
            </div>
            <div class="text-4xl">📊</div>
          </div>
        </div>
      </div>

      <!-- 圖表 -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- 趨勢圖 -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">本月趨勢</h3>
          <div class="h-64">
            <Line
              v-if="trendData.length > 0"
              :data="lineChartData"
              :options="lineChartOptions"
            />
            <div
              v-else
              class="flex items-center justify-center h-full text-gray-400"
            >
              暫無數據
            </div>
          </div>
        </div>

        <!-- 支出分類 -->
        <div class="card">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">支出分類</h3>
          <div class="h-64">
            <Doughnut
              v-if="expenseStats.length > 0"
              :data="doughnutChartData"
              :options="doughnutChartOptions"
            />
            <div
              v-else
              class="flex items-center justify-center h-full text-gray-400"
            >
              暫無數據
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
