import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { formatRupiah, formatDate, formatQuantity } from '../../lib/utils';
import { getCategoryIcon } from '../dashboard/MaterialItemCard';
import { X, Trash2 } from 'lucide-react';

export const MaterialDetailModal: React.FC = () => {
  const {
    selectedPurchaseDetail,
    closePurchaseDetail,
    deletePurchase,
    currentRole,
  } = useApp();

  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  if (!selectedPurchaseDetail) return null;

  const item = selectedPurchaseDetail;
  const Icon = getCategoryIcon(item.category);
  const isAdmin = currentRole === 'ADMIN';

  const handleDelete = async () => {
    await deletePurchase(item.id);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden border border-border-subtle animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-border-subtle">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-soft-blue text-royal-blue flex items-center justify-center flex-shrink-0">
              <Icon className="w-6 h-6 stroke-[2px]" />
            </div>
            <div>
              <h3 className="text-base font-bold text-text-primary tracking-tight leading-snug">
                {item.name}
              </h3>
              <p className="text-xs text-text-secondary">Merk: {item.brand || '-'}</p>
            </div>
          </div>

          <button
            onClick={closePurchaseDetail}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-text-secondary flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-4">
          {/* Total Pengeluaran Banner */}
          <div className="p-4 rounded-2xl bg-soft-blue flex flex-col">
            <span className="text-[11px] font-medium text-text-secondary uppercase tracking-wider">
              Total Pengeluaran
            </span>
            <span className="text-2xl font-black text-royal-blue tracking-tight mt-0.5">
              {formatRupiah(item.totalPrice)}
            </span>
            <span className="text-xs text-text-secondary mt-1">
              {formatQuantity(item.quantity)} {item.unit} × {formatRupiah(item.unitPrice)}
            </span>
          </div>

          {/* Details list */}
          <div className="space-y-3 pt-1 text-xs">
            <div>
              <span className="text-text-secondary block mb-0.5">Untuk Apa Barangnya:</span>
              <p className="font-bold text-royal-blue text-sm">
                {item.purpose}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <span className="text-text-secondary block mb-0.5">Kategori:</span>
                <p className="font-semibold text-text-primary">{item.category}</p>
              </div>
              <div>
                <span className="text-text-secondary block mb-0.5">Toko Pembelian:</span>
                <p className="font-semibold text-text-primary">
                  {item.storeName || 'Toko Langganan'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-100">
              <div>
                <span className="text-text-secondary block mb-0.5">Dibeli Oleh:</span>
                <p className="font-semibold text-text-primary">{item.buyerName}</p>
              </div>
              <div>
                <span className="text-text-secondary block mb-0.5">Waktu Pembelian:</span>
                <p className="font-semibold text-text-primary">
                  {formatDate(item.purchasedAt)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Buttons */}
        <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          {isAdmin && (
            <>
              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="px-3 py-2 rounded-xl border border-red-200 text-accent-red hover:bg-red-50 text-xs font-bold transition-colors inline-flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-3 py-2 rounded-xl bg-accent-red hover:bg-red-600 text-white text-xs font-bold transition-colors inline-flex items-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Yakin Hapus?</span>
                </button>
              )}
            </>
          )}

          <button
            type="button"
            onClick={closePurchaseDetail}
            className="px-5 py-2 rounded-xl bg-royal-blue hover:bg-royal-blue-dark text-white text-xs font-bold transition-all shadow-sm"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
