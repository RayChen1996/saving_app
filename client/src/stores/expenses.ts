import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/api";

interface Category {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
}

interface Expense {
  id: string;
  amount: number;
  description: string | null;
  date: string;
  category: Category | null;
  createdAt: string;
  updatedAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export const useExpensesStore = defineStore("expenses", () => {
  const expenses = ref<Expense[]>([]);
  const pagination = ref<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const loading = ref(false);

  // 獲取支出列表
  const fetchExpenses = async (params?: {
    startDate?: string;
    endDate?: string;
    categoryId?: string;
    page?: number;
    limit?: number;
  }) => {
    loading.value = true;
    try {
      const response = await api.get("/expenses", { params });
      expenses.value = response.data.expenses;
      pagination.value = response.data.pagination;
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "獲取資料失敗",
      };
    } finally {
      loading.value = false;
    }
  };

  // 新增支出
  const createExpense = async (data: {
    amount: number;
    description?: string;
    date?: string;
    categoryId?: string;
  }) => {
    try {
      const response = await api.post("/expenses", data);
      expenses.value.unshift(response.data.expense);
      return { success: true, expense: response.data.expense };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "新增失敗",
      };
    }
  };

  // 更新支出
  const updateExpense = async (
    id: string,
    data: {
      amount?: number;
      description?: string;
      date?: string;
      categoryId?: string;
    },
  ) => {
    try {
      const response = await api.patch(`/expenses/${id}`, data);
      const index = expenses.value.findIndex((e) => e.id === id);
      if (index !== -1) {
        expenses.value[index] = response.data.expense;
      }
      return { success: true, expense: response.data.expense };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "更新失敗",
      };
    }
  };

  // 刪除支出
  const deleteExpense = async (id: string) => {
    try {
      await api.delete(`/expenses/${id}`);
      expenses.value = expenses.value.filter((e) => e.id !== id);
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "刪除失敗",
      };
    }
  };

  return {
    expenses,
    pagination,
    loading,
    fetchExpenses,
    createExpense,
    updateExpense,
    deleteExpense,
  };
});
