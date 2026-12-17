import React from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const QuickActionBanner: React.FC = () => {
  const { openAddPurchaseModal, openAddNeedModal } = useApp();

  return (
    <div className="w-full px-4 md:px-8 max-w-5xl mx-auto my-4">
      <div className="bg-gradient-to-r from-royal-blue to-royal-blue-dark rounded-3xl p-5 md:p-6 text-white shadow-lg shadow-royal-blue/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex-1">
          <h3 className="text-lg md:text-xl font-bold tracking-tight">
            Catat Pembelian Baru
          </h3>
          <p className="text-xs md:text-sm text-white/80 mt-1 max-w-lg">
            Input barang, merk, harga, jumlah & fungsi pemakaian langsung dari struk toko.
          </p>

          <div className="mt-4 flex items-center gap-2 flex-wrap">
            <button
              onClick={openAddNeedModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-semibold backdrop-blur-sm transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Ajukan Kebutuhan Hari Ini</span>
            </button>
          </div>
        </div>

        <button
          onClick={() => openAddPurchaseModal()}
          aria-label="Catat Pembelian Baru"
          title="Catat Pembelian Baru"
          className="w-12 h-12 md:w-14 md:h-14 rounded-full bg-white text-royal-blue flex items-center justify-center flex-shrink-0 shadow-md hover:scale-105 active:scale-95 transition-transform"
        >
          <ArrowRight className="w-6 h-6 stroke-[2.5px]" />
        </button>
      </div>
    </div>
  );
};
