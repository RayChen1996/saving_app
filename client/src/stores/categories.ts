import { defineStore } from "pinia";
import { ref, computed } from "vue";
import api from "@/api";

interface Category {
  id: string;
  name: string;
  type: "income" | "expense" | "saving";
  icon: string | null;
  color: string | null;
  createdAt: string;
}

export const useCategoriesStore = defineStore("categories", () => {
  const categories = ref<Category[]>([]);
  const loading = ref(false);

  const incomeCategories = computed(() =>
    categories.value.filter((c) => c.type === "income"),
  );

  const expenseCategories = computed(() =>
    categories.value.filter((c) => c.type === "expense"),
  );

  const savingCategories = computed(() =>
    categories.value.filter((c) => c.type === "saving"),
  );

  // 獲取分類列表
  const fetchCategories = async (type?: string) => {
    loading.value = true;
    try {
      const response = await api.get("/categories", { params: { type } });
      categories.value = response.data.categories;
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

  // 新增分類
  const createCategory = async (data: {
    name: string;
    type: "income" | "expense" | "saving";
    icon?: string;
    color?: string;
  }) => {
    try {
      const response = await api.post("/categories", data);
      categories.value.push(response.data.category);
      return { success: true, category: response.data.category };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "新增失敗",
      };
    }
  };

  // 更新分類
  const updateCategory = async (
    id: string,
    data: {
      name?: string;
      type?: "income" | "expense" | "saving";
      icon?: string;
      color?: string;
    },
  ) => {
    try {
      const response = await api.patch(`/categories/${id}`, data);
      const index = categories.value.findIndex((c) => c.id === id);
      if (index !== -1) {
        categories.value[index] = response.data.category;
      }
      return { success: true, category: response.data.category };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "更新失敗",
      };
    }
  };

  // 刪除分類
  const deleteCategory = async (id: string) => {
    try {
      await api.delete(`/categories/${id}`);
      categories.value = categories.value.filter((c) => c.id !== id);
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "刪除失敗",
      };
    }
  };

  return {
    categories,
    loading,
    incomeCategories,
    expenseCategories,
    savingCategories,
    fetchCategories,
    createCategory,
    updateCategory,
    deleteCategory,
  };
});
