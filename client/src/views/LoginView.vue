<script setup lang="ts">
import { ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { z } from "zod";

const router = useRouter();
const authStore = useAuthStore();

const email = ref("");
const password = ref("");
const error = ref("");
const loading = ref(false);

const loginSchema = z.object({
  email: z.string().email("請輸入有效的電子郵件"),
  password: z.string().min(1, "請輸入密碼"),
});

const handleSubmit = async () => {
  error.value = "";

  // 驗證
  const validation = loginSchema.safeParse({
    email: email.value,
    password: password.value,
  });

  if (!validation.success) {
    error.value = validation.error.errors[0].message;
    return;
  }

  loading.value = true;
  const result = await authStore.login(email.value, password.value);
  loading.value = false;

  if (result.success) {
    router.push("/");
  } else {
    error.value = result.error;
  }
};
</script>

<template>
  <div
    class="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-500 to-primary-700 p-4"
  >
    <div class="w-full max-w-md">
      <!-- Card -->
      <div class="bg-white rounded-2xl shadow-2xl p-8">
        <!-- Header -->
        <div class="text-center mb-8">
          <div class="text-5xl mb-4">💳</div>
          <h1 class="text-2xl font-bold text-gray-900">歡迎回來</h1>
          <p class="text-gray-500 mt-2">登入您的記帳帳戶</p>
        </div>

        <!-- Error -->
        <div
          v-if="error"
          class="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm"
        >
          {{ error }}
        </div>

        <!-- Form -->
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              電子郵件
            </label>
            <input
              v-model="email"
              type="email"
              class="input"
              placeholder="your@email.com"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              密碼
            </label>
            <input
              v-model="password"
              type="password"
              class="input"
              placeholder="••••••••"
              required
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full btn-primary py-3"
          >
            {{ loading ? "登入中..." : "登入" }}
          </button>
        </form>

        <!-- Footer -->
        <p class="mt-6 text-center text-sm text-gray-500">
          還沒有帳戶？
          <RouterLink
            to="/register"
            class="text-primary-600 hover:underline font-medium"
          >
            立即註冊
          </RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>
