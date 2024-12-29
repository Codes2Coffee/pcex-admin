import { create } from "zustand";

interface UseDashboard {
  selected: string;
  setSelected: (v: any) => void;
}

export const useDashboardStore = create<UseDashboard>((set) => ({
  selected: "",
  setSelected: (value) => set({ selected: value }),
}));
