import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CATEGORIES } from '../../types';
import { formatRupiah } from '../../lib/utils';
import { X, DollarSign } from 'lucide-react';

export const AddPurchaseModal: React.FC = () => {
  const {
    showAddPurchaseModal,
    closeAddPurchaseModal,
    addPurchase,
    needToConvert,
    currentRole,
  } = useApp();

  const commonUnits = [
    'Sak',
    'Batang',
    'Truk',
    'Kubik (m³)',
    'Dus',
    'Pail (20L)',
    'Kg',
    'Lembar',
    'Meter',
    'Pcs',
    'Roll',
  ];

  const [name, setName] = useState<string>(needToConvert?.itemName || '');
  const [brand, setBrand] = useState<string>('');
  const [quantityStr, setQuantityStr] = useState<string>(
    needToConvert?.requestedQty ? String(needToConvert.requestedQty) : '1'
  );
  const [unit, setUnit] = useState<string>(needToConvert?.unit || 'Sak');
  const [unitPriceStr, setUnitPriceStr] = useState<string>('');
  const [purpose, setPurpose] = useState<string>(needToConvert?.purpose || '');
  const [category, setCategory] = useState<string>(
    needToConvert?.category || 'Struktur & Cor'
  );
  const [buyerName, setBuyerName] = useState<string>(
    currentRole === 'MANDOR' ? 'Mandor Lapangan' : 'Admin / Pemilik'
  );
  const [storeName, setStoreName] = useState<string>('TB Langganan');
  const [error, setError] = useState<string | null>(null);

  if (!showAddPurchaseModal) return null;

  const unitPrice = parseFloat(unitPriceStr) || 0;
  const quantity = parseFloat(quantityStr) || 0;
  const totalCalculated = unitPrice * quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      setError('Nama barang wajib diisi!');
      return;
    }
    if (quantity <= 0) {
      setError('Jumlah barang harus lebih dari 0!');
      return;
    }
    if (unitPrice <= 0) {
      setError('Harga satuan harus diisi dan lebih dari 0!');
      return;
    }
    if (!purpose.trim()) {
      setError('Peruntukan pekerjaan wajib diisi!');
      return;
    }

    addPurchase({
      name: name.trim(),
      brand: brand.trim() || '-',
      unitPrice,
      quantity,
      unit: unit.trim() || 'Pcs',
      purpose: purpose.trim(),
      category,
      buyerName: buyerName.trim() || 'Mandor',
      storeName: storeName.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full sm:max-w-xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom duration-300">
        {/* Header */}
        <div className="flex items-center justify-between p-5 md:p-6 border-b border-border-subtle">
          <div>
            <h2 className="text-lg md:text-xl font-extrabold text-text-primary tracking-tight">
              {needToConvert ? 'Beli Kebutuhan Lapangan' : 'Catat Pembelian Material'}
            </h2>
            <p className="text-xs text-text-secondary mt-0.5">
              Data struk & pembelanjaan tukang/mandor
            </p>
          </div>
          <button
            onClick={closeAddPurchaseModal}
            className="w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-text-secondary flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="p-5 md:p-6 overflow-y-auto space-y-4">
          {/* 1. Nama Barang */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">
              1. Apa Barangnya? (Nama Material) *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="Contoh: Semen Gresik 40kg / Besi Ulir 10mm"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-sm focus:border-royal-blue focus:bg-white focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all"
            />
          </div>

          {/* 2. Merk */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">
              2. Apa Merk / Brand-nya?
            </label>
            <input
              type="text"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Contoh: Tiga Roda / Holcim / Krakatau Steel / Dulux"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-sm focus:border-royal-blue focus:bg-white focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all"
            />
          </div>

          {/* 3. Jumlah & Satuan */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">
              3. Berapa Banyak Barangnya? (Jumlah & Satuan) *
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                step="any"
                min="0.01"
                value={quantityStr}
                onChange={(e) => setQuantityStr(e.target.value)}
                placeholder="Jumlah (misal: 10)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-sm focus:border-royal-blue focus:bg-white focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all"
              />
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="Satuan (Sak/Batang)"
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

          {/* 4. Harga Satuan */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">
              4. Berapa Harganya? (Harga Satuan) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-2.5 text-xs font-bold text-royal-blue">
                Rp
              </span>
              <input
                type="number"
                min="0"
                value={unitPriceStr}
                onChange={(e) => setUnitPriceStr(e.target.value)}
                placeholder="Contoh: 65000 (tanpa titik)"
                className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-sm focus:border-royal-blue focus:bg-white focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all"
              />
            </div>

            {/* Total Price preview banner */}
            {totalCalculated > 0 && (
              <div className="mt-2 p-3 bg-soft-blue rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2 text-text-primary text-xs font-semibold">
                  <DollarSign className="w-4 h-4 text-royal-blue" />
                  <span>Total Pembelian:</span>
                </div>
                <span className="text-base font-extrabold text-royal-blue">
                  {formatRupiah(totalCalculated)}
                </span>
              </div>
            )}
          </div>

          {/* 5. Untuk Apa Barangnya */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1">
              5. Untuk Apa Barangnya? (Peruntukan Pekerjaan) *
            </label>
            <textarea
              rows={2}
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              placeholder="Contoh: Cor dak lantai 2 / Pasang dinding bata / Instalasi pipa"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-sm focus:border-royal-blue focus:bg-white focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all resize-none"
            />
          </div>

          {/* Kategori Material */}
          <div>
            <label className="block text-xs font-bold text-text-primary mb-1.5">
              Kategori Material:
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

          {/* Dibeli Oleh & Toko Bangunan */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-text-secondary mb-1">
                Dibeli Oleh:
              </label>
              <input
                type="text"
                value={buyerName}
                onChange={(e) => setBuyerName(e.target.value)}
                placeholder="Mandor / Tukang"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-xs focus:border-royal-blue outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-text-secondary mb-1">
                Toko Bangunan:
              </label>
              <input
                type="text"
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="TB Makmur"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-text-primary text-xs focus:border-royal-blue outline-none"
              />
            </div>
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
            Simpan Data Pembelian
          </button>
        </form>
      </div>
    </div>
  );
};
