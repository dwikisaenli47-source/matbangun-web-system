import React from 'react';
import { PurchasedMaterial } from '../../types';
import { formatRupiah, formatQuantity } from '../../lib/utils';
import {
  CheckCircle2,
  HardHat,
  Home,
  Paintbrush,
  Wrench,
  Building,
  Hammer,
} from 'lucide-react';

interface MaterialItemCardProps {
  item: PurchasedMaterial;
  onClick: () => void;
}

export function getCategoryIcon(category: string) {
  const cat = category.toLowerCase();
  if (cat.includes('struktur')) return HardHat;
  if (cat.includes('dinding')) return Building;
  if (cat.includes('cat') || cat.includes('finishing')) return Paintbrush;
  if (cat.includes('pipa') || cat.includes('instalasi')) return Wrench;
  if (cat.includes('atap')) return Home;
  if (cat.includes('alat')) return Hammer;
  return HardHat;
}

export const MaterialItemCard: React.FC<MaterialItemCardProps> = ({ item, onClick }) => {
  const Icon = getCategoryIcon(item.category);

  return (
    <div
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          onClick();
        }
      }}
      className="bg-white rounded-2xl md:rounded-3xl p-4 md:p-5 border border-border-subtle shadow-card hover:shadow-md transition-all active:scale-[0.99] cursor-pointer flex flex-col justify-between"
    >
      {/* Top row: Category Icon + Status Badge */}
      <div className="flex items-center justify-between mb-3">
        <div className="w-11 h-11 rounded-2xl bg-soft-blue text-royal-blue flex items-center justify-center flex-shrink-0">
          <Icon className="w-6 h-6 stroke-[2px]" />
        </div>

        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-soft-blue text-royal-blue text-[11px] font-bold">
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>Lunas</span>
        </span>
      </div>

      {/* Material Info */}
      <div className="mb-3">
        <h3 className="text-base font-bold text-text-primary tracking-tight truncate leading-snug">
          {item.name}
        </h3>
        <p className="text-xs text-text-secondary mt-0.5 truncate">
          Merk: {item.brand || '-'}
        </p>
      </div>

      {/* Quantity & Price */}
      <div className="flex items-center justify-between pt-1 mb-2.5">
        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-text-primary text-xs font-semibold">
          {formatQuantity(item.quantity)} {item.unit}
        </span>

        <span className="text-sm md:text-base font-extrabold text-royal-blue">
          {formatRupiah(item.totalPrice)}
        </span>
      </div>

      {/* Purpose Banner */}
      <div className="w-full px-2.5 py-1.5 rounded-lg bg-soft-blue/60 text-royal-blue text-[11px] font-medium truncate">
        <span className="font-semibold">Peruntukan:</span> {item.purpose}
      </div>
    </div>
  );
};
