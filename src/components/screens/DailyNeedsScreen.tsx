import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { TopAppBarHeader } from '../common/TopAppBarHeader';
import { DailyNeedItemCard } from '../needs/DailyNeedItemCard';
import { ClipboardCheck, Plus } from 'lucide-react';

export const DailyNeedsScreen: React.FC = () => {
  const {
    dailyNeeds,
    currentRole,
    openAddNeedModal,
    openAddPurchaseModal,
    updateDailyNeedStatus,
    deleteDailyNeed,
  } = useApp();

  const [filterTab, setFilterTab] = useState<string>('Semua');
  const filterOptions = ['Semua', 'Mendesak', 'Hari ini', 'Sedang Dibeli', 'Selesai'];

  const isMandor = currentRole === 'MANDOR';

  const filteredList = useMemo(() => {
    switch (filterTab) {
      case 'Mendesak':
        return dailyNeeds.filter(
          (item) => item.urgency === 'Mendesak' && !item.status.toLowerCase().includes('selesai')
        );
      case 'Hari ini':
        return dailyNeeds.filter(
          (item) => item.urgency === 'Hari ini' && !item.status.toLowerCase().includes('selesai')
        );
      case 'Sedang Dibeli':
        return dailyNeeds.filter((item) => item.status === 'Sedang Dibeli');
      case 'Selesai':
        return dailyNeeds.filter((item) => item.status.toLowerCase().includes('selesai'));
      default:
        return dailyNeeds;
    }
  }, [dailyNeeds, filterTab]);

  const pendingCount = dailyNeeds.filter((n) => !n.status.toLowerCase().includes('selesai')).length;

  return (
    <div className="min-h-screen bg-bg-slate pb-24 md:pb-12">
      <TopAppBarHeader />

      <main className="w-full px-4 md:px-8 max-w-5xl mx-auto py-4 space-y-4">
        {/* Header Row */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl md:text-2xl font-extrabold text-text-primary tracking-tight">
              Kebutuhan Material Hari Ini
            </h2>
            <p className="text-xs md:text-sm text-text-secondary mt-0.5">
              {isMandor
                ? 'Mode Mandor: Ajukan keperluan mendesak hari ini'
                : 'Daftar permintaan barang dari mandor & tukang'}
            </p>
          </div>

          <span className="px-3 py-1.5 rounded-xl bg-soft-blue text-royal-blue text-xs font-extrabold flex-shrink-0">
            {pendingCount} Perlu
          </span>
        </div>

        {/* Action Card */}
        <div className="bg-white rounded-3xl p-5 border border-border-subtle shadow-card flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-bold text-text-primary">
              Tukang kehabisan material?
            </h3>
            <p className="text-xs text-text-secondary mt-0.5">
              Ajukan kebutuhan sekarang agar segera dibelikan oleh mandor atau admin.
            </p>
          </div>

          <button
            onClick={openAddNeedModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-royal-blue hover:bg-royal-blue-dark text-white text-xs font-bold transition-all active:scale-95 shadow-sm shadow-royal-blue/20 flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Ajukan</span>
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
          {filterOptions.map((opt) => {
            const isSelected = filterTab === opt;
            return (
              <button
                key={opt}
                onClick={() => setFilterTab(opt)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold flex-shrink-0 transition-all ${
                  isSelected
                    ? 'bg-royal-blue text-white shadow-sm font-extrabold'
                    : 'bg-white text-text-secondary hover:text-text-primary border border-border-subtle'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {/* List of Needs or Clean Empty State */}
        {filteredList.length === 0 ? (
          <div className="bg-white rounded-3xl p-8 border border-border-subtle shadow-card text-center flex flex-col items-center justify-center my-4">
            <div className="w-16 h-16 rounded-2xl bg-soft-blue text-royal-blue flex items-center justify-center mb-4">
              <ClipboardCheck className="w-8 h-8 stroke-[2px]" />
            </div>

            <h3 className="text-base md:text-lg font-bold text-text-primary mb-1">
              Belum Ada Kebutuhan Diajukan
            </h3>

            <p className="text-xs md:text-sm text-text-secondary max-w-md leading-relaxed mb-5">
              Jika ada semen, paku, pasir, pipa, atau alat kerja yang habis, ajukan segera agar pekerjaan lapangan tidak tertunda.
            </p>

            <button
              onClick={openAddNeedModal}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-royal-blue hover:bg-royal-blue-dark text-white text-xs md:text-sm font-bold shadow-md shadow-royal-blue/20 transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Ajukan Kebutuhan Hari Ini</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredList.map((need) => (
              <DailyNeedItemCard
                key={need.id}
                need={need}
                onBuyNow={() => openAddPurchaseModal(need)}
                onStatusChange={(status) => updateDailyNeedStatus(need.id, status)}
                onDelete={() => deleteDailyNeed(need.id)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Action Button for Mobile */}
      <div className="md:hidden fixed bottom-20 right-5 z-20">
        <button
          onClick={openAddNeedModal}
          aria-label="Ajukan Kebutuhan"
          title="Ajukan Kebutuhan Baru"
          className="w-14 h-14 rounded-full bg-royal-blue text-white flex items-center justify-center shadow-lg shadow-royal-blue/40 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus className="w-7 h-7 stroke-[2.5px]" />
        </button>
      </div>
    </div>
  );
};
