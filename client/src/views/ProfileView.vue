<script setup lang="ts">
import { ref } from "vue";
import { useAuthStore } from "@/stores/auth";

const authStore = useAuthStore();

const nickname = ref(authStore.user?.nickname || "");
const currentPassword = ref("");
const newPassword = ref("");
const confirmPassword = ref("");

const profileMessage = ref("");
const profileError = ref("");
const passwordMessage = ref("");
const passwordError = ref("");
const avatarError = ref("");

const savingProfile = ref(false);
const savingPassword = ref(false);

// 上傳頭像
const handleAvatarChange = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];

  if (!file) return;

  avatarError.value = "";

  // 檢查檔案類型
  if (
    !["image/jpeg", "image/png", "image/gif", "image/webp"].includes(file.type)
  ) {
    avatarError.value = "只支援 JPEG, PNG, GIF, WEBP 格式的圖片";
    return;
  }

  // 檢查檔案大小
  if (file.size > 5 * 1024 * 1024) {
    avatarError.value = "檔案大小不能超過 5MB";
    return;
  }

  const result = await authStore.uploadAvatar(file);

  if (!result.success) {
    avatarError.value = result.error;
  }
};

// 更新個人資料
const updateProfile = async () => {
  profileMessage.value = "";
  profileError.value = "";

  if (!nickname.value.trim()) {
    profileError.value = "暱稱不能為空";
    return;
  }

  savingProfile.value = true;
  const result = await authStore.updateProfile({
    nickname: nickname.value.trim(),
  });
  savingProfile.value = false;

  if (result.success) {
    profileMessage.value = "個人資料已更新";
  } else {
    profileError.value = result.error;
  }
};

// 修改密碼
const changePassword = async () => {
  passwordMessage.value = "";
  passwordError.value = "";

  if (!currentPassword.value) {
    passwordError.value = "請輸入目前密碼";
    return;
  }

  if (newPassword.value.length < 6) {
    passwordError.value = "新密碼至少需要6個字元";
    return;
  }

  if (newPassword.value !== confirmPassword.value) {
    passwordError.value = "兩次密碼輸入不一致";
    return;
  }

  savingPassword.value = true;
  const result = await authStore.changePassword(
    currentPassword.value,
    newPassword.value,
  );
  savingPassword.value = false;

  if (result.success) {
    passwordMessage.value = "密碼已修改";
    currentPassword.value = "";
    newPassword.value = "";
    confirmPassword.value = "";
  } else {
    passwordError.value = result.error;
  }
};
</script>

<template>
  <div class="p-6">
    <!-- 標題 -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold text-gray-900">個人設定</h1>
      <p class="text-gray-500 mt-1">管理您的帳戶資訊</p>
    </div>

    <div class="max-w-2xl space-y-6">
      <!-- 頭像設定 -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">頭像</h2>

        <div
          v-if="avatarError"
          class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm"
        >
          {{ avatarError }}
        </div>

        <div class="flex items-center gap-6">
          <div
            class="w-24 h-24 rounded-full bg-primary-100 flex items-center justify-center overflow-hidden"
          >
            <img
              v-if="authStore.user?.avatar"
              :src="authStore.user.avatar"
              alt="Avatar"
              class="w-full h-full object-cover"
            />
            <span v-else class="text-4xl text-primary-600 font-bold">
              {{
                authStore.user?.nickname?.[0] ||
                authStore.user?.email?.[0] ||
                "?"
              }}
            </span>
          </div>
          <div>
            <label class="btn-secondary cursor-pointer">
              <input
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                class="hidden"
                @change="handleAvatarChange"
              />
              上傳新頭像
            </label>
            <p class="text-sm text-gray-500 mt-2">
              支援 JPEG, PNG, GIF, WEBP，最大 5MB
            </p>
          </div>
        </div>
      </div>

      <!-- 個人資料 -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">個人資料</h2>

        <div
          v-if="profileMessage"
          class="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm"
        >
          {{ profileMessage }}
        </div>

        <div
          v-if="profileError"
          class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm"
        >
          {{ profileError }}
        </div>

        <form @submit.prevent="updateProfile" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              電子郵件
            </label>
            <input
              type="email"
              :value="authStore.user?.email"
              class="input bg-gray-50"
              disabled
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

          <button type="submit" :disabled="savingProfile" class="btn-primary">
            {{ savingProfile ? "儲存中..." : "儲存變更" }}
          </button>
        </form>
      </div>

      <!-- 修改密碼 -->
      <div class="card">
        <h2 class="text-lg font-semibold text-gray-900 mb-4">修改密碼</h2>

        <div
          v-if="passwordMessage"
          class="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-600 text-sm"
        >
          {{ passwordMessage }}
        </div>

        <div
          v-if="passwordError"
          class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm"
        >
          {{ passwordError }}
        </div>

        <form @submit.prevent="changePassword" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              目前密碼
            </label>
            <input
              v-model="currentPassword"
              type="password"
              class="input"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              新密碼
            </label>
            <input
              v-model="newPassword"
              type="password"
              class="input"
              placeholder="至少6個字元"
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              確認新密碼
            </label>
            <input
              v-model="confirmPassword"
              type="password"
              class="input"
              placeholder="再次輸入新密碼"
            />
          </div>

          <button type="submit" :disabled="savingPassword" class="btn-primary">
            {{ savingPassword ? "修改中..." : "修改密碼" }}
          </button>
        </form>
      </div>
    </div>
  </div>
</template>
