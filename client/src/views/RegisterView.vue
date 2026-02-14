<script setup lang="ts">
import { ref } from "vue";
import { useRouter, RouterLink } from "vue-router";
import { useAuthStore } from "@/stores/auth";
import { z } from "zod";

const router = useRouter();
const authStore = useAuthStore();

const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const nickname = ref("");
const error = ref("");
const loading = ref(false);

const registerSchema = z
  .object({
    email: z.string().email("請輸入有效的電子郵件"),
    password: z.string().min(6, "密碼至少需要6個字元"),
    confirmPassword: z.string(),
    nickname: z.string().optional(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "兩次密碼輸入不一致",
    path: ["confirmPassword"],
  });

const handleSubmit = async () => {
  error.value = "";

  // 驗證
  const validation = registerSchema.safeParse({
    email: email.value,
    password: password.value,
    confirmPassword: confirmPassword.value,
    nickname: nickname.value || undefined,
  });

  if (!validation.success) {
    error.value = validation.error.errors[0].message;
    return;
  }

  loading.value = true;
  const result = await authStore.register(
    email.value,
    password.value,
    nickname.value || undefined,
  );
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
          <h1 class="text-2xl font-bold text-gray-900">建立帳戶</h1>
          <p class="text-gray-500 mt-2">開始管理您的財務</p>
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
              電子郵件 <span class="text-red-500">*</span>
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
              暱稱
            </label>
            <input
              v-model="nickname"
              type="text"
              class="input"
              placeholder="您的暱稱"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              密碼 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="password"
              type="password"
              class="input"
              placeholder="至少6個字元"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              確認密碼 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="confirmPassword"
              type="password"
              class="input"
              placeholder="再次輸入密碼"
              required
            />
          </div>

          <button
            type="submit"
            :disabled="loading"
            class="w-full btn-primary py-3"
          >
            {{ loading ? "註冊中..." : "註冊" }}
          </button>
        </form>

        <!-- Footer -->
        <p class="mt-6 text-center text-sm text-gray-500">
          已經有帳戶？
          <RouterLink
            to="/login"
            class="text-primary-600 hover:underline font-medium"
          >
            立即登入
          </RouterLink>
        </p>
      </div>
    </div>
  </div>
</template>
