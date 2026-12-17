import React from 'react';
import { Wallet, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { formatRupiah } from '../../lib/utils';
import { useApp } from '../../context/AppContext';

export const SummaryMetricCards: React.FC = () => {
  const { totalExpense, purchases, pendingNeedsCount, setNavIndex } = useApp();

  return (
    <div className="w-full px-4 md:px-8 max-w-5xl mx-auto">
      <div className="mb-2">
        <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider">
          Informasi Umum Proyek
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        {/* Card 1: Total Belanja Material */}
        <div className="bg-white rounded-2xl md:rounded-3xl p-4 md:p-5 border border-border-subtle shadow-card flex flex-col justify-between transition-all hover:shadow-md">
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-full bg-soft-blue flex items-center justify-center text-royal-blue flex-shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <span className="text-xs sm:text-sm font-medium text-text-secondary truncate">
              Total Belanja
            </span>
          </div>

          <div>
            <div className="text-base sm:text-xl md:text-2xl font-black text-royal-blue tracking-tight truncate">
              {formatRupiah(totalExpense)}
            </div>
            <p className="text-[11px] sm:text-xs text-text-secondary mt-1">
              {purchases.length} Material tercatat
            </p>
          </div>
        </div>

        {/* Card 2: Kebutuhan Hari Ini */}
        <button
          onClick={() => setNavIndex(1)}
          className="bg-white text-left rounded-2xl md:rounded-3xl p-4 md:p-5 border border-border-subtle shadow-card flex flex-col justify-between transition-all hover:shadow-md active:scale-[0.99] group cursor-pointer"
        >
          <div className="flex items-center gap-2.5 mb-3">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors ${
                pendingNeedsCount > 0
                  ? 'bg-accent-orange-bg text-accent-orange group-hover:bg-orange-100'
                  : 'bg-soft-blue text-royal-blue group-hover:bg-blue-100'
              }`}
            >
              {pendingNeedsCount > 0 ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <CheckCircle2 className="w-5 h-5" />
              )}
            </div>
            <span className="text-xs sm:text-sm font-medium text-text-secondary truncate">
              Kebutuhan
            </span>
          </div>

          <div>
            <div
              className={`text-base sm:text-xl md:text-2xl font-black tracking-tight truncate ${
                pendingNeedsCount > 0 ? 'text-text-primary' : 'text-royal-blue'
              }`}
            >
              {pendingNeedsCount > 0 ? `${pendingNeedsCount} Item` : 'Semua Terpenuhi'}
            </div>
            <p
              className={`text-[11px] sm:text-xs mt-1 font-medium ${
                pendingNeedsCount > 0 ? 'text-accent-orange font-semibold' : 'text-text-secondary'
              }`}
            >
              {pendingNeedsCount > 0 ? 'Perlu dibeli tukang' : 'Siap bekerja'}
            </p>
          </div>
        </button>
      </div>
    </div>
  );
};
