import { create } from 'zustand';
import { Plan } from '../types';

interface AppState {
  selectedPlan: Plan | null;
  user: any | null;
  setSelectedPlan: (plan: Plan | null) => void;
  setUser: (user: any) => void;
}

export const useStore = create<AppState>((set) => ({
  selectedPlan: null,
  user: null,
  setSelectedPlan: (plan) => set({ selectedPlan: plan }),
  setUser: (user) => set({ user }),
}));