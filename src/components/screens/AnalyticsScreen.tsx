import React from 'react';
import { useApp } from '../../context/AppContext';
import { TopAppBarHeader } from '../common/TopAppBarHeader';
import { AnalyticsView } from '../analytics/AnalyticsView';
import { ShieldAlert } from 'lucide-react';

export const AnalyticsScreen: React.FC = () => {
  const { currentRole, setNavIndex } = useApp();

  if (currentRole === 'MANDOR') {
    return (
      <div className="min-h-screen bg-bg-slate pb-24 md:pb-12">
        <TopAppBarHeader />
        <div className="w-full px-4 md:px-8 max-w-md mx-auto my-12 text-center bg-white p-8 rounded-3xl border border-border-subtle shadow-card">
          <div className="w-16 h-16 rounded-2xl bg-accent-orange-bg text-accent-orange flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-text-primary">
            Akses Terbatas
          </h3>
          <p className="text-xs text-text-secondary mt-1 mb-6 leading-relaxed">
            Halaman statistik pengeluaran dan rekap WhatsApp hanya dapat diakses oleh Pemilik / Admin Proyek.
          </p>
          <button
            onClick={() => setNavIndex(0)}
            className="w-full py-3 rounded-2xl bg-royal-blue text-white text-xs font-bold hover:bg-royal-blue-dark transition-colors"
          >
            Kembali ke Daftar Material
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-slate pb-24 md:pb-12">
      <TopAppBarHeader />
      <AnalyticsView />
    </div>
  );
};
