export type UserRole = 'NONE' | 'MANDOR' | 'ADMIN';

export type MaterialCategory =
  | 'Struktur & Cor'
  | 'Dinding & Bata'
  | 'Finishing & Cat'
  | 'Instalasi & Pipa'
  | 'Atap & Plafon'
  | 'Alat Kerja';

export const CATEGORIES: string[] = [
  'Semua',
  'Struktur & Cor',
  'Dinding & Bata',
  'Finishing & Cat',
  'Instalasi & Pipa',
  'Atap & Plafon',
  'Alat Kerja',
];

export type UrgencyLevel = 'Mendesak' | 'Hari ini' | 'Besok';

export type DailyNeedStatus = 'Dibutuhkan' | 'Sedang Dibeli' | 'Selesai / Diterima';

export interface PurchasedMaterial {
  id: string;
  name: string;
  brand: string;
  unitPrice: number;
  quantity: number;
  unit: string;
  totalPrice: number;
  purpose: string;
  category: string;
  purchasedAt: number; // timestamp in ms
  buyerName: string;
  storeName: string;
  isVerified: boolean;
  createdBy?: string;
}

export interface DailyNeed {
  id: string;
  itemName: string;
  requestedQty: number;
  unit: string;
  purpose: string;
  urgency: UrgencyLevel;
  category: string;
  status: DailyNeedStatus;
  requestedBy: string;
  createdAt: number; // timestamp in ms
  notes?: string;
  createdBy?: string;
}

export interface UserProfile {
  id: string;
  email?: string;
  fullName: string;
  role: 'admin' | 'mandor';
}

export interface CategoryExpense {
  category: string;
  totalAmount: number;
  count: number;
}
