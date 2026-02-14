<script setup lang="ts">
import { RouterLink, RouterView, useRoute } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const route = useRoute();
const authStore = useAuthStore();

const navigation = [
  { name: "總覽", path: "/", icon: "📊" },
  { name: "儲蓄", path: "/savings", icon: "💰" },
  { name: "支出", path: "/expenses", icon: "💸" },
  { name: "分類", path: "/categories", icon: "📁" },
  { name: "報表", path: "/reports", icon: "📧" },
];

const handleLogout = () => {
  authStore.logout();
  window.location.href = "/login";
};
</script>

<template>
  <div class="flex h-screen">
    <!-- 側邊欄 -->
    <aside class="w-64 bg-white border-r border-gray-200 flex flex-col">
      <!-- Logo -->
      <div
        class="h-16 flex items-center justify-center border-b border-gray-200"
      >
        <h1 class="text-xl font-bold text-primary-600">💳 記帳APP</h1>
      </div>

      <!-- 導航 -->
      <nav class="flex-1 p-4 space-y-1">
        <RouterLink
          v-for="item in navigation"
          :key="item.path"
          :to="item.path"
          :class="[
            'flex items-center px-4 py-3 rounded-lg transition-colors',
            route.path === item.path
              ? 'bg-primary-50 text-primary-600'
              : 'text-gray-600 hover:bg-gray-50',
          ]"
        >
          <span class="mr-3">{{ item.icon }}</span>
          <span class="font-medium">{{ item.name }}</span>
        </RouterLink>
      </nav>

      <!-- 用戶資訊 -->
      <div class="p-4 border-t border-gray-200">
        <RouterLink
          to="/profile"
          class="flex items-center p-3 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div
            class="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center overflow-hidden"
          >
            <img
              v-if="authStore.user?.avatar"
              :src="authStore.user.avatar"
              alt="Avatar"
              class="w-full h-full object-cover"
            />
            <span v-else class="text-primary-600 font-medium">
              {{
                authStore.user?.nickname?.[0] ||
                authStore.user?.email?.[0] ||
                "?"
              }}
            </span>
          </div>
          <div class="ml-3 flex-1 min-w-0">
            <p class="text-sm font-medium text-gray-900 truncate">
              {{ authStore.user?.nickname || authStore.user?.email }}
            </p>
            <p class="text-xs text-gray-500 truncate">
              {{ authStore.user?.email }}
            </p>
          </div>
        </RouterLink>
        <button
          @click="handleLogout"
          class="w-full mt-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          登出
        </button>
      </div>
    </aside>

    <!-- 主內容區 -->
    <main class="flex-1 overflow-auto">
      <RouterView />
    </main>
  </div>
</template>
