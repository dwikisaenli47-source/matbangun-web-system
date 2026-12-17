import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Lock, Eye, EyeOff, X, Shield, Mail } from 'lucide-react';
import { isSupabaseConfigured } from '../../lib/supabase';

export const AdminAuthModal: React.FC = () => {
  const { showAdminAuthModal, closeAdminAuthModal, loginAdmin } = useApp();

  const [email, setEmail] = useState<string>('admin@matbangun.com');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  if (!showAdminAuthModal) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setError('Password wajib diisi!');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const result = await loginAdmin(password, isSupabaseConfigured ? email : undefined);
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || 'Password Admin salah!');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-sm rounded-3xl shadow-2xl p-6 border border-border-subtle animate-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-soft-blue text-royal-blue flex items-center justify-center flex-shrink-0">
              <Shield className="w-6 h-6 stroke-[2.2px]" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-text-primary tracking-tight">
                Verifikasi Admin
              </h3>
              <p className="text-xs text-text-secondary mt-0.5">
                Masukkan kredensial pemilik rumah
              </p>
            </div>
          </div>

          <button
            onClick={closeAdminAuthModal}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-text-secondary flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5 mt-2">
          {/* Email input if Supabase is configured */}
          {isSupabaseConfigured && (
            <div>
              <label className="block text-xs font-semibold text-text-primary mb-1">
                Email Admin Supabase:
              </label>
              <div className="relative flex items-center">
                <Mail className="w-4 h-4 text-text-tertiary absolute left-3.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError(null);
                  }}
                  placeholder="admin@proyek.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm text-text-primary focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all"
                />
              </div>
            </div>
          )}

          {/* Password Input */}
          <div>
            <label className="block text-xs font-semibold text-text-primary mb-1">
              Password Admin:
            </label>
            <div className="relative flex items-center">
              <Lock className="w-4 h-4 text-text-tertiary absolute left-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError(null);
                }}
                placeholder="Masukkan password admin"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm text-text-primary focus:border-royal-blue focus:ring-2 focus:ring-royal-blue/20 outline-none transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 text-text-tertiary hover:text-text-primary"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <div className="p-3 bg-accent-red-bg border border-red-200 text-accent-red text-xs font-bold rounded-xl animate-in fade-in duration-200">
              {error}
            </div>
          )}

          {/* Buttons */}
          <div className="flex items-center gap-2.5 pt-3">
            <button
              type="button"
              onClick={closeAdminAuthModal}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-text-secondary hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 rounded-xl bg-royal-blue hover:bg-royal-blue-dark text-white text-xs font-bold transition-all shadow-md shadow-royal-blue/20 disabled:opacity-50"
            >
              {isSubmitting ? 'Memeriksa...' : 'Masuk Admin'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
