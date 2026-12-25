import { ArrowLeft, ArrowRight } from 'lucide-react';
import { ActiveRoute } from '../types';

interface PagePagerProps {
  activeRoute: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
}

const ORDERED_PAGES: { id: ActiveRoute; label: string; subtitle: string }[] = [
  { id: 'explore', label: 'Kasblar', subtitle: 'Asosiy sahifa va katalog' },
  { id: 'slides', label: 'Slaydlar (9)', subtitle: 'Interaktiv taqdimot' },
  { id: 'calculator', label: 'Kalkulyator', subtitle: 'Muddat va daromad hisobi' },
  { id: 'plan', label: 'Rejam', subtitle: 'Saqlangan yo‘nalishlar' },
  { id: 'admin', label: 'Admin', subtitle: 'Boshqaruv va statistika' },
];

export function PagePager({ activeRoute, onNavigate }: PagePagerProps) {
  const idx = ORDERED_PAGES.findIndex((p) => p.id === activeRoute);
  const prev = idx > 0 ? ORDERED_PAGES[idx - 1] : null;
  const next = idx < ORDERED_PAGES.length - 1 ? ORDERED_PAGES[idx + 1] : null;

  return (
    <nav
      aria-label="Sahifadan sahifaga o‘tish"
      className="no-print border-t border-[#1A2130] bg-[#07090D]"
    >
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 sm:grid-cols-3 sm:items-center">
          <div>
            {prev ? (
              <button
                type="button"
                onClick={() => onNavigate(prev.id)}
                className="group flex w-full items-center gap-3 rounded-xl border border-[#1F2736] bg-[#0E1117] px-4 py-3.5 text-left transition-all duration-150 hover:border-[#38BDF8]/60 hover:bg-[#131823] cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-[#38BDF8] transition-transform group-hover:-translate-x-0.5" />
                <div className="min-w-0">
                  <p className="text-[11px] text-[#8B9BB4]">Oldingi sahifa</p>
                  <p className="text-sm font-semibold text-[#F8FAFC] truncate">
                    {prev.label}
                  </p>
                </div>
              </button>
            ) : (
              <div className="hidden sm:block" />
            )}
          </div>

          <div className="flex flex-col items-center justify-center gap-2 py-1">
            <p className="font-mono text-xs font-medium text-[#94A3B8] tabular-nums">
              Sahifa {idx + 1} / {ORDERED_PAGES.length}
            </p>
            <div className="flex items-center gap-1.5">
              {ORDERED_PAGES.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onNavigate(p.id)}
                  title={p.label}
                  aria-label={`${p.label} sahifasiga o‘tish`}
                  className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                    i === idx
                      ? 'w-7 bg-gradient-to-r from-[#3B82F6] to-[#22D3EE]'
                      : 'w-2 bg-[#253046] hover:bg-[#475569]'
                  }`}
                />
              ))}
            </div>
          </div>

          <div>
            {next ? (
              <button
                type="button"
                onClick={() => onNavigate(next.id)}
                className="group flex w-full items-center justify-end gap-3 rounded-xl border border-[#1F2736] bg-[#0E1117] px-4 py-3.5 text-right transition-all duration-150 hover:border-[#38BDF8]/60 hover:bg-[#131823] cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-[#8B9BB4]">Keyingi sahifa</p>
                  <p className="text-sm font-semibold text-[#F8FAFC] truncate">
                    {next.label}
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#38BDF8] transition-transform group-hover:translate-x-0.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('explore')}
                className="group flex w-full items-center justify-end gap-3 rounded-xl border border-[#1F2736] bg-[#0E1117] px-4 py-3.5 text-right transition-all duration-150 hover:border-[#38BDF8]/60 hover:bg-[#131823] cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-[11px] text-[#8B9BB4]">Boshiga qaytish</p>
                  <p className="text-sm font-semibold text-[#F8FAFC] truncate">
                    Kasblar
                  </p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#38BDF8] transition-transform group-hover:translate-x-0.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
