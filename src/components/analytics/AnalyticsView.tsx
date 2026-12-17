import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { UsageBarChart } from './UsageBarChart';
import { formatRupiah, formatDate, formatQuantity } from '../../lib/utils';
import { BarChart3, Share2, Trash2 } from 'lucide-react';

export const AnalyticsView: React.FC = () => {
  const { purchases, dailyNeeds, totalExpense, showToast, clearAllData } = useApp();
  const [selectedPeriod, setSelectedPeriod] = useState<string>('Bulan Ini');
  const [showClearConfirm, setShowClearConfirm] = useState<boolean>(false);

  const periods = ['Hari Ini', 'Minggu Ini', 'Bulan Ini'];

  // Filter purchases according to selected period
  const filteredPurchases = useMemo(() => {
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;

    if (selectedPeriod === 'Hari Ini') {
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      return purchases.filter((p) => p.purchasedAt >= todayStart.getTime());
    } else if (selectedPeriod === 'Minggu Ini') {
      const weekStart = now - 7 * oneDay;
      return purchases.filter((p) => p.purchasedAt >= weekStart);
    }
    // Bulan Ini (default 30 days)
    const monthStart = now - 30 * oneDay;
    return purchases.filter((p) => p.purchasedAt >= monthStart);
  }, [purchases, selectedPeriod]);

  const periodExpense = useMemo(() => {
    return filteredPurchases.reduce((acc, curr) => acc + (curr.totalPrice || 0), 0);
  }, [filteredPurchases]);

  const averageExpense = useMemo(() => {
    return purchases.length > 0 ? totalExpense / purchases.length : 0;
  }, [purchases, totalExpense]);

  const completedNeeds = useMemo(() => {
    return dailyNeeds.filter((n) => n.status.toLowerCase().includes('selesai')).length;
  }, [dailyNeeds]);

  const completionPercentage = useMemo(() => {
    return dailyNeeds.length > 0
      ? Math.round((completedNeeds * 100) / dailyNeeds.length)
      : 100;
  }, [dailyNeeds, completedNeeds]);

  // Copy formatted WhatsApp report to clipboard
  const handleCopyWhatsAppReport = () => {
    let report = '📋 *REKAP PENGELUARAN MATERIAL RUMAH*\n';
    report += `📅 Tanggal: ${formatDate(Date.now())}\n`;
    report += `💰 *Total Pengeluaran: ${formatRupiah(totalExpense)}* (${purchases.length} Transaksi)\n\n`;

    report += '📦 *Daftar Pembelian Terbaru:*\n';
    purchases.slice(0, 10).forEach((p, idx) => {
      report += `${idx + 1}. ${p.name} (${p.brand || '-'})\n`;
      report += `   • Jml: ${formatQuantity(p.quantity)} ${p.unit} | Biaya: ${formatRupiah(p.totalPrice)}\n`;
      report += `   • Untuk: ${p.purpose} (${p.buyerName})\n`;
    });

    const pending = dailyNeeds.filter((n) => !n.status.toLowerCase().includes('selesai'));
    if (pending.length > 0) {
      report += '\n⚠️ *Kebutuhan Hari Ini:*\n';
      pending.forEach((n) => {
        report += `   • [${n.urgency}] ${n.itemName} - ${formatQuantity(n.requestedQty)} ${n.unit} (${n.purpose})\n`;
      });
    }

    navigator.clipboard.writeText(report).then(() => {
      showToast('Laporan disalin ke clipboard! Siap dikirim ke WhatsApp mandor/pemilik.');
    }).catch(() => {
      showToast('Gagal menyalin laporan ke clipboard.');
    });
  };

  return (
    <div className="w-full px-4 md:px-8 max-w-5xl mx-auto py-4 pb-28 md:pb-12 space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl md:text-2xl font-extrabold text-text-primary tracking-tight">
            Statistik & Pengeluaran
          </h2>
          <p className="text-xs md:text-sm text-text-secondary mt-0.5">
            Analisis biaya material pembangunan rumah
          </p>
        </div>

        <div className="w-10 h-10 rounded-2xl bg-soft-blue text-royal-blue flex items-center justify-center">
          <BarChart3 className="w-5 h-5 stroke-[2.2px]" />
        </div>
      </div>

      {/* Period Switcher */}
      <div className="bg-white rounded-2xl p-1.5 border border-border-subtle shadow-sm flex items-center gap-1">
        {periods.map((period) => {
          const isSelected = selectedPeriod === period;
          return (
            <button
              key={period}
              onClick={() => setSelectedPeriod(period)}
              className={`flex-1 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all ${
                isSelected
                  ? 'bg-soft-blue text-royal-blue shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              {period}
            </button>
          );
        })}
      </div>

      {/* Usage Bar Chart */}
      <UsageBarChart purchases={filteredPurchases} />

      {/* 2 Bottom Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Card 1: Total Cost in Period & Average */}
        <div className="bg-white rounded-3xl p-5 border border-border-subtle shadow-card flex flex-col justify-between">
          <div>
            <span className="text-xs text-text-secondary font-medium block">
              Biaya Material ({selectedPeriod})
            </span>
            <div className="text-xl md:text-2xl font-black text-royal-blue mt-1">
              {formatRupiah(periodExpense)}
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-text-secondary">
            <span>Rata-rata / Material:</span>
            <span className="font-bold text-text-primary">
              {formatRupiah(averageExpense)}
            </span>
          </div>
        </div>

        {/* Card 2: Needs Fulfilled */}
        <div className="bg-white rounded-3xl p-5 border border-border-subtle shadow-card flex flex-col justify-between">
          <div>
            <span className="text-xs text-text-secondary font-medium block">
              Kebutuhan Terpenuhi
            </span>
            <div className="text-xl md:text-2xl font-black text-text-primary mt-1">
              {completedNeeds} / {dailyNeeds.length} Item
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-text-secondary">Kondisi Lapangan:</span>
            <span className="font-bold text-royal-blue">
              {completionPercentage}% Terpenuhi di Lapangan
            </span>
          </div>
        </div>
      </div>

      {/* WhatsApp Share Button */}
      <button
        onClick={handleCopyWhatsAppReport}
        className="w-full py-4 rounded-2xl bg-royal-blue hover:bg-royal-blue-dark text-white font-bold text-sm sm:text-base flex items-center justify-center gap-2 shadow-md shadow-royal-blue/25 transition-all active:scale-[0.99]"
      >
        <Share2 className="w-5 h-5" />
        <span>Salin Rekap Laporan (WhatsApp)</span>
      </button>

      {/* Clear All Data Button */}
      <div className="pt-4 border-t border-border-subtle/80 flex justify-center">
        <button
          onClick={() => setShowClearConfirm(true)}
          className="text-xs text-accent-red hover:text-red-700 font-semibold flex items-center gap-1.5 p-2 rounded-lg hover:bg-red-50 transition-colors"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Kosongkan Seluruh Data Material & Kebutuhan</span>
        </button>
      </div>

      {/* Confirmation Modal for Clearing Data */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 text-center border border-border-subtle shadow-2xl">
            <div className="w-12 h-12 rounded-full bg-accent-red-bg text-accent-red mx-auto flex items-center justify-center mb-3">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-text-primary">
              Kosongkan Semua Data?
            </h3>
            <p className="text-xs text-text-secondary mt-1 mb-5">
              Tindakan ini akan menghapus semua riwayat transaksi pembelian dan pengajuan kebutuhan harian.
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-text-primary hover:bg-slate-50 transition-colors"
              >
                Batal
              </button>
              <button
                onClick={() => {
                  clearAllData();
                  setShowClearConfirm(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-accent-red hover:bg-red-600 text-white text-xs font-bold transition-colors shadow-sm"
              >
                Ya, Kosongkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
