import { PurchasedMaterial, DailyNeed } from '../types';

const PURCHASES_KEY = 'matbangun_purchases';
const DAILY_NEEDS_KEY = 'matbangun_daily_needs';
const ROLE_KEY = 'matbangun_current_role';

// Initial clean empty state (sesuai pesan Android: "Data aplikasi masih kosong & bersih, siap digunakan langsung.")
export const storage = {
  getPurchases(): PurchasedMaterial[] {
    try {
      const data = localStorage.getItem(PURCHASES_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  savePurchases(items: PurchasedMaterial[]): void {
    try {
      localStorage.setItem(PURCHASES_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save purchases to localStorage', e);
    }
  },

  getDailyNeeds(): DailyNeed[] {
    try {
      const data = localStorage.getItem(DAILY_NEEDS_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveDailyNeeds(items: DailyNeed[]): void {
    try {
      localStorage.setItem(DAILY_NEEDS_KEY, JSON.stringify(items));
    } catch (e) {
      console.error('Failed to save daily needs to localStorage', e);
    }
  },

  getSavedRole(): string {
    return localStorage.getItem(ROLE_KEY) || 'NONE';
  },

  saveRole(role: string): void {
    localStorage.setItem(ROLE_KEY, role);
  },

  clearAll(): void {
    localStorage.removeItem(PURCHASES_KEY);
    localStorage.removeItem(DAILY_NEEDS_KEY);
  },
};
