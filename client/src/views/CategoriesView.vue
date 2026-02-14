<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useCategoriesStore } from "@/stores/categories";

const categoriesStore = useCategoriesStore();

const showModal = ref(false);
const editingId = ref<string | null>(null);
const activeTab = ref<"expense" | "saving" | "income">("expense");
const form = ref({
  name: "",
  type: "expense" as "expense" | "saving" | "income",
  icon: "📦",
  color: "#6366f1",
});
const error = ref("");

const icons = [
  "💰",
  "💸",
  "🍔",
  "🚗",
  "🛍️",
  "🎮",
  "🏠",
  "📱",
  "💊",
  "📚",
  "✈️",
  "🎬",
  "🎁",
  "💡",
  "🏦",
  "📈",
  "📦",
];
const colors = [
  "#22c55e",
  "#ef4444",
  "#3b82f6",
  "#f97316",
  "#eab308",
  "#ec4899",
  "#8b5cf6",
  "#6366f1",
  "#14b8a6",
  "#6b7280",
];

// 依據 Tab 過濾分類
const filteredCategories = computed(() => {
  switch (activeTab.value) {
    case "expense":
      return categoriesStore.expenseCategories;
    case "saving":
      return categoriesStore.savingCategories;
    case "income":
      return categoriesStore.incomeCategories;
    default:
      return [];
  }
});

// 開啟新增 Modal
const openAddModal = () => {
  editingId.value = null;
  form.value = {
    name: "",
    type: activeTab.value,
    icon: "📦",
    color: "#6366f1",
  };
  error.value = "";
  showModal.value = true;
};

// 開啟編輯 Modal
const openEditModal = (category: any) => {
  editingId.value = category.id;
  form.value = {
    name: category.name,
    type: category.type,
    icon: category.icon || "📦",
    color: category.color || "#6366f1",
  };
  error.value = "";
  showModal.value = true;
};

// 提交表單
const handleSubmit = async () => {
  if (!form.value.name.trim()) {
    error.value = "請輸入分類名稱";
    return;
  }

  const data = {
    name: form.value.name.trim(),
    type: form.value.type,
    icon: form.value.icon,
    color: form.value.color,
  };

  let result;
  if (editingId.value) {
    result = await categoriesStore.updateCategory(editingId.value, data);
  } else {
    result = await categoriesStore.createCategory(data);
  }

  if (result.success) {
    showModal.value = false;
  } else {
    error.value = result.error;
  }
};

// 刪除
const handleDelete = async (id: string) => {
  if (!confirm("確定要刪除這個分類嗎？使用此分類的記錄將變為未分類。")) return;
  await categoriesStore.deleteCategory(id);
};

onMounted(() => {
  categoriesStore.fetchCategories();
});
</script>

<template>
  <div class="p-6">
    <!-- 標題 -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">分類管理</h1>
        <p class="text-gray-500 mt-1">自訂您的收支分類</p>
      </div>
      <button @click="openAddModal" class="btn-primary">➕ 新增分類</button>
    </div>

    <!-- Tabs -->
    <div class="flex gap-2 mb-6">
      <button
        @click="activeTab = 'expense'"
        :class="[
          'px-4 py-2 rounded-lg font-medium transition-colors',
          activeTab === 'expense'
            ? 'bg-red-100 text-red-600'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
        ]"
      >
        💸 支出分類
      </button>
      <button
        @click="activeTab = 'saving'"
        :class="[
          'px-4 py-2 rounded-lg font-medium transition-colors',
          activeTab === 'saving'
            ? 'bg-green-100 text-green-600'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
        ]"
      >
        💰 儲蓄分類
      </button>
      <button
        @click="activeTab = 'income'"
        :class="[
          'px-4 py-2 rounded-lg font-medium transition-colors',
          activeTab === 'income'
            ? 'bg-blue-100 text-blue-600'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
        ]"
      >
        📥 收入分類
      </button>
    </div>

    <!-- 載入中 -->
    <div
      v-if="categoriesStore.loading"
      class="flex items-center justify-center h-64"
    >
      <div
        class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"
      ></div>
    </div>

    <!-- 分類列表 -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-if="filteredCategories.length === 0"
        class="col-span-full text-center py-12 text-gray-400"
      >
        暫無分類，點擊上方按鈕新增
      </div>

      <div
        v-for="category in filteredCategories"
        :key="category.id"
        class="card flex items-center justify-between"
      >
        <div class="flex items-center gap-3">
          <div
            class="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
            :style="{ backgroundColor: category.color + '20' }"
          >
            {{ category.icon }}
          </div>
          <div>
            <p class="font-medium text-gray-900">{{ category.name }}</p>
            <div
              class="w-4 h-4 rounded-full mt-1"
              :style="{ backgroundColor: category.color }"
            ></div>
          </div>
        </div>
        <div class="flex gap-2">
          <button
            @click="openEditModal(category)"
            class="p-2 text-gray-400 hover:text-primary-600 transition-colors"
          >
            ✏️
          </button>
          <button
            @click="handleDelete(category.id)"
            class="p-2 text-gray-400 hover:text-red-600 transition-colors"
          >
            🗑️
          </button>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div
      v-if="showModal"
      class="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
      @click.self="showModal = false"
    >
      <div class="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
        <h2 class="text-xl font-bold text-gray-900 mb-4">
          {{ editingId ? "編輯分類" : "新增分類" }}
        </h2>

        <div
          v-if="error"
          class="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm"
        >
          {{ error }}
        </div>

        <form @submit.prevent="handleSubmit" class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              名稱 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.name"
              type="text"
              class="input"
              placeholder="分類名稱"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              類型
            </label>
            <select v-model="form.type" class="input">
              <option value="expense">支出</option>
              <option value="saving">儲蓄</option>
              <option value="income">收入</option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              圖示
            </label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="icon in icons"
                :key="icon"
                type="button"
                @click="form.icon = icon"
                :class="[
                  'w-10 h-10 rounded-lg flex items-center justify-center text-xl transition-all',
                  form.icon === icon
                    ? 'bg-primary-100 ring-2 ring-primary-500'
                    : 'bg-gray-100 hover:bg-gray-200',
                ]"
              >
                {{ icon }}
              </button>
            </div>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">
              顏色
            </label>
            <div class="flex flex-wrap gap-2">
              <button
                v-for="color in colors"
                :key="color"
                type="button"
                @click="form.color = color"
                :class="[
                  'w-8 h-8 rounded-full transition-all',
                  form.color === color
                    ? 'ring-2 ring-offset-2 ring-gray-400'
                    : '',
                ]"
                :style="{ backgroundColor: color }"
              ></button>
            </div>
          </div>

          <div class="flex gap-3 pt-2">
            <button
              type="button"
              @click="showModal = false"
              class="flex-1 btn-secondary"
            >
              取消
            </button>
            <button type="submit" class="flex-1 btn-primary">
              {{ editingId ? "更新" : "新增" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>
