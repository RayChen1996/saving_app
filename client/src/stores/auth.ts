import { defineStore } from "pinia";
import { ref, computed } from "vue";
import api from "@/api";

interface User {
  id: string;
  email: string;
  nickname: string | null;
  avatar: string | null;
  createdAt: string;
}

export const useAuthStore = defineStore("auth", () => {
  const user = ref<User | null>(null);
  const token = ref<string | null>(null);
  const loading = ref(false);

  // 初始化 - 從 localStorage 恢復狀態
  const init = () => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");

    if (storedToken && storedUser) {
      token.value = storedToken;
      user.value = JSON.parse(storedUser);
    }
  };

  const isAuthenticated = computed(() => !!token.value);

  // 註冊
  const register = async (
    email: string,
    password: string,
    nickname?: string,
  ) => {
    loading.value = true;
    try {
      const response = await api.post("/auth/register", {
        email,
        password,
        nickname,
      });
      token.value = response.data.token;
      user.value = response.data.user;

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "註冊失敗",
      };
    } finally {
      loading.value = false;
    }
  };

  // 登入
  const login = async (email: string, password: string) => {
    loading.value = true;
    try {
      const response = await api.post("/auth/login", { email, password });
      token.value = response.data.token;
      user.value = response.data.user;

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "登入失敗",
      };
    } finally {
      loading.value = false;
    }
  };

  // 登出
  const logout = () => {
    token.value = null;
    user.value = null;
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  };

  // 獲取用戶資料
  const fetchUser = async () => {
    try {
      const response = await api.get("/auth/me");
      user.value = response.data.user;
      localStorage.setItem("user", JSON.stringify(response.data.user));
    } catch (error) {
      logout();
    }
  };

  // 更新個人資料
  const updateProfile = async (data: {
    nickname?: string;
    avatar?: string;
  }) => {
    try {
      const response = await api.patch("/auth/profile", data);
      user.value = response.data.user;
      localStorage.setItem("user", JSON.stringify(response.data.user));
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "更新失敗",
      };
    }
  };

  // 修改密碼
  const changePassword = async (
    currentPassword: string,
    newPassword: string,
  ) => {
    try {
      await api.patch("/auth/password", { currentPassword, newPassword });
      return { success: true };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "修改密碼失敗",
      };
    }
  };

  // 上傳頭像
  const uploadAvatar = async (file: File) => {
    const formData = new FormData();
    formData.append("avatar", file);

    try {
      const response = await api.post("/upload/avatar", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (user.value) {
        user.value.avatar = response.data.avatar;
        localStorage.setItem("user", JSON.stringify(user.value));
      }

      return { success: true, avatar: response.data.avatar };
    } catch (error: any) {
      return {
        success: false,
        error: error.response?.data?.error || "上傳失敗",
      };
    }
  };

  // 初始化
  init();

  return {
    user,
    token,
    loading,
    isAuthenticated,
    register,
    login,
    logout,
    fetchUser,
    updateProfile,
    changePassword,
    uploadAvatar,
  };
});
