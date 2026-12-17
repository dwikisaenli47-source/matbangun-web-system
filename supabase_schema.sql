-- ====================================================================
-- SKEMA DATABASE SUPABASE: MatBangun
-- Aplikasi Pendataan Material Konstruksi & Kebutuhan Harian Lapangan
-- ====================================================================

-- 1. AKTIFKAN EXTENSION UUID
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. TABEL PROFILES (Penyimpan Role Pengguna: 'admin' atau 'mandor')
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT,
    full_name TEXT,
    role TEXT NOT NULL CHECK (role IN ('admin', 'mandor')) DEFAULT 'mandor',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Index profil
CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);

-- 3. TABEL PURCHASED_MATERIALS (Pencatatan Material yang Telah Dibeli)
CREATE TABLE IF NOT EXISTS public.purchased_materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    brand TEXT DEFAULT '',
    unit_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
    quantity NUMERIC(12, 2) NOT NULL DEFAULT 1,
    unit TEXT NOT NULL DEFAULT 'Pcs',
    total_price NUMERIC(15, 2) NOT NULL DEFAULT 0,
    purpose TEXT NOT NULL DEFAULT '',
    category TEXT NOT NULL DEFAULT 'Struktur & Cor',
    purchased_at TIMESTAMPTZ DEFAULT now(),
    buyer_name TEXT DEFAULT 'Mandor',
    store_name TEXT DEFAULT '',
    is_verified BOOLEAN DEFAULT false,
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Index pencarian dan filter
CREATE INDEX IF NOT EXISTS idx_purchased_materials_category ON public.purchased_materials(category);
CREATE INDEX IF NOT EXISTS idx_purchased_materials_purchased_at ON public.purchased_materials(purchased_at DESC);

-- 4. TABEL DAILY_MATERIAL_NEEDS (Daftar Pengajuan Kebutuhan Harian Lapangan)
CREATE TABLE IF NOT EXISTS public.daily_material_needs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_name TEXT NOT NULL,
    requested_qty NUMERIC(12, 2) NOT NULL DEFAULT 1,
    unit TEXT NOT NULL DEFAULT 'Sak',
    purpose TEXT NOT NULL DEFAULT '',
    urgency TEXT NOT NULL DEFAULT 'Hari ini' CHECK (urgency IN ('Mendesak', 'Hari ini', 'Besok')),
    category TEXT NOT NULL DEFAULT 'Struktur & Cor',
    status TEXT NOT NULL DEFAULT 'Dibutuhkan' CHECK (status IN ('Dibutuhkan', 'Sedang Dibeli', 'Selesai / Diterima')),
    requested_by TEXT DEFAULT 'Tukang',
    notes TEXT DEFAULT '',
    created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Index kebutuhan harian
CREATE INDEX IF NOT EXISTS idx_daily_needs_urgency ON public.daily_material_needs(urgency);
CREATE INDEX IF NOT EXISTS idx_daily_needs_status ON public.daily_material_needs(status);
CREATE INDEX IF NOT EXISTS idx_daily_needs_created_at ON public.daily_material_needs(created_at DESC);

-- 5. FUNCTION HELPER: Cek Apakah User Saat Ini Adalah Admin
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
    RETURN EXISTS (
        SELECT 1 FROM public.profiles
        WHERE id = auth.uid() AND role = 'admin'
    );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. TRIGGER OTOMATIS: Buat Profil Saat User Baru Mendaftar di Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, role)
    VALUES (
        new.id,
        new.email,
        COALESCE(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
        COALESCE(new.raw_user_meta_data->>'role', 'mandor')
    )
    ON CONFLICT (id) DO UPDATE
    SET email = EXCLUDED.email,
        full_name = EXCLUDED.full_name;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ====================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ====================================================================

-- Aktifkan RLS di setiap tabel
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.purchased_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_material_needs ENABLE ROW LEVEL SECURITY;

-- --------------------------------------------------
-- RLS POLICIES UNTUK TABEL: profiles
-- --------------------------------------------------
DROP POLICY IF EXISTS "Pengguna dapat melihat profil sendiri atau admin melihat semua" ON public.profiles;
CREATE POLICY "Pengguna dapat melihat profil sendiri atau admin melihat semua"
ON public.profiles FOR SELECT
TO authenticated
USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "Pengguna dapat mengedit profil sendiri" ON public.profiles;
CREATE POLICY "Pengguna dapat mengedit profil sendiri"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id);

-- --------------------------------------------------
-- RLS POLICIES UNTUK TABEL: purchased_materials
-- --------------------------------------------------
-- 1. BACA: Admin dan Mandor yang login dapat melihat seluruh transaksi material
DROP POLICY IF EXISTS "Semua pengguna terotentikasi dapat melihat data pembelian" ON public.purchased_materials;
CREATE POLICY "Semua pengguna terotentikasi dapat melihat data pembelian"
ON public.purchased_materials FOR SELECT
TO authenticated
USING (true);

