import { create } from "zustand";
import { fetchSettings } from "@/lib/settings-api";

interface SettingsState {
  settings: Record<string, string>;
  loaded: boolean;
  loadSettings: () => Promise<void>;
  getSetting: (key: string, fallback?: string) => string;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  settings: {},
  loaded: false,
  loadSettings: async () => {
    if (get().loaded) return;
    try {
      const data = await fetchSettings();
      set({ settings: data, loaded: true });
    } catch {
      set({ loaded: true });
    }
  },
  getSetting: (key: string, fallback = "") => {
    return get().settings[key] || fallback;
  },
}));
