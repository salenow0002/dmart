import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AdminState {
  token: string | null;
  username: string | null;
  setAuth: (token: string, username: string) => void;
  logout: () => void;
  isLoggedIn: () => boolean;
}

export const useAdminStore = create<AdminState>()(
  persist(
    (set, get) => ({
      token: null,
      username: null,
      setAuth: (token, username) => set({ token, username }),
      logout: () => {
        localStorage.removeItem("admin_token");
        set({ token: null, username: null });
      },
      isLoggedIn: () => !!get().token,
    }),
    { name: "admin-auth" }
  )
);
