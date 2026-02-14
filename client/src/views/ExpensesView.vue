<script setup lang="ts">
import { ref, onMounted } from "vue";
import { useExpensesStore } from "@/stores/expenses";
import { useCategoriesStore } from "@/stores/categories";

const expensesStore = useExpensesStore();
const categoriesStore = useCategoriesStore();

const showModal = ref(false);
const editingId = ref<string | null>(null);
const form = ref({
  amount: "",
  description: "",
  date: new Date().toISOString().split("T")[0],
  categoryId: "",
});
const error = ref("");

// 格式化金額
const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat("zh-TW", {
    style: "currency",
    currency: "TWD",
    minimumFractionDigits: 0,
  }).format(amount);
};

// 格式化日期
const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString("zh-TW");
};

// 開啟新增 Modal
const openAddModal = () => {
  editingId.value = null;
  form.value = {
    amount: "",
    description: "",
    date: new Date().toISOString().split("T")[0],
    categoryId: "",
  };
  error.value = "";
  showModal.value = true;
};

// 開啟編輯 Modal
const openEditModal = (expense: any) => {
  editingId.value = expense.id;
  form.value = {
    amount: String(expense.amount),
    description: expense.description || "",
    date: expense.date.split("T")[0],
    categoryId: expense.category?.id || "",
  };
  error.value = "";
  showModal.value = true;
};

// 提交表單
const handleSubmit = async () => {
  const amount = parseFloat(form.value.amount);
  if (isNaN(amount) || amount <= 0) {
    error.value = "請輸入有效的金額";
    return;
  }

  const data = {
    amount,
    description: form.value.description || undefined,
    date: new Date(form.value.date).toISOString(),
    categoryId: form.value.categoryId || undefined,
  };

  let result;
  if (editingId.value) {
    result = await expensesStore.updateExpense(editingId.value, data);
  } else {
    result = await expensesStore.createExpense(data);
  }

  if (result.success) {
    showModal.value = false;
  } else {
    error.value = result.error;
  }
};

// 刪除
const handleDelete = async (id: string) => {
  if (!confirm("確定要刪除這筆記錄嗎？")) return;
  await expensesStore.deleteExpense(id);
};

onMounted(async () => {
  await Promise.all([
    expensesStore.fetchExpenses(),
    categoriesStore.fetchCategories("expense"),
  ]);
});
</script>

<template>
  <div class="p-6">
    <!-- 標題 -->
    <div class="flex items-center justify-between mb-6">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">支出管理</h1>
        <p class="text-gray-500 mt-1">管理您的支出記錄</p>
      </div>
      <button @click="openAddModal" class="btn-primary">➕ 新增支出</button>
    </div>

    <!-- 載入中 -->
    <div
      v-if="expensesStore.loading"
      class="flex items-center justify-center h-64"
    >
      <div
        class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"
      ></div>
    </div>

    <!-- 列表 -->
    <div v-else class="card">
      <div
        v-if="expensesStore.expenses.length === 0"
        class="text-center py-12 text-gray-400"
      >
        暫無支出記錄，點擊上方按鈕新增
      </div>

      <div v-else class="divide-y divide-gray-100">
        <div
          v-for="expense in expensesStore.expenses"
          :key="expense.id"
          class="flex items-center justify-between py-4 hover:bg-gray-50 px-4 -mx-4 transition-colors"
        >
          <div class="flex items-center gap-4">
            <div
              class="w-12 h-12 rounded-full flex items-center justify-center text-2xl"
              :style="{
                backgroundColor: expense.category?.color + '20' || '#f3f4f6',
              }"
            >
              {{ expense.category?.icon || "💸" }}
            </div>
            <div>
              <p class="font-medium text-gray-900">
                {{ expense.category?.name || "未分類" }}
              </p>
              <p v-if="expense.description" class="text-sm text-gray-500">
                {{ expense.description }}
              </p>
              <p class="text-xs text-gray-400">
                {{ formatDate(expense.date) }}
              </p>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <span class="text-lg font-semibold text-red-600">
              -{{ formatCurrency(expense.amount) }}
            </span>
            <div class="flex gap-2">
              <button
                @click="openEditModal(expense)"
                class="p-2 text-gray-400 hover:text-primary-600 transition-colors"
              >
                ✏️
              </button>
              <button
                @click="handleDelete(expense.id)"
                class="p-2 text-gray-400 hover:text-red-600 transition-colors"
              >
                🗑️
              </button>
            </div>
          </div>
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
          {{ editingId ? "編輯支出" : "新增支出" }}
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
              金額 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="form.amount"
              type="number"
              step="1"
              min="0"
              class="input"
              placeholder="0"
              required
            />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              分類
            </label>
            <select v-model="form.categoryId" class="input">
              <option value="">未分類</option>
              <option
                v-for="cat in categoriesStore.expenseCategories"
                :key="cat.id"
                :value="cat.id"
              >
                {{ cat.icon }} {{ cat.name }}
              </option>
            </select>
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              日期
            </label>
            <input v-model="form.date" type="date" class="input" />
          </div>

          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              備註
            </label>
            <textarea
              v-model="form.description"
              class="input"
              rows="2"
              placeholder="可選"
            ></textarea>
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
