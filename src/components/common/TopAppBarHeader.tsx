import React from 'react';
import { Sun, Bell, LogOut, Shield, HardHat, Cloud, CloudOff } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const TopAppBarHeader: React.FC = () => {
  const { currentRole, pendingNeedsCount, logout, setNavIndex, isOnline } = useApp();

  const isMandor = currentRole === 'MANDOR';

  // Format today's date in Indonesian: 17 Oktober 2026
  const today = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <header className="w-full bg-bg-slate pt-4 pb-2 px-4 md:px-8 border-b border-border-subtle/50">
      <div className="max-w-5xl mx-auto flex items-center justify-between">
        {/* Left Column: Date & Title */}
        <div className="flex-1 min-w-0 pr-3">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <div className="flex items-center gap-1 text-accent-orange text-xs font-medium">
              <Sun className="w-3.5 h-3.5 flex-shrink-0 animate-spin-slow" />
              <span>{today}</span>
            </div>

            {/* Role Badge */}
            <button
              onClick={logout}
              title="Klik untuk ganti peran"
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold transition-transform active:scale-95 ${
                isMandor
                  ? 'bg-accent-orange-bg text-accent-orange hover:bg-orange-100'
                  : 'bg-soft-blue text-royal-blue hover:bg-blue-100'
              }`}
            >
              {isMandor ? (
                <>
                  <HardHat className="w-3 h-3" />
                  <span>Mandor</span>
                </>
              ) : (
                <>
                  <Shield className="w-3 h-3" />
                  <span>Admin</span>
                </>
              )}
            </button>

            {/* Cloud Sync Status Indicator */}
            <span
              className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md font-medium ${
                isOnline
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-slate-200 text-slate-600'
              }`}
              title={isOnline ? 'Terhubung ke database cloud Supabase' : 'Mode Offline / LocalStorage'}
            >
              {isOnline ? (
                <>
                  <Cloud className="w-3 h-3 text-emerald-600" />
                  <span className="hidden sm:inline">Supabase Online</span>
                </>
              ) : (
                <>
                  <CloudOff className="w-3 h-3 text-slate-500" />
                  <span className="hidden sm:inline">Lokal / Demo</span>
                </>
              )}
            </span>
          </div>

          <h1 className="text-xl md:text-2xl font-extrabold text-text-primary tracking-tight truncate">
            Proyek Rumah Impian
          </h1>
        </div>

        {/* Right Controls: Notifications & Logout */}
        <div className="flex items-center gap-2">
          {/* Notification Button */}
          <div className="relative">
            <button
              onClick={() => setNavIndex(1)}
              aria-label="Kebutuhan Material"
              title="Lihat kebutuhan material hari ini"
              className="w-10 h-10 rounded-full bg-soft-blue text-royal-blue flex items-center justify-center hover:bg-blue-100 transition-colors shadow-sm active:scale-95"
            >
              <Bell className="w-5 h-5" />
            </button>
            {pendingNeedsCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-royal-blue text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                {pendingNeedsCount > 9 ? '9+' : pendingNeedsCount}
              </span>
            )}
          </div>

          {/* Logout / Switch Role Button */}
          <button
            onClick={logout}
            aria-label="Ganti Peran"
            title="Keluar / Ganti Peran"
            className="w-10 h-10 rounded-full bg-white text-text-secondary border border-border-subtle flex items-center justify-center hover:bg-slate-50 hover:text-text-primary transition-all shadow-sm active:scale-95"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
