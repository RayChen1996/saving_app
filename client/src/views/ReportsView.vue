<script setup lang="ts">
import { ref, onMounted } from "vue";
import api from "@/api";

interface ReportConfig {
  id: string;
  enabled: boolean;
  sendTime: string;
}

const config = ref<ReportConfig | null>(null);
const loading = ref(true);
const saving = ref(false);
const sending = ref(false);
const message = ref("");
const error = ref("");

// 獲取報表設定
const fetchConfig = async () => {
  loading.value = true;
  try {
    const response = await api.get("/report/config");
    config.value = response.data.config;
  } catch (err) {
    error.value = "獲取設定失敗";
  } finally {
    loading.value = false;
  }
};

// 更新設定
const updateConfig = async () => {
  if (!config.value) return;

  saving.value = true;
  message.value = "";
  error.value = "";

  try {
    await api.patch("/report/config", {
      enabled: config.value.enabled,
      sendTime: config.value.sendTime,
    });
    message.value = "設定已儲存";
  } catch (err) {
    error.value = "更新失敗";
  } finally {
    saving.value = false;
  }
};

// 發送測試報表
const sendTestReport = async () => {
  sending.value = true;
  message.value = "";
  error.value = "";

  try {
    const response = await api.post("/report/test");
    message.value = response.data.message;
  } catch (err: any) {
    error.value = err.response?.data?.error || "發送失敗";
  } finally {
    sending.value = false;
  }
};

onMounted(() => {
  fetchConfig();
});
</script>

<template>
  <div class="p-6">
    <!-- 標題 -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">報表設定</h1>
      <p class="text-gray-500 mt-1">設定每日財務報表發送</p>
    </div>

    <!-- 載入中 -->
    <div v-if="loading" class="flex items-center justify-center h-64">
      <div
        class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"
      ></div>
    </div>

    <div v-else class="max-w-2xl">
      <!-- 訊息 -->
      <div
        v-if="message"
        class="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-600"
      >
        {{ message }}
      </div>

      <div
        v-if="error"
        class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600"
      >
        {{ error }}
      </div>

      <!-- 設定卡片 -->
      <div class="card mb-6">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">📧 每日報表</h2>

        <div class="space-y-6">
          <!-- 啟用開關 -->
          <div class="flex items-center justify-between">
            <div>
              <p class="font-medium text-gray-900">啟用每日報表</p>
              <p class="text-sm text-gray-500">
                每天自動發送財務摘要到您的郵箱
              </p>
            </div>
            <label class="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                v-model="config!.enabled"
                class="sr-only peer"
              />
              <div
                class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"
              ></div>
            </label>
          </div>

          <!-- 發送時間 -->
          <div>
            <label class="block font-medium text-gray-900 mb-1">
              發送時間
            </label>
            <p class="text-sm text-gray-500 mb-2">選擇每天接收報表的時間</p>
            <input
              type="time"
              v-model="config!.sendTime"
              :disabled="!config!.enabled"
              class="input w-40"
            />
          </div>

          <!-- 儲存按鈕 -->
          <button @click="updateConfig" :disabled="saving" class="btn-primary">
            {{ saving ? "儲存中..." : "儲存設定" }}
          </button>
        </div>
      </div>

      <!-- 測試報表 -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">🧪 測試報表</h2>
        <p class="text-gray-500 mb-4">
          點擊下方按鈕立即發送一份測試報表到您的郵箱，以確認設定正確。
        </p>
        <button
          @click="sendTestReport"
          :disabled="sending"
          class="btn-secondary"
        >
          {{ sending ? "發送中..." : "發送測試報表" }}
        </button>
      </div>

      <!-- 說明 -->
      <div class="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
        <h3 class="font-medium text-amber-800 mb-2">⚠️ 注意事項</h3>
        <ul class="text-sm text-amber-700 space-y-1">
          <li>• 請確保伺服器已正確設定 SMTP 郵件服務</li>
          <li>• 報表將發送至您註冊時使用的電子郵件地址</li>
          <li>• 如果沒有收到郵件，請檢查垃圾郵件資料夾</li>
        </ul>
      </div>
    </div>
  </div>
</template>
