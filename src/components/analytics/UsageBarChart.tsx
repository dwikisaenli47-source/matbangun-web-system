import React, { useState, useMemo } from 'react';
import { PurchasedMaterial } from '../../types';
import { formatRupiah } from '../../lib/utils';

interface UsageBarChartProps {
  purchases: PurchasedMaterial[];
}

interface CategoryData {
  shortName: string;
  fullName: string;
  totalAmount: number;
  count: number;
}

export const UsageBarChart: React.FC<UsageBarChartProps> = ({ purchases }) => {
  const categoryDefinitions = useMemo<CategoryData[]>(() => {
    const list = [
      { shortName: 'Struktur', fullName: 'Struktur & Cor' },
      { shortName: 'Dinding', fullName: 'Dinding & Bata' },
      { shortName: 'Cat', fullName: 'Finishing & Cat' },
      { shortName: 'Pipa', fullName: 'Instalasi & Pipa' },
      { shortName: 'Atap', fullName: 'Atap & Plafon' },
      { shortName: 'Alat', fullName: 'Alat Kerja' },
    ];

    return list.map((def) => {
      const matched = purchases.filter((p) =>
        p.category.toLowerCase().includes(def.shortName.toLowerCase())
      );
      const totalAmount = matched.reduce((acc, curr) => acc + (curr.totalPrice || 0), 0);
      return {
        ...def,
        totalAmount,
        count: matched.length,
      };
    });
  }, [purchases]);

  // Find index of category with maximum expense or first
  const initialIndex = useMemo(() => {
    let maxIdx = 0;
    let maxVal = -1;
    categoryDefinitions.forEach((cat, idx) => {
      if (cat.totalAmount > maxVal) {
        maxVal = cat.totalAmount;
        maxIdx = idx;
      }
    });
    return maxIdx;
  }, [categoryDefinitions]);

  const [selectedIndex, setSelectedIndex] = useState<number>(initialIndex);

  const maxExpense = useMemo(() => {
    const max = Math.max(...categoryDefinitions.map((c) => c.totalAmount));
    return max > 0 ? max : 1;
  }, [categoryDefinitions]);

  const selectedItem = categoryDefinitions[selectedIndex] || categoryDefinitions[0];

  return (
    <div className="bg-white rounded-3xl p-5 md:p-6 border border-border-subtle shadow-card">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-bold text-text-primary tracking-tight">
          Pengeluaran Per Kategori
        </h3>
        <span className="px-2.5 py-1 rounded-xl bg-soft-blue text-royal-blue text-xs font-bold">
          Grafik Belanja
        </span>
      </div>

      {/* Active Bar Badge Preview */}
      <div className="flex justify-center my-3">
        <div className="bg-royal-blue text-white px-4 py-2 rounded-2xl shadow-sm text-xs font-bold text-center tracking-tight transition-all duration-300">
          {selectedItem.shortName}: {formatRupiah(selectedItem.totalAmount)} ({selectedItem.count} item)
        </div>
      </div>

      {/* Vertical Bars Container */}
      <div className="h-44 flex items-end justify-between gap-2 px-2 pt-6 pb-2">
        {categoryDefinitions.map((item, idx) => {
          const isSelected = idx === selectedIndex;
          // Calculate height fraction (minimum 12% for visibility)
          const fraction =
            maxExpense > 0
              ? Math.max(0.14, item.totalAmount / maxExpense)
              : 0.14;
          const heightPercent = Math.min(100, Math.round(fraction * 100));

          return (
            <button
              key={item.shortName}
              onClick={() => setSelectedIndex(idx)}
              className="flex-1 flex flex-col items-center justify-end h-full group focus:outline-none cursor-pointer"
            >
              {/* Bar */}
              <div
                style={{ height: `${heightPercent}%` }}
                className={`transition-all duration-500 rounded-t-xl rounded-b-md ${
                  isSelected
                    ? 'w-7 md:w-9 bg-royal-blue shadow-md shadow-royal-blue/30 scale-y-105'
                    : 'w-5 md:w-6 bg-[#E2E9F6] group-hover:bg-blue-200'
                }`}
              />

              {/* Label */}
              <span
                className={`text-[11px] mt-2 font-medium truncate transition-colors ${
                  isSelected ? 'text-royal-blue font-bold' : 'text-text-secondary'
                }`}
              >
                {item.shortName}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
