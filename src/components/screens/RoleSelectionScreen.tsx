import React from 'react';
import { Home, HardHat, Shield, ArrowRight } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const RoleSelectionScreen: React.FC = () => {
  const { selectRole, openAdminAuthModal } = useApp();

  return (
    <div className="min-h-screen bg-bg-slate flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-300">
      <div className="w-full max-w-md mx-auto flex flex-col items-center py-8">
        {/* App Logo & Hero Header */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-royal-blue to-royal-blue-dark flex items-center justify-center text-white shadow-xl shadow-royal-blue/30 mb-4 transition-transform hover:scale-105 duration-300">
            <Home className="w-10 h-10 stroke-[2.2px]" />
          </div>

          <h1 className="text-3xl font-extrabold text-text-primary tracking-tight">
            MatBangun
          </h1>

          <p className="text-sm text-text-secondary mt-1 max-w-xs">
            Sistem Pendataan Material Konstruksi Rumah
          </p>

          <span className="mt-3 px-3.5 py-1 rounded-full bg-soft-blue text-royal-blue text-xs font-bold tracking-tight">
            Silakan Pilih Peran Akses Anda
          </span>
        </div>

        {/* Option 1: Mandor */}
        <button
          onClick={() => selectRole('MANDOR')}
          className="w-full bg-white rounded-3xl p-5 border border-border-subtle shadow-card hover:shadow-lg transition-all duration-200 flex items-center gap-4 text-left group active:scale-[0.98] mb-4"
        >
          <div className="w-14 h-14 rounded-2xl bg-accent-orange-bg text-accent-orange flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
            <HardHat className="w-7 h-7 stroke-[2px]" />
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-text-primary group-hover:text-royal-blue transition-colors">
              Mandor / Lapangan
            </h2>
            <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
              Catat pembelian baru tukang & ajukan daftar kebutuhan harian proyek.
            </p>
          </div>

          <div className="w-9 h-9 rounded-full bg-soft-blue text-royal-blue flex items-center justify-center flex-shrink-0 group-hover:bg-royal-blue group-hover:text-white transition-all">
            <ArrowRight className="w-4 h-4 stroke-[2.5px]" />
          </div>
        </button>

        {/* Option 2: Admin */}
        <button
          onClick={openAdminAuthModal}
          className="w-full bg-white rounded-3xl p-5 border border-border-subtle shadow-card hover:shadow-lg transition-all duration-200 flex items-center gap-4 text-left group active:scale-[0.98]"
        >
          <div className="w-14 h-14 rounded-2xl bg-soft-blue text-royal-blue flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
            <Shield className="w-7 h-7 stroke-[2px]" />
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="text-base font-bold text-text-primary group-hover:text-royal-blue transition-colors">
              Admin (Pemilik)
            </h2>
            <p className="text-xs text-text-secondary mt-0.5 leading-relaxed">
              Akses penuh total biaya, statistik grafik, hapus transaksi & rekap WhatsApp.
            </p>
          </div>

          <div className="w-9 h-9 rounded-full bg-royal-blue text-white flex items-center justify-center flex-shrink-0 group-hover:bg-royal-blue-dark transition-all">
            <ArrowRight className="w-4 h-4 stroke-[2.5px]" />
          </div>
        </button>

        {/* Footer info text */}
        <p className="text-[11px] text-text-secondary text-center mt-8">
          Data aplikasi masih kosong & bersih, siap digunakan langsung.
        </p>
      </div>
    </div>
  );
};
