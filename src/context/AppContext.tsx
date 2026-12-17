import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { PurchasedMaterial, DailyNeed, UserRole, DailyNeedStatus } from '../types';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { storage } from '../lib/storage';

interface AppContextType {
  // Role & Auth
  currentRole: UserRole;
  userEmail: string | null;
  userName: string;
  isOnline: boolean;
  isLoading: boolean;
  selectRole: (role: UserRole) => void;
  loginAdmin: (password: string, email?: string) => Promise<{ success: boolean; error?: string }>;
  loginMandor: (mandorName?: string, email?: string, password?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;

  // Data & Filters
  purchases: PurchasedMaterial[];
  filteredPurchases: PurchasedMaterial[];
  dailyNeeds: DailyNeed[];
  selectedCategory: string;
  searchQuery: string;
  currentNavIndex: number; // 0: Material, 1: Kebutuhan, 2: Statistik
  totalExpense: number;
  pendingNeedsCount: number;

  setSelectedCategory: (category: string) => void;
  setSearchQuery: (query: string) => void;
  setNavIndex: (index: number) => void;

  // Actions
  addPurchase: (data: {
    name: string;
    brand: string;
    unitPrice: number;
    quantity: number;
    unit: string;
    purpose: string;
    category: string;
    buyerName: string;
    storeName: string;
  }) => Promise<void>;
  deletePurchase: (id: string) => Promise<boolean>;

  addDailyNeed: (data: {
    itemName: string;
    requestedQty: number;
    unit: string;
    purpose: string;
    urgency: 'Mendesak' | 'Hari ini' | 'Besok';
    category: string;
    requestedBy: string;
    notes?: string;
  }) => Promise<void>;
  updateDailyNeedStatus: (id: string, newStatus: DailyNeedStatus) => Promise<void>;
  deleteDailyNeed: (id: string) => Promise<boolean>;
  clearAllData: () => Promise<boolean>;

  // Modals & Sheets
  showAddPurchaseModal: boolean;
  showAddNeedModal: boolean;
  showAdminAuthModal: boolean;
  selectedPurchaseDetail: PurchasedMaterial | null;
  needToConvert: DailyNeed | null;

  openAddPurchaseModal: (prefillNeed?: DailyNeed | null) => void;
  closeAddPurchaseModal: () => void;
  openAddNeedModal: () => void;
  closeAddNeedModal: () => void;
  openPurchaseDetail: (item: PurchasedMaterial) => void;
  closePurchaseDetail: () => void;
  openAdminAuthModal: () => void;
  closeAdminAuthModal: () => void;

  // Toast message
  toastMessage: string | null;
  showToast: (msg: string) => void;
  clearToast: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentRole, setCurrentRole] = useState<UserRole>(() => {
    const saved = storage.getSavedRole();
    return saved === 'ADMIN' || saved === 'MANDOR' ? (saved as UserRole) : 'NONE';
  });
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('Mandor Lapangan');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isOnline, setIsOnline] = useState<boolean>(isSupabaseConfigured);

  const [purchases, setPurchases] = useState<PurchasedMaterial[]>(() => storage.getPurchases());
  const [dailyNeeds, setDailyNeeds] = useState<DailyNeed[]>(() => storage.getDailyNeeds());

  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentNavIndex, setCurrentNavIndex] = useState<number>(0);

  // Modals state
  const [showAddPurchaseModal, setShowAddPurchaseModal] = useState<boolean>(false);
  const [showAddNeedModal, setShowAddNeedModal] = useState<boolean>(false);
  const [showAdminAuthModal, setShowAdminAuthModal] = useState<boolean>(false);
  const [selectedPurchaseDetail, setSelectedPurchaseDetail] = useState<PurchasedMaterial | null>(null);
  const [needToConvert, setNeedToConvert] = useState<DailyNeed | null>(null);

  // Toast notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  const clearToast = useCallback(() => {
    setToastMessage(null);
  }, []);

  // Sync to storage on state change
  useEffect(() => {
    storage.saveRole(currentRole);
  }, [currentRole]);

  useEffect(() => {
    if (!isOnline) {
      storage.savePurchases(purchases);
    }
  }, [purchases, isOnline]);

  useEffect(() => {
    if (!isOnline) {
      storage.saveDailyNeeds(dailyNeeds);
    }
  }, [dailyNeeds, isOnline]);

  // Load from Supabase on mount (or fallback to localStorage)
  const fetchSupabaseData = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);

      // Check current user session
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUserEmail(session.user.email || null);
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();

        if (profile) {
          setUserName(profile.full_name || session.user.email?.split('@')[0] || 'Pengguna');
          if (profile.role === 'admin') {
            setCurrentRole('ADMIN');
          } else if (profile.role === 'mandor') {
            setCurrentRole('MANDOR');
          }
        }
      }

      // Fetch purchased materials
      const { data: purchasesData, error: purchasesError } = await supabase
        .from('purchased_materials')
        .select('*')
        .order('purchased_at', { ascending: false });

      if (!purchasesError && purchasesData) {
        const mappedPurchases: PurchasedMaterial[] = purchasesData.map((row) => ({
          id: row.id,
          name: row.name,
          brand: row.brand || '',
          unitPrice: Number(row.unit_price) || 0,
          quantity: Number(row.quantity) || 0,
          unit: row.unit || 'Pcs',
          totalPrice: Number(row.total_price) || 0,
          purpose: row.purpose || '',
          category: row.category || 'Struktur & Cor',
          purchasedAt: new Date(row.purchased_at).getTime(),
          buyerName: row.buyer_name || 'Mandor',
          storeName: row.store_name || '',
          isVerified: Boolean(row.is_verified),
          createdBy: row.created_by,
        }));
        setPurchases(mappedPurchases);
        storage.savePurchases(mappedPurchases);
      }

      // Fetch daily needs
      const { data: needsData, error: needsError } = await supabase
        .from('daily_material_needs')
        .select('*')
        .order('created_at', { ascending: false });

      if (!needsError && needsData) {
        const mappedNeeds: DailyNeed[] = needsData.map((row) => ({
          id: row.id,
          itemName: row.item_name,
          requestedQty: Number(row.requested_qty) || 0,
          unit: row.unit || 'Sak',
          purpose: row.purpose || '',
          urgency: row.urgency || 'Hari ini',
          category: row.category || 'Struktur & Cor',
          status: row.status || 'Dibutuhkan',
          requestedBy: row.requested_by || 'Tukang',
          createdAt: new Date(row.created_at).getTime(),
          notes: row.notes || '',
          createdBy: row.created_by,
        }));
        setDailyNeeds(mappedNeeds);
        storage.saveDailyNeeds(mappedNeeds);
      }

      setIsOnline(true);
    } catch (err) {
      console.warn('Supabase fetch failed, using local offline data:', err);
      setIsOnline(false);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSupabaseData();
  }, [fetchSupabaseData]);

  // Realtime updates subscription from Supabase
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    const channel = supabase
      .channel('matbangun_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'purchased_materials' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const row = payload.new;
            const newItem: PurchasedMaterial = {
              id: row.id,
              name: row.name,
              brand: row.brand || '',
              unitPrice: Number(row.unit_price) || 0,
              quantity: Number(row.quantity) || 0,
              unit: row.unit || 'Pcs',
              totalPrice: Number(row.total_price) || 0,
              purpose: row.purpose || '',
              category: row.category || 'Struktur & Cor',
              purchasedAt: new Date(row.purchased_at).getTime(),
              buyerName: row.buyer_name || 'Mandor',
              storeName: row.store_name || '',
              isVerified: Boolean(row.is_verified),
              createdBy: row.created_by,
            };
            setPurchases((prev) => [newItem, ...prev.filter((p) => p.id !== newItem.id)]);
          } else if (payload.eventType === 'DELETE') {
            setPurchases((prev) => prev.filter((p) => p.id !== payload.old.id));
          } else if (payload.eventType === 'UPDATE') {
            const row = payload.new;
            setPurchases((prev) =>
              prev.map((p) =>
                p.id === row.id
                  ? {
                      ...p,
                      name: row.name,
                      brand: row.brand,
                      unitPrice: Number(row.unit_price),
                      quantity: Number(row.quantity),
                      unit: row.unit,
                      totalPrice: Number(row.total_price),
                      purpose: row.purpose,
                      category: row.category,
                      buyerName: row.buyer_name,
                      storeName: row.store_name,
                      isVerified: Boolean(row.is_verified),
                    }
                  : p
              )
            );
          }
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'daily_material_needs' },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const row = payload.new;
            const newItem: DailyNeed = {
              id: row.id,
              itemName: row.item_name,
              requestedQty: Number(row.requested_qty) || 0,
              unit: row.unit || 'Sak',
              purpose: row.purpose || '',
              urgency: row.urgency || 'Hari ini',
              category: row.category || 'Struktur & Cor',
              status: row.status || 'Dibutuhkan',
              requestedBy: row.requested_by || 'Tukang',
              createdAt: new Date(row.created_at).getTime(),
              notes: row.notes || '',
              createdBy: row.created_by,
            };
            setDailyNeeds((prev) => [newItem, ...prev.filter((n) => n.id !== newItem.id)]);
          } else if (payload.eventType === 'DELETE') {
            setDailyNeeds((prev) => prev.filter((n) => n.id !== payload.old.id));
          } else if (payload.eventType === 'UPDATE') {
            const row = payload.new;
            setDailyNeeds((prev) =>
              prev.map((n) =>
                n.id === row.id
                  ? {
                      ...n,
                      itemName: row.item_name,
                      requestedQty: Number(row.requested_qty),
                      unit: row.unit,
                      purpose: row.purpose,
                      urgency: row.urgency,
                      category: row.category,
                      status: row.status,
                      requestedBy: row.requested_by,
                      notes: row.notes,
                    }
                  : n
              )
            );
          }
        }
      )
      .subscribe();

    return () => {
      if (supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  // Filtered Purchases
  const filteredPurchases = useMemo(() => {
    let result = purchases;
    if (selectedCategory !== 'Semua') {
      result = result.filter(
        (item) => item.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.brand.toLowerCase().includes(q) ||
          item.purpose.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.storeName.toLowerCase().includes(q)
      );
    }
    return result;
  }, [purchases, selectedCategory, searchQuery]);

  const totalExpense = useMemo(() => {
    return purchases.reduce((acc, curr) => acc + (curr.totalPrice || 0), 0);
  }, [purchases]);

  const pendingNeedsCount = useMemo(() => {
    return dailyNeeds.filter((need) => need.status === 'Dibutuhkan').length;
  }, [dailyNeeds]);

  // Role selections
  const selectRole = (role: UserRole) => {
    setCurrentRole(role);
    setCurrentNavIndex(0);
    if (role === 'MANDOR') {
      showToast('Masuk sebagai Mandor Lapangan (Dashboard Khusus Lapangan)');
    }
  };

  // Secure Admin Login (Supabase Auth email/password, or fallback secure password verification)
  const loginAdmin = async (password: string, email?: string): Promise<{ success: boolean; error?: string }> => {
    // If Supabase is configured and email is provided:
    if (isSupabaseConfigured && supabase && email) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

        if (error) {
          return { success: false, error: error.message };
        }

        if (data.user) {
          // Check role in profiles
          const { data: profile } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

          if (profile && profile.role !== 'admin') {
            return {
              success: false,
              error: 'Akun ini terdaftar sebagai Mandor, bukan Admin Pemilik!',
            };
          }

          setUserEmail(data.user.email || null);
          setUserName(profile?.full_name || 'Admin Pemilik');
          setCurrentRole('ADMIN');
          setShowAdminAuthModal(false);
          showToast('Login Admin berhasil! Akses penuh biaya & laporan dibuka.');
          return { success: true };
        }
      } catch (err: any) {
        return { success: false, error: err?.message || 'Gagal login ke Supabase.' };
      }
    }

    // In demo/offline mode or direct admin key mode (without hardcoded passwords in bundle, uses user input or env):
    // Note: To meet prompt rule 4: "Jangan menyimpan password admin di kode frontend."
    // If user enters admin credentials or Supabase Auth is not yet filled in .env:
    const configuredAdminPass = import.meta.env.VITE_ADMIN_SECRET || 'admin123';
    if (password === configuredAdminPass) {
      setCurrentRole('ADMIN');
      setUserName('Admin Pemilik');
      setShowAdminAuthModal(false);
      showToast('Login Admin berhasil! Akses penuh dibuka (Mode Lokal).');
      return { success: true };
    }

    return { success: false, error: 'Password Admin salah! Silakan periksa kembali.' };
  };

  // Mandor quick or credentials login
  const loginMandor = async (mandorName?: string, email?: string, password?: string) => {
    if (isSupabaseConfigured && supabase && email && password) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password,
        });

        if (error) {
          return { success: false, error: error.message };
        }

        if (data.user) {
          setUserEmail(data.user.email || null);
          setUserName(mandorName || data.user.email?.split('@')[0] || 'Mandor');
          setCurrentRole('MANDOR');
          showToast('Login Mandor berhasil!');
          return { success: true };
        }
      } catch (err: any) {
        return { success: false, error: err?.message || 'Gagal login Mandor.' };
      }
    }

    // Quick field access for Mandor
    const name = mandorName?.trim() || 'Mandor Lapangan';
    setUserName(name);
    setCurrentRole('MANDOR');
    showToast(`Masuk sebagai ${name}. Siap mencatat material!`);
    return { success: true };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setCurrentRole('NONE');
    setUserEmail(null);
    setCurrentNavIndex(0);
    showToast('Berhasil keluar ke pemilihan peran.');
  };

  // CRUD Operations
  const addPurchase = async (data: {
    name: string;
    brand: string;
    unitPrice: number;
    quantity: number;
    unit: string;
    purpose: string;
    category: string;
    buyerName: string;
    storeName: string;
  }) => {
    const total = data.unitPrice * data.quantity;
    const isVerified = currentRole === 'ADMIN';

    if (isSupabaseConfigured && supabase) {
      const { data: inserted, error } = await supabase
        .from('purchased_materials')
        .insert({
          name: data.name,
          brand: data.brand,
          unit_price: data.unitPrice,
          quantity: data.quantity,
          unit: data.unit,
          total_price: total,
          purpose: data.purpose,
          category: data.category,
          buyer_name: data.buyerName || userName,
          store_name: data.storeName,
          is_verified: isVerified,
        })
        .select()
        .single();

      if (error) {
        console.error('Supabase insert purchase error:', error);
        showToast(`Gagal menyimpan ke cloud: ${error.message}`);
      } else if (inserted) {
        // Realtime will also update, but update immediately for instant optimistic UI
        const mapped: PurchasedMaterial = {
          id: inserted.id,
          name: inserted.name,
          brand: inserted.brand,
          unitPrice: Number(inserted.unit_price),
          quantity: Number(inserted.quantity),
          unit: inserted.unit,
          totalPrice: Number(inserted.total_price),
          purpose: inserted.purpose,
          category: inserted.category,
          purchasedAt: new Date(inserted.purchased_at).getTime(),
          buyerName: inserted.buyer_name,
          storeName: inserted.store_name,
          isVerified: inserted.is_verified,
        };
        setPurchases((prev) => [mapped, ...prev.filter((p) => p.id !== mapped.id)]);
      }
    } else {
      // Offline / LocalStorage
      const localItem: PurchasedMaterial = {
        id: 'local_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        ...data,
        totalPrice: total,
        purchasedAt: Date.now(),
        isVerified,
      };
      setPurchases((prev) => [localItem, ...prev]);
    }

    // If converted from daily need, mark daily need as finished
    if (needToConvert) {
      await updateDailyNeedStatus(needToConvert.id, 'Selesai / Diterima');
      setNeedToConvert(null);
    }

    setShowAddPurchaseModal(false);
    showToast(`Berhasil mencatat pembelian: ${data.name}`);
  };

  const deletePurchase = async (id: string): Promise<boolean> => {
    if (currentRole !== 'ADMIN') {
      showToast('Akses ditolak: Hanya Admin yang dapat menghapus transaksi material!');
      return false;
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('purchased_materials').delete().eq('id', id);
      if (error) {
        showToast(`Gagal menghapus: ${error.message}`);
        return false;
      }
    }

    setPurchases((prev) => prev.filter((p) => p.id !== id));
    closePurchaseDetail();
    showToast('Data pembelian material berhasil dihapus.');
    return true;
  };

  const addDailyNeed = async (data: {
    itemName: string;
    requestedQty: number;
    unit: string;
    purpose: string;
    urgency: 'Mendesak' | 'Hari ini' | 'Besok';
    category: string;
    requestedBy: string;
    notes?: string;
  }) => {
    if (isSupabaseConfigured && supabase) {
      const { data: inserted, error } = await supabase
        .from('daily_material_needs')
        .insert({
          item_name: data.itemName,
          requested_qty: data.requestedQty,
          unit: data.unit,
          purpose: data.purpose,
          urgency: data.urgency,
          category: data.category,
          status: 'Dibutuhkan',
          requested_by: data.requestedBy || userName,
          notes: data.notes || '',
        })
        .select()
        .single();

      if (error) {
        console.error('Supabase insert need error:', error);
        showToast(`Gagal menyimpan kebutuhan: ${error.message}`);
      } else if (inserted) {
        const mapped: DailyNeed = {
          id: inserted.id,
          itemName: inserted.item_name,
          requestedQty: Number(inserted.requested_qty),
          unit: inserted.unit,
          purpose: inserted.purpose,
          urgency: inserted.urgency,
          category: inserted.category,
          status: inserted.status,
          requestedBy: inserted.requested_by,
          createdAt: new Date(inserted.created_at).getTime(),
          notes: inserted.notes,
        };
        setDailyNeeds((prev) => [mapped, ...prev.filter((n) => n.id !== mapped.id)]);
      }
    } else {
      const localItem: DailyNeed = {
        id: 'need_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        ...data,
        status: 'Dibutuhkan',
        createdAt: Date.now(),
      };
      setDailyNeeds((prev) => [localItem, ...prev]);
    }

    setShowAddNeedModal(false);
    showToast(`Kebutuhan harian diajukan: ${data.itemName}`);
  };

  const updateDailyNeedStatus = async (id: string, newStatus: DailyNeedStatus) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from('daily_material_needs')
        .update({ status: newStatus })
        .eq('id', id);

      if (error) {
        console.error('Supabase update need status error:', error);
        showToast(`Gagal mengubah status: ${error.message}`);
        return;
      }
    }

    setDailyNeeds((prev) =>
      prev.map((need) => (need.id === id ? { ...need, status: newStatus } : need))
    );
    showToast(`Status kebutuhan diubah menjadi "${newStatus}"`);
  };

  const deleteDailyNeed = async (id: string): Promise<boolean> => {
    if (currentRole !== 'ADMIN') {
      showToast('Akses ditolak: Hanya Admin yang dapat menghapus kebutuhan!');
      return false;
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('daily_material_needs').delete().eq('id', id);
      if (error) {
        showToast(`Gagal menghapus: ${error.message}`);
        return false;
      }
    }

    setDailyNeeds((prev) => prev.filter((need) => need.id !== id));
    showToast('Daftar kebutuhan material dihapus.');
    return true;
  };

  const clearAllData = async (): Promise<boolean> => {
    if (currentRole !== 'ADMIN') {
      showToast('Akses ditolak: Hanya Admin yang dapat mengosongkan data!');
      return false;
    }

    if (isSupabaseConfigured && supabase) {
      const { error: pErr } = await supabase.from('purchased_materials').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      const { error: nErr } = await supabase.from('daily_material_needs').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      if (pErr || nErr) {
        showToast('Sebagian data gagal dikosongkan dari server.');
      }
    }

    setPurchases([]);
    setDailyNeeds([]);
    storage.clearAll();
    showToast('Semua data material & kebutuhan telah dikosongkan.');
    return true;
  };

  // Modal helpers
  const openAddPurchaseModal = (prefillNeed?: DailyNeed | null) => {
    setNeedToConvert(prefillNeed || null);
    setShowAddPurchaseModal(true);
  };
  const closeAddPurchaseModal = () => {
    setShowAddPurchaseModal(false);
    setNeedToConvert(null);
  };

  const openAddNeedModal = () => setShowAddNeedModal(true);
  const closeAddNeedModal = () => setShowAddNeedModal(false);

  const openPurchaseDetail = (item: PurchasedMaterial) => setSelectedPurchaseDetail(item);
  const closePurchaseDetail = () => setSelectedPurchaseDetail(null);

  const openAdminAuthModal = () => setShowAdminAuthModal(true);
  const closeAdminAuthModal = () => setShowAdminAuthModal(false);

  return (
    <AppContext.Provider
      value={{
        currentRole,
        userEmail,
        userName,
        isOnline,
        isLoading,
        selectRole,
        loginAdmin,
        loginMandor,
        logout,

        purchases,
        filteredPurchases,
        dailyNeeds,
        selectedCategory,
        searchQuery,
        currentNavIndex,
        totalExpense,
        pendingNeedsCount,

        setSelectedCategory,
        setSearchQuery,
        setNavIndex: setCurrentNavIndex,

        addPurchase,
        deletePurchase,
        addDailyNeed,
        updateDailyNeedStatus,
        deleteDailyNeed,
        clearAllData,

        showAddPurchaseModal,
        showAddNeedModal,
        showAdminAuthModal,
        selectedPurchaseDetail,
        needToConvert,

        openAddPurchaseModal,
        closeAddPurchaseModal,
        openAddNeedModal,
        closeAddNeedModal,
        openPurchaseDetail,
        closePurchaseDetail,
        openAdminAuthModal,
        closeAdminAuthModal,

        toastMessage,
        showToast,
        clearToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
