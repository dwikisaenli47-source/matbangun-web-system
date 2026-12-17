import React from 'react';
import { useApp } from '../../context/AppContext';
import { TopAppBarHeader } from '../common/TopAppBarHeader';
import { SummaryMetricCards } from '../dashboard/SummaryMetricCards';
import { CategoryChipsRow } from '../common/CategoryChipsRow';
import { SearchBar } from '../dashboard/SearchBar';
import { MaterialItemCard } from '../dashboard/MaterialItemCard';
import { QuickActionBanner } from '../dashboard/QuickActionBanner';
import { HardHat, Plus } from 'lucide-react';

export const HomeScreen: React.FC = () => {
  const {
    filteredPurchases,
    selectedCategory,
    setSelectedCategory,
    searchQuery,
    openAddPurchaseModal,
    openPurchaseDetail,
  } = useApp();

  return (
    <div className="min-h-screen bg-bg-slate pb-24 md:pb-12">
      {/* 1. Header */}
      <TopAppBarHeader />

      <main className="space-y-4 pt-3">
        {/* 2. General Information (Metric Cards) */}
        <SummaryMetricCards />

        {/* 3. Category Filter Chips */}
        <CategoryChipsRow />

        {/* 4. Search Filter */}
        <SearchBar />

        {/* 5. Section Header */}
        <div className="w-full px-4 md:px-8 max-w-5xl mx-auto flex items-center justify-between pt-1">
          <h2 className="text-sm md:text-base font-extrabold text-text-primary tracking-tight">
            Daftar Material Dibeli ({filteredPurchases.length})
          </h2>

          {selectedCategory !== 'Semua' && (
            <button
              onClick={() => setSelectedCategory('Semua')}
              className="text-[11px] font-bold text-royal-blue bg-soft-blue px-2.5 py-1 rounded-lg hover:bg-blue-100 transition-colors"
            >
              Reset Filter
            </button>
          )}
        </div>

        {/* 6. Purchased Items List or Clean Empty State */}
        <div className="w-full px-4 md:px-8 max-w-5xl mx-auto">
          {filteredPurchases.length === 0 ? (
            <div className="bg-white rounded-3xl p-8 border border-border-subtle shadow-card text-center flex flex-col items-center justify-center my-4">
              <div className="w-16 h-16 rounded-2xl bg-soft-blue text-royal-blue flex items-center justify-center mb-4">
                <HardHat className="w-8 h-8 stroke-[2px]" />
              </div>

              <h3 className="text-base md:text-lg font-bold text-text-primary mb-1">
                {searchQuery.trim() ? 'Material tidak ditemukan' : 'Data Material Masih Kosong'}
              </h3>

              <p className="text-xs md:text-sm text-text-secondary max-w-md leading-relaxed mb-5">
                {searchQuery.trim()
                  ? 'Coba cari dengan kata kunci material, merk, atau kegunaan yang lain.'
                  : 'Aplikasi siap dipakai! Catat barang yang baru dibeli oleh mandor atau tukang hari ini.'}
              </p>

              {!searchQuery.trim() && (
                <button
                  onClick={() => openAddPurchaseModal()}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-royal-blue hover:bg-royal-blue-dark text-white text-xs md:text-sm font-bold shadow-md shadow-royal-blue/20 transition-all active:scale-95"
                >
                  <Plus className="w-4 h-4" />
                  <span>Catat Pembelian Pertama</span>
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {filteredPurchases.map((item) => (
                <MaterialItemCard
                  key={item.id}
                  item={item}
                  onClick={() => openPurchaseDetail(item)}
                />
              ))}
            </div>
          )}
        </div>

        {/* 7. Quick Action Banner */}
        <QuickActionBanner />
      </main>

      {/* Floating Action Button for Mobile */}
      <div className="md:hidden fixed bottom-20 right-5 z-20">
        <button
          onClick={() => openAddPurchaseModal()}
          aria-label="Catat Pembelian Baru"
          title="Catat Pembelian Baru"
          className="w-14 h-14 rounded-full bg-royal-blue text-white flex items-center justify-center shadow-lg shadow-royal-blue/40 hover:scale-105 active:scale-95 transition-all"
        >
          <Plus className="w-7 h-7 stroke-[2.5px]" />
        </button>
      </div>
    </div>
  );
};
