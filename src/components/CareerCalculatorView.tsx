import { useEffect, useState } from 'react';
import { Calendar, DollarSign, TrendingUp } from 'lucide-react';
import { CareerTrack } from '../types';
import { fmtNum, fmtUZSFromUSD } from '../utils/storage';

interface CareerCalculatorViewProps {
  tracks: CareerTrack[];
  usdToUzs: number;
  initialTrackId?: string;
}

export function CareerCalculatorView({
  tracks,
  usdToUzs,
  initialTrackId,
}: CareerCalculatorViewProps) {
  const [selectedId, setSelectedId] = useState(initialTrackId || tracks[0]?.id || '');
  const [dailyHours, setDailyHours] = useState(2);
  const [daysPerWeek, setDaysPerWeek] = useState(5);

  useEffect(() => {
    if (initialTrackId) {
      setSelectedId(initialTrackId);
    }
  }, [initialTrackId]);

  const track = tracks.find((t) => t.id === selectedId) || tracks[0];
  if (!track) return null;

  const totalRequiredHours = track.monthsToReady * 4.3 * track.weeklyHours;
  const userWeeklyHours = Math.max(1, dailyHours * daysPerWeek);
  const estimatedWeeks = Math.max(2, Math.ceil(totalRequiredHours / userWeeklyHours));
  const estimatedMonths = (estimatedWeeks / 4.3).toFixed(1).replace(/\.0$/, '');

  const finishDate = new Date();
  finishDate.setDate(finishDate.getDate() + estimatedWeeks * 7);
  const finishMonthNames = [
    'yanvar',
    'fevral',
    'mart',
    'aprel',
    'may',
    'iyun',
    'iyul',
    'avgust',
    'sentabr',
    'oktabr',
    'noyabr',
    'dekabr',
  ];
  const finishLabel = `${finishMonthNames[finishDate.getMonth()]} ${finishDate.getFullYear()}`;
  const midSalaryUSD = Math.round((track.juniorSalaryUSD + track.seniorSalaryUSD) / 2);
  const maxBar = Math.max(1, ...tracks.map((t) => t.seniorSalaryUSD));

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold text-[#38BDF8]">Shaxsiy reja kalkulyatori</p>
        <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
          Qancha vaqtda o‘rganish va daromad hisobi
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
          O‘zingiz tanlagan yo‘nalish va kunlik bo‘sh vaqtingizni kiriting — taxminiy tayyor bo‘lish sanasi va daromad salohiyatini darhol ko‘rasiz.
        </p>
      </div>

      <div className="mt-9 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5 rounded-2xl border border-[#1E2534] bg-[#0E1117] p-6 space-y-6">
          <div>
            <label className="block text-xs font-semibold text-[#CBD5E1] mb-2">
              Kasb yo‘nalishini tanlang
            </label>
            <select
              value={track.id}
              onChange={(e) => setSelectedId(e.target.value)}
              className="w-full rounded-lg border border-[#283246] bg-[#141923] px-3.5 py-2.5 text-sm font-medium text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none cursor-pointer"
            >
              {tracks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-[#CBD5E1]">Kuniga o‘rganish vaqti</span>
              <span className="font-mono font-semibold text-[#38BDF8] tabular-nums">
                {dailyHours} soat
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={6}
              step={0.5}
              value={dailyHours}
              onChange={(e) => setDailyHours(Number(e.target.value))}
              className="w-full accent-[#38BDF8] cursor-pointer"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[#8B9BB4] font-mono tabular-nums">
              <span>1 soat</span>
              <span>3.5 soat</span>
              <span>6 soat</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-[#CBD5E1]">Haftasiga necha kun</span>
              <span className="font-mono font-semibold text-[#38BDF8] tabular-nums">
                {daysPerWeek} kun
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {[1, 2, 3, 4, 5, 6, 7].map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDaysPerWeek(d)}
                  className={`rounded-lg py-2 font-mono text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                    daysPerWeek === d
                      ? 'bg-gradient-to-r from-[#2563EB] to-[#0891B2] text-white'
                      : 'border border-[#232C3F] bg-[#141923] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#38BDF8]/50'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#1E2534] bg-[#141923] p-4 text-xs text-[#94A3B8] flex items-center justify-between">
            <span>Haftalik jami mashg‘ulot:</span>
            <span className="font-mono text-sm font-semibold text-[#F8FAFC] tabular-nums">
              {userWeeklyHours} soat
            </span>
          </div>

          <div className="rounded-xl border border-[#1E2534] bg-[#0B0F17] p-4 text-xs leading-relaxed text-[#94A3B8]">
            <p className="font-semibold text-[#CBD5E1] mb-1">Qanday hisoblanadi?</p>
            <p>
              Tanlangan yo‘nalishning o‘rtacha tayyor bo‘lish soati ({Math.round(totalRequiredHours)} soat) siz kiritgan haftalik dars soatiga bo‘linadi. Natija doimiy amaliyotga asoslangan taxminiy ko‘rsatkichdir.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-[#1E2534] bg-[#0E1117] p-5">
              <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                <Calendar className="h-4 w-4 text-[#60A5FA]" />
                <span>Tayyor bo‘lish</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                {estimatedMonths} oy
              </p>
              <p className="mt-0.5 text-xs text-[#8B9BB4] capitalize">{finishLabel} atrofida</p>
            </div>

            <div className="rounded-2xl border border-[#1E2534] bg-[#0E1117] p-5">
              <div className="flex items-center gap-1.5 text-xs text-[#94A3B8]">
                <DollarSign className="h-4 w-4 text-[#34D399]" />
                <span>Boshlang‘ich oylik</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#34D399]">
                ${fmtNum(track.juniorSalaryUSD)}
              </p>
              <p className="mt-0.5 text-xs text-[#8B9BB4] tabular-nums">
                {fmtUZSFromUSD(track.juniorSalaryUSD, usdToUzs)}
              </p>
            </div>

            <div className="rounded-2xl border border-[#1E3A8A] bg-gradient-to-br from-[#0F1F44] to-[#0C2E45] p-5">
              <div className="flex items-center gap-1.5 text-xs text-[#7DD3FC]">
                <TrendingUp className="h-4 w-4" />
                <span>1–2 yillik o‘sish</span>
              </div>
              <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#FFFFFF]">
                ${fmtNum(midSalaryUSD)}+
              </p>
              <p className="mt-0.5 text-xs text-[#BAE6FD] tabular-nums">
                {fmtUZSFromUSD(midSalaryUSD, usdToUzs)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#1E2534] bg-[#0E1117] p-6">
            <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
              Yo‘nalishlar bo‘yicha daromad solishtirmasi
            </h2>
            <p className="mt-1 text-xs text-[#8B9BB4]">
              1 dollar = {fmtNum(usdToUzs)} so‘m (Admin sozlamalaridan o‘zgartirish mumkin)
            </p>
            <div className="mt-5 space-y-4">
              {tracks.map((item) => {
                const isSelected = item.id === track.id;
                const juniorPct = Math.round((item.juniorSalaryUSD / maxBar) * 100);
                const seniorPct = Math.round((item.seniorSalaryUSD / maxBar) * 100);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className="block w-full text-left cursor-pointer group"
                  >
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span
                        className={`font-medium ${
                          isSelected ? 'text-[#38BDF8] font-semibold' : 'text-[#CBD5E1] group-hover:text-[#F8FAFC]'
                        }`}
                      >
                        {item.title}
                      </span>
                      <span className="font-mono tabular-nums text-[#94A3B8]">
                        ${item.juniorSalaryUSD} – ${item.seniorSalaryUSD}
                      </span>
                    </div>
                    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#1C2434]">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          isSelected ? 'bg-gradient-to-r from-[#2563EB] to-[#22D3EE]' : 'bg-[#334155]'
                        }`}
                        style={{ width: `${seniorPct}%` }}
                      />
                      <div
                        className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ${
                          isSelected ? 'bg-[#34D399]' : 'bg-[#64748B]'
                        }`}
                        style={{ width: `${juniorPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
            <p className="mt-5 text-[11px] text-[#8B9BB4]">
              Yashil qism — boshlang‘ich (Junior), ko‘k-firuza qism — tajribali (Senior) oylik.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
