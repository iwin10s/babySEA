import { create } from "zustand";
import { persist, createJSONStorage, type StateStorage } from "zustand/middleware";
import type { BusinessFormat, PriceTier } from "@/lib/data/schema";
import type { Priority, Sector } from "@/lib/scoring/types";

export interface WizardState {
  sector: Sector | null;
  home_market: string;
  monthly_revenue_sgd: number | null;
  capital_available_sgd: number | null;
  format: BusinessFormat | null;
  price_tier: PriceTier | null;
  priority: Priority | null;
}

interface ProfileStore extends WizardState {
  setField: <K extends keyof WizardState>(field: K, value: WizardState[K]) => void;
  reset: () => void;
}

const noopStorage: StateStorage = {
  getItem: () => null,
  setItem: () => {},
  removeItem: () => {},
};

function getBrowserSessionStorage(): StateStorage {
  return typeof window === "undefined" ? noopStorage : window.sessionStorage;
}

const initialState: WizardState = {
  sector: null,
  home_market: "Malaysia",
  monthly_revenue_sgd: null,
  capital_available_sgd: null,
  format: null,
  price_tier: null,
  priority: null,
};

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set) => ({
      ...initialState,
      setField: (field, value) => set({ [field]: value } as Pick<WizardState, typeof field>),
      reset: () => set(initialState),
    }),
    {
      name: "babysea-profile",
      storage: createJSONStorage(() => getBrowserSessionStorage()),
    },
  ),
);
