import React from 'react';
import { DailyNeed } from '../../types';
import { formatQuantity } from '../../lib/utils';
import {
  CheckCircle2,
  Hourglass,
  ShoppingCart,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface DailyNeedItemCardProps {
  need: DailyNeed;
  onBuyNow: () => void;
  onStatusChange: (status: 'Dibutuhkan' | 'Sedang Dibeli' | 'Selesai / Diterima') => void;
  onDelete: () => void;
}

export const DailyNeedItemCard: React.FC<DailyNeedItemCardProps> = ({
  need,
  onBuyNow,
  onStatusChange,
  onDelete,
}) => {
  const { currentRole } = useApp();
  const isAdmin = currentRole === 'ADMIN';
  const isCompleted = need.status.toLowerCase().includes('selesai');

  // Urgency styling
  const urgencyStyles = {
    Mendesak: 'bg-accent-red-bg text-accent-red border-red-200',
    'Hari ini': 'bg-accent-orange-bg text-accent-orange border-orange-200',
    Besok: 'bg-soft-blue text-royal-blue border-blue-200',
  }[need.urgency] || 'bg-soft-blue text-royal-blue border-blue-200';

  return (
    <div
      className={`rounded-2xl md:rounded-3xl p-4 md:p-5 border transition-all ${
        isCompleted
          ? 'bg-slate-50/70 border-slate-200 opacity-90'
          : 'bg-white border-border-subtle shadow-card hover:shadow-md'
      }`}
    >
      {/* Header Row: Urgency badge & Status chip & Delete */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Urgency Badge */}
          <span className={`px-2.5 py-0.5 rounded-lg text-xs font-bold border ${urgencyStyles}`}>
            {need.urgency}
          </span>

          {/* Status Badge */}
          <span
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold ${
              isCompleted
                ? 'bg-accent-green-bg text-accent-green'
                : 'bg-soft-blue text-royal-blue'
            }`}
          >
            {isCompleted ? (
              <CheckCircle2 className="w-3.5 h-3.5 text-accent-green" />
            ) : (
              <Hourglass className="w-3.5 h-3.5 text-royal-blue" />
            )}
            <span>{need.status}</span>
          </span>
        </div>

        {isAdmin && (
          <button
            onClick={onDelete}
            title="Hapus kebutuhan ini"
            className="w-8 h-8 rounded-full flex items-center justify-center text-text-tertiary hover:text-accent-red hover:bg-accent-red-bg transition-colors"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Item Name & Quantity */}
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex-1">
          <h3
            className={`text-base font-bold tracking-tight leading-snug ${
              isCompleted ? 'text-text-secondary line-through' : 'text-text-primary'
            }`}
          >
            {need.itemName}
          </h3>
          <p className="text-xs text-royal-blue font-medium mt-0.5">
            Untuk: {need.purpose}
          </p>
        </div>

        <span className="px-3 py-1 rounded-xl bg-soft-blue text-royal-blue text-xs md:text-sm font-bold flex-shrink-0">
          {formatQuantity(need.requestedQty)} {need.unit}
        </span>
      </div>

      {/* Notes if any */}
      {need.notes && (
        <p className="text-xs text-text-secondary bg-slate-50 rounded-lg p-2 mb-3 border border-slate-100">
          <span className="font-semibold text-text-primary">Catatan:</span> {need.notes}
        </p>
      )}

      {/* Footer: Requester & Action buttons */}
      <div className="flex items-center justify-between pt-2 border-t border-slate-100 gap-2 flex-wrap">
        <span className="text-[11px] text-text-secondary">
          Diminta oleh: <span className="font-semibold text-text-primary">{need.requestedBy}</span>
        </span>

        <div className="flex items-center gap-2">
          {!isCompleted ? (
            <>
              {need.status === 'Dibutuhkan' && (
                <button
                  onClick={() => onStatusChange('Sedang Dibeli')}
                  className="px-3 py-1.5 rounded-xl border border-border-subtle bg-white hover:bg-slate-50 text-text-primary text-xs font-semibold transition-all active:scale-95 shadow-sm"
                >
                  Sedang Dibeli
                </button>
              )}

              <button
                onClick={onBuyNow}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-royal-blue hover:bg-royal-blue-dark text-white text-xs font-bold transition-all active:scale-95 shadow-sm shadow-royal-blue/20"
              >
                <ShoppingCart className="w-3.5 h-3.5" />
                <span>Beli & Catat</span>
              </button>
            </>
          ) : (
            <span className="px-3 py-1 rounded-lg bg-accent-green-bg text-accent-green text-xs font-bold">
              Telah Dibelikan
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
