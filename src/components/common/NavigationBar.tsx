import React from 'react';
import { Home, ClipboardList, BarChart3 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const NavigationBar: React.FC = () => {
  const { currentNavIndex, setNavIndex, currentRole, pendingNeedsCount } = useApp();
  const isMandor = currentRole === 'MANDOR';

  const navItems = [
    {
      index: 0,
      label: 'Material',
      icon: Home,
    },
    {
      index: 1,
      label: 'Kebutuhan',
      icon: ClipboardList,
      badge: pendingNeedsCount,
    },
    ...(!isMandor
      ? [
          {
            index: 2,
            label: 'Statistik',
            icon: BarChart3,
          },
        ]
      : []),
  ];

  return (
    <>
      {/* Desktop / Laptop Top Tabs */}
      <nav className="hidden md:flex items-center justify-center bg-white border-b border-border-subtle shadow-sm py-2 px-6 sticky top-0 z-20">
        <div className="flex items-center gap-2 max-w-md w-full p-1 bg-surface-secondary rounded-2xl">
          {navItems.map((item) => {
            const isActive = currentNavIndex === item.index;
            const Icon = item.icon;

            return (
              <button
                key={item.index}
                onClick={() => setNavIndex(item.index)}
                className={`relative flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-xl text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-white text-royal-blue shadow-sm font-bold'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-royal-blue' : 'text-text-secondary'}`} />
                <span>{item.label}</span>

                {item.badge && item.badge > 0 ? (
                  <span className="ml-1 px-1.5 py-0.2 bg-royal-blue text-white text-[10px] font-bold rounded-full">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Bottom Navigation Bar (Matching Android Material 3 NavigationBar) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-border-subtle/70 rounded-t-3xl shadow-[0_-4px_20px_rgba(0,0,0,0.06)] px-4 py-2 pb-safe">
        <div className="flex items-center justify-around max-w-md mx-auto">
          {navItems.map((item) => {
            const isActive = currentNavIndex === item.index;
            const Icon = item.icon;

            return (
              <button
                key={item.index}
                onClick={() => setNavIndex(item.index)}
                className="flex flex-col items-center justify-center py-1 px-3 relative min-w-[68px] group transition-transform active:scale-90"
              >
                {/* Active Indicator Capsule */}
                <div
                  className={`flex items-center justify-center px-4 py-1 rounded-full transition-all duration-200 relative ${
                    isActive ? 'bg-soft-blue text-royal-blue' : 'text-text-secondary hover:text-text-primary'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'stroke-[2.5px]' : 'stroke-[1.8px]'}`} />

                  {/* Badge */}
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 bg-royal-blue text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                      {item.badge}
                    </span>
                  ) : null}
                </div>

                <span
                  className={`text-[11px] mt-1 tracking-tight transition-colors ${
                    isActive ? 'text-royal-blue font-bold' : 'text-text-secondary font-medium'
                  }`}
                >
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </>
  );
};
