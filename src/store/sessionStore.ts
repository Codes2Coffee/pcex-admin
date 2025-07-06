import { create } from "zustand";

interface ISession {
  expired: boolean;
  setExpired: (v: any) => void;
}

export const useSessionStore = create<ISession>((set) => ({
  expired: false,
  setExpired: (value) => set({ expired: value }),
}));
