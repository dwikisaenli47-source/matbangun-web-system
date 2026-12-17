import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES, UrgencyLevel } from '../../types';
import { X } from 'lucide-react';

export const AddDailyNeedModal: React.FC = () => {
  const { showAddNeedModal, closeAddNeedModal, addDailyNeed, userName } = useApp();

  const commonUnits = ['Sak', 'Kg', 'Batang', 'Lembar', 'Pcs', 'Roll', 'Truk', 'Dus', 'Liter'];
  const urgencies: UrgencyLevel[] = ['Mendesak', 'Hari ini', 'Besok'];

  const [itemName, setItemName] = useState<string>('');
  const [quantityStr, setQuantityStr] = useState<string>('1');
  const [unit, setUnit] = useState<string>('Sak');
  const [purpose, setPurpose] = useState<string>('');
  const [urgency, setUrgency] = useState<UrgencyLevel>('Hari ini');
  const [category, setCategory] = useState<string>('Struktur & Cor');
  const [requestedBy, setRequestedBy] = useState<string>(userName || 'Mandor');
  const [notes, setNotes] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  if (!showAddNeedModal) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const qty = parseFloat(quantityStr) || 0;
    if (!itemName.trim()) {
      setError('Nama barang yang dibutuhkan wajib diisi!');
      return;
    }
    if (qty <= 0) {
      setError('Jumlah barang harus lebih dari 0!');
      return;
    }
    if (!purpose.trim()) {
      setError('Peruntukan pekerjaan wajib diisi!');
      return;
    }

    addDailyNeed({
      itemName: itemName.trim(),
      requestedQty: qty,
      unit: unit.trim() || 'Pcs',
      purpose: purpose.trim(),
      urgency,
      category,
      requestedBy: requestedBy.trim() || 'Mandor',
      notes: notes.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full sm:max-w-xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-5 md:p-6 border-b border-border-subtle">
          <div>
            <h2 className="text-lg md:text-xl font-extrabold text-text-primary tracking-tight">
              Kebutuhan Material Hari Ini
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Ajukan barang yang mendesak untuk dibeli hari ini
            </p>
          </div>
          <button
            onClick={closeAddNeedModal}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-text-secondary flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-5 md:p-6 overflow-y-auto space-y-4">
          {/* Tingkat Urgensi Selector */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5">
              Tingkat Urgensi:
            </label>
            <div className="grid grid-cols-3 gap-2">
              {urgencies.map((urg) => {
                const isSelected = urgency === urg;
                const activeColor =
                  urg === 'Mendesak'
                    ? 'bg-accent-red text-white'
                    : urg === 'Hari ini'
                    ? 'bg-accent-orange text-white'
                    : 'bg-royal-blue text-white';

                const inactiveColor =
                  urg === 'Mendesak'
                    ? 'bg-accent-red-bg text-accent-red'
                    : urg === 'Hari ini'
                    ? 'bg-accent-orange-bg text-accent-orange'
                    : 'bg-soft-blue text-royal-blue';

                return (
                  <button
                    type="button"
                    key={urg}
                    onClick={() => setUrgency(urg)}
                    className={`py-2 px-3 rounded-xl text-xs font-bold transition-all text-center ${
                      isSelected ? `${activeColor} shadow-sm font-black` : inactiveColor
                    }`}
                  >
                    {urg}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nama Barang Yang Dibutuhkan */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">
              Nama Barang Yang Dibutuhkan *
            </label>
            <input
              type="text"
              value={itemName}
              onChange={(e) => {
                setItemName(e.target.value);
                setError(null);
              }}
              placeholder="Contoh: Paku 7cm / Semen Instan / Benang Tukang"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-sm focus:border-royal-blue focus:bg-white focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all"
            />
          </div>

          {/* Jumlah & Satuan */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">
              Jumlah & Satuan *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                step="any"
                min="0.01"
                value={quantityStr}
                onChange={(e) => setQuantityStr(e.target.value)}
                placeholder="Jumlah (misal: 5)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-sm focus:border-royal-blue focus:bg-white focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all"
              />
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="Satuan (Kg/Sak)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-sm focus:border-royal-blue focus:bg-white focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all"
              />
            </div>

            {/* Quick unit chips */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-2 mt-1">
              {commonUnits.map((u) => (
                <button
                  type="button"
                  key={u}
                  onClick={() => setUnit(u)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium flex-shrink-0 transition-colors ${
                    unit.toLowerCase() === u.toLowerCase()
                      ? 'bg-royal-blue text-white font-bold'
                      : 'bg-soft-blue text-royal-blue hover:bg-blue-100'
                  }`}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>

          {/* Untuk Pekerjaan Apa */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">
              Untuk Pekerjaan Apa? (Peruntukan) *
            </label>
            <textarea
              rows={2}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Contoh: Pemasangan hebel lantai 1 / Pasang begel cor"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-sm focus:border-royal-blue focus:bg-white focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all resize-none"
            />
          </div>

          {/* Kategori Material */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5">
              Kategori:
            </label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.filter((c) => c !== 'Semua').map((cat) => (
                <button
                  type="button"
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    category === cat
                      ? 'bg-royal-blue text-white shadow-sm font-bold'
                      : 'bg-slate-100 text-text-secondary hover:text-text-primary'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Diajukan Oleh */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">
              Diajukan Oleh (Tukang/Mandor):
            </label>
            <input
              type="text"
              value={requestedBy}
              onChange={(e) => setRequestedBy(e.target.value)}
              placeholder="Contoh: Mandor / Tukang Kayu / Tukang Pipa"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-sm focus:border-royal-blue focus:bg-white outline-none"
            />
          </div>

          {/* Catatan Tambahan */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">
              Catatan Tambahan (Opsional):
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Contoh: Tolong dibeli sebelum jam 12 siang"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-sm focus:border-royal-blue focus:bg-white outline-none resize-none"
            />
          </div>

          {error && (
            <div className="p-3 bg-accent-red-bg border border-red-200 text-accent-red text-xs font-bold rounded-xl">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-royal-blue hover:bg-royal-blue-dark text-white font-extrabold text-sm shadow-md shadow-royal-blue/25 transition-all active:scale-[0.99] mt-2"
          >
            Ajukan Kebutuhan Hari Ini
          </button>
        </form>
      </div>
    </div>
  );
};