-- 2. TAMBAH: Admin dan Mandor dapat mencatat pembelian material
DROP POLICY IF EXISTS "Admin dan Mandor dapat mencatat pembelian material" ON public.purchased_materials;
CREATE POLICY "Admin dan Mandor dapat mencatat pembelian material"
ON public.purchased_materials FOR INSERT
TO authenticated
WITH CHECK (true);

-- 3. EDIT: Admin dapat mengedit data material, atau mandor mengedit data miliknya
DROP POLICY IF EXISTS "Admin atau pembuat dapat memperbarui data pembelian" ON public.purchased_materials;
CREATE POLICY "Admin atau pembuat dapat memperbarui data pembelian"
ON public.purchased_materials FOR UPDATE
TO authenticated
USING (public.is_admin() OR auth.uid() = created_by);

-- 4. HAPUS: HANYA ADMIN YANG BOLEH MENGHAPUS TRANSAKSI MATERIAL!
DROP POLICY IF EXISTS "Hanya Admin yang dapat menghapus transaksi material" ON public.purchased_materials;
CREATE POLICY "Hanya Admin yang dapat menghapus transaksi material"
ON public.purchased_materials FOR DELETE
TO authenticated
USING (public.is_admin());

-- --------------------------------------------------
-- RLS POLICIES UNTUK TABEL: daily_material_needs
-- --------------------------------------------------
-- 1. BACA: Semua pengguna terotentikasi dapat melihat kebutuhan lapangan
DROP POLICY IF EXISTS "Semua pengguna terotentikasi dapat melihat kebutuhan harian" ON public.daily_material_needs;
CREATE POLICY "Semua pengguna terotentikasi dapat melihat kebutuhan harian"
ON public.daily_material_needs FOR SELECT
TO authenticated
USING (true);

-- 2. TAMBAH: Admin dan Mandor dapat mengajukan kebutuhan baru
DROP POLICY IF EXISTS "Admin dan Mandor dapat mengajukan kebutuhan" ON public.daily_material_needs;
CREATE POLICY "Admin dan Mandor dapat mengajukan kebutuhan"
ON public.daily_material_needs FOR INSERT
TO authenticated
WITH CHECK (true);

-- 3. EDIT: Admin atau Mandor dapat mengubah status kebutuhan (misal: 'Sedang Dibeli' atau 'Selesai')
DROP POLICY IF EXISTS "Admin dan Mandor dapat memperbarui status kebutuhan" ON public.daily_material_needs;
CREATE POLICY "Admin dan Mandor dapat memperbarui status kebutuhan"
ON public.daily_material_needs FOR UPDATE
TO authenticated
USING (true);

-- 4. HAPUS: HANYA ADMIN YANG BOLEH MENGHAPUS PENGAJUAN KEBUTUHAN!
DROP POLICY IF EXISTS "Hanya Admin yang dapat menghapus pengajuan kebutuhan" ON public.daily_material_needs;
CREATE POLICY "Hanya Admin yang dapat menghapus pengajuan kebutuhan"
ON public.daily_material_needs FOR DELETE
TO authenticated
USING (public.is_admin());

-- ====================================================================
-- REALTIME SUBSCRIPTIONS
-- Memungkinkan sinkronisasi instan saat mandor input dari HP, admin langsung melihat di laptop
-- ====================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
      AND schemaname = 'public' 
      AND tablename = 'purchased_materials'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.purchased_materials;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
      AND schemaname = 'public' 
      AND tablename = 'daily_material_needs'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.daily_material_needs;
  END IF;
END $$;

-- ====================================================================
-- SEED DATA OPSIONAL (Untuk pengujian awal jika diperlukan)
-- ====================================================================
/*
INSERT INTO public.purchased_materials (name, brand, unit_price, quantity, unit, total_price, purpose, category, buyer_name, store_name, is_verified)
VALUES 
('Semen Gresik 40kg', 'Gresik', 65000, 20, 'Sak', 1300000, 'Cor dak lantai 2', 'Struktur & Cor', 'Mandor Lapangan', 'TB Jaya Makmur', true),
('Besi Ulir 10mm SNI', 'Krakatau Steel', 88000, 30, 'Batang', 2640000, 'Begel & kolom sloof', 'Struktur & Cor', 'Mandor Lapangan', 'TB Jaya Makmur', true),
('Bata Ringan Hebel 7.5cm', 'Citicon', 680000, 2, 'Kubik (m³)', 1360000, 'Pasang dinding kamar mandi', 'Dinding & Bata', 'Pak Tukang', 'TB Sumber Rejeki', true);

INSERT INTO public.daily_material_needs (item_name, requested_qty, unit, purpose, urgency, category, status, requested_by, notes)
VALUES
('Paku Kayu 7cm & 10cm', 5, 'Kg', 'Bekisting cor balok lantai 2', 'Mendesak', 'Alat Kerja', 'Dibutuhkan', 'Tukang Kayu', 'Habis saat pasang papan cor tadi pagi'),
('Pipa PVC 3/4 inch AW', 4, 'Batang', 'Saluran air bersih lantai atas', 'Hari ini', 'Instalasi & Pipa', 'Dibutuhkan', 'Tukang Pipa', 'Perlu lem pipa PVC juga 1 kaleng');
*/
