import { defineStore } from "pinia";
import { ref } from "vue";
import api from "@/api";

interface Category {
  id: string;
  name: string;
  icon: string | null;
  color: string | null;
}

interface Saving {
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

export const useSavingsStore = defineStore("savings", () => {
  const savings = ref<Saving[]>([]);
  const pagination = ref<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const loading = ref(false);

  // 獲取儲蓄列表
  const fetchSavings = async (params?: {
    startDate?: string;
    endDate?: string;
    categoryId?: string;
    page?: number;
    limit?: number;
  }) => {
    loading.value = true;
    try {
      const response = await api.get("/savings", { params });
      savings.value = response.data.savings;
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

  // 新增儲蓄
  const createSaving = async (data: {
    amount: number;
    description?: string;
    date?: string;
    categoryId?: string;
  }) => {
    try {
      const response = await api.post("/savings", data);
      savings.value.unshift(response.data.saving);
      return { success: true, saving: response.data.saving };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "新增失敗",
      };
    }
  };

  // 更新儲蓄
  const updateSaving = async (
    id: string,
    data: {
      amount?: number;
      description?: string;
      date?: string;
      categoryId?: string;
    },
  ) => {
    try {
      const response = await api.patch(`/savings/${id}`, data);
      const index = savings.value.findIndex((s) => s.id === id);
      if (index !== -1) {
        savings.value[index] = response.data.saving;
      }
      return { success: true, saving: response.data.saving };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "更新失敗",
      };
    }
  };

  // 刪除儲蓄
  const deleteSaving = async (id: string) => {
    try {
      await api.delete(`/savings/${id}`);
      savings.value = savings.value.filter((s) => s.id !== id);
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "刪除失敗",
      };
    }
  };

  return {
    savings,
    pagination,
    loading,
    fetchSavings,
    createSaving,
    updateSaving,
    deleteSaving,
  };
});
