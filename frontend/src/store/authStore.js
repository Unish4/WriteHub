import { create } from "zustand";
import api from "../api/axios";

const useAuthStore = create((set, get) => ({
  user: JSON.parse(localStorage.getItem("user") || "null"),
  token: localStorage.getItem("token") || null,
  isLoading: false,
  error: null,

  isAuthenticated: () => !!get().token && !!get().user,

  login: async (email, password) => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.post("/auth/login", { email, password });

      localStorage.setItem("token", response.token);

      localStorage.setItem("user", JSON.stringify(response.user));

      set({
        user: response.user,
        token: response.token,
        isLoading: false,
        error: null,
      });

      return response;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  register: async (name, email, password) => {
    set({ isLoading: true, error: null });
    try {
      const response = await api.post("/auth/register", {
        name,
        email,
        password,
      });

      localStorage.setItem("token", response.token);
      localStorage.setItem("user", JSON.stringify(response.user));

      set({
        user: response.user,
        token: response.token,
        isLoading: false,
        error: null,
      });

      return response;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    set({
      user: null,
      token: null,
      isLoading: false,
      error: null,
    });
  },

  checkAuth: async () => {
    const token = get().token;

    if (!token) {
      set({ user: null });
      return;
    }

    try {
      const response = await api.get("/auth/me");

      set({ user: response.data });
      localStorage.setItem("user", JSON.stringify(response.data));
    } catch (error) {
      get().logout();
    }
  },

  updateProfile: async (data) => {
    set({ isLoading: true, error: null });

    try {
      const response = await api.patch("/auth/me", data);

      set({ user: response.data, isLoading: false });
      localStorage.setItem("user", JSON.stringify(response.data));

      return response;
    } catch (error) {
      set({ isLoading: false, error: error.message });
      throw error;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
