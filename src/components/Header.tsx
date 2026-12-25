import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { ActiveRoute } from '../types';

interface HeaderProps {
  brandName: string;
  activeRoute: ActiveRoute;
  savedCount: number;
  pendingCount: number;
  onNavigate: (route: ActiveRoute) => void;
  onOpenSubmit: () => void;
}

export function Header({
  brandName,
  activeRoute,
  savedCount,
  pendingCount,
  onNavigate,
  onOpenSubmit,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { id: ActiveRoute; label: string }[] = [
    { id: 'explore', label: 'Kasblar' },
    { id: 'slides', label: 'Slaydlar (9)' },
    { id: 'calculator', label: 'Kalkulyator' },
    {
      id: 'plan',
      label: savedCount > 0 ? `Rejam (${savedCount})` : 'Rejam',
    },
    {
      id: 'admin',
      label: pendingCount > 0 ? `Admin (${pendingCount})` : 'Admin',
    },
  ];

  const go = (route: ActiveRoute) => {
    onNavigate(route);
    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1A2232] bg-[#050608]/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => go('explore')}
          className="font-display text-2xl font-bold tracking-tight bg-gradient-to-r from-[#FFFFFF] via-[#60A5FA] to-[#22D3EE] bg-clip-text text-transparent whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#38BDF8]"
        >
          {brandName}
        </button>

        <nav className="hidden md:flex items-center gap-6" aria-label="Asosiy navigatsiya">
          {navItems.map((item) => {
            const active = activeRoute === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => go(item.id)}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#F8FAFC] font-semibold'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[21px] h-[2.5px] rounded-t-full bg-gradient-to-r from-[#3B82F6] via-[#22D3EE] to-[#10B981]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenSubmit}
            className="hidden sm:inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-4 py-2 text-sm font-semibold text-white shadow-sm shadow-[#2563EB]/30 transition-all duration-150 hover:from-[#3B82F6] hover:to-[#06B6D4] active:scale-[0.97] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Yo‘nalish qo‘shish
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((p) => !p)}
            aria-label={mobileOpen ? 'Menyuni yopish' : 'Menyuni ochish'}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg text-[#F8FAFC] hover:bg-[#141923] cursor-pointer"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#1A2232] bg-[#0A0D14] px-4 py-4 animate-rise-fade">
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = activeRoute === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => go(item.id)}
                  className={`rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#101C36] text-[#60A5FA] font-semibold'
                      : 'text-[#CBD5E1] hover:bg-[#141923]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onOpenSubmit();
              }}
              className="mt-2 w-full rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-4 py-2.5 text-sm font-semibold text-white cursor-pointer"
            >
              Yo‘nalish qo‘shish
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
