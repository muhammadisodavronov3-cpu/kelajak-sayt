import { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  ChevronDown,
  Heart,
  Presentation,
} from 'lucide-react';
import { ActiveRoute, CareerTrack, TrackComment } from '../types';
import { fmtDateUz, fmtNum, fmtUZSFromUSD } from '../utils/storage';

interface ExploreMoreSectionsProps {
  tracks: CareerTrack[];
  comments: TrackComment[];
  likedCommentIds: string[];
  usdToUzs: number;
  onOpenTrack: (id: string) => void;
  onToggleCommentLike: (commentId: string) => void;
  onNavigate: (route: ActiveRoute) => void;
  onOpenSubmit: () => void;
}

const STEPS = [
  {
    num: '01.',
    title: 'Mos kasbni tanlang',
    desc: 'Dasturlash, dizayn, xavfsizlik, tahlil yoki avtomatlashtirishdan o‘zingizga yaqin yo‘nalishni solishtirib toping.',
    accent: 'text-[#60A5FA]',
  },
  {
    num: '02.',
    title: 'Yo‘l xaritasidan o‘ting',
    desc: 'Har bir kasb ichida bosqichma-bosqich reja va tekshirilgan bepul qo‘llanmalar havolalari tayyor.',
    accent: 'text-[#22D3EE]',
  },
  {
    num: '03.',
    title: 'Vaqtingizni hisoblang',
    desc: 'Kuniga necha soat ajrata olishingizni kiriting — kalkulyator taxminiy tayyor bo‘lish muddati va daromadni chiqaradi.',
    accent: 'text-[#34D399]',
  },
  {
    num: '04.',
    title: 'Rejangizga saqlang',
    desc: 'Xatcho‘p orqali saqlangan yo‘nalishlar va belgilangan bosqichlar brauzeringizda yo‘qolmasdan turadi.',
    accent: 'text-[#C084FC]',
  },
];

const FAQS = [
  {
    q: 'Platformadan foydalanish va resurslar bepulmi?',
    a: 'Ha, «Kelajak»dagi barcha yo‘l xaritalari, daromad kalkulyatori, 9 ta taqdimot slaydi va ko‘rsatilgan rasmiy o‘quv havolalari mutlaqo bepul.',
  },
  {
    q: 'O‘zim belgilagan bosqichlar va layklar saqlanib qoladimi?',
    a: 'Ha, bajargan qadamlaringiz, saqlangan yo‘nalishlaringiz va bosgan layklaringiz shu brauzeringiz xotirasida avtomatik saqlanadi.',
  },
  {
    q: 'Ingliz tilini bilmasdan ham boshlash mumkinmi?',
    a: 'Boshlang‘ich bosqichlarni o‘zbek tilida tushunib o‘rganish mumkin. Parallel ravishda texnik so‘zlarni o‘rganib borsangiz, dunyo bo‘ylab masofaviy ish topish imkoniyatingiz keskin oshadi.',
  },
  {
    q: '9 ta taqdimot slaydini qanday yuklab olish yoki ko‘rsatish mumkin?',
    a: 'Menyudagi «Slaydlar (9)» sahifasini ochib, «To‘liq ekran» tugmasini bosing yoki «PDF / Chop etish» orqali barcha 9 slaydini PDF ko‘rinishida saqlang.',
  },
  {
    q: 'Saytga yangi foydali kasb qo‘sha olamanmi?',
    a: 'Albatta. Yuqori o‘ngdagi «Yo‘nalish qo‘shish» tugmasi orqali taklif yuboring — admin moderatsiyadan o‘tkazgach, u asosiy katalogda ko‘rinadi.',
  },
];

export function ExploreMoreSections({
  tracks,
  comments,
  likedCommentIds,
  usdToUzs,
  onOpenTrack,
  onToggleCommentLike,
  onNavigate,
  onOpenSubmit,
}: ExploreMoreSectionsProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const maxSalary = Math.max(1, ...tracks.map((t) => t.seniorSalaryUSD));
  const topComments = [...comments]
    .sort((a, b) => b.likes - a.likes)
    .slice(0, 4);

  return (
    <>
      {/* How It Works */}
      <section className="border-t border-[#161C28] bg-[#080A0F]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#38BDF8]">Foydalanish tartibi</p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
                To‘rt oddiy qadamda rivojlanishni boshlang
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('plan')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#60A5FA] hover:text-[#93C5FD] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Shaxsiy rejani ochish</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((st) => (
              <div
                key={st.num}
                className="flex flex-col rounded-2xl border border-[#1E2534] bg-[#0E1117] p-6"
              >
                <span className={`font-mono text-sm font-semibold tabular-nums ${st.accent}`}>
                  {st.num}
                </span>
                <h3 className="mt-3 font-display text-lg font-semibold text-[#F8FAFC]">
                  {st.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                  {st.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Salary & Time Overview */}
      <section className="border-t border-[#161C28] bg-[#050608]">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold text-[#34D399]">Oylik daromad va muddat</p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
                Zamonaviy kasblarni real raqamlarda solishtiring
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">
                Har bir qatorga bosib, batafsil yo‘l xaritasini ochishingiz mumkin. Kurs: 1 AQSh dollari ={' '}
                <span className="font-mono text-[#E2E8F0] tabular-nums">{fmtNum(usdToUzs)}</span> so‘m.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('calculator')}
                  className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#059669] to-[#0891B2] px-5 py-2.5 text-sm font-semibold text-white hover:from-[#10B981] hover:to-[#06B6D4] transition-all cursor-pointer"
                >
                  <Calculator className="h-4 w-4" />
                  <span>To‘liq kalkulyator</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('slides')}
                  className="inline-flex items-center gap-2 rounded-lg border border-[#252E42] bg-[#0E1117] px-4 py-2.5 text-sm font-semibold text-[#E2E8F0] hover:bg-[#141923] transition-colors cursor-pointer"
                >
                  <Presentation className="h-4 w-4 text-[#38BDF8]" />
                  <span>Slaydlar (9)</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-[#1E2534] bg-[#0E1117] p-6 space-y-5">
              {tracks.slice(0, 6).map((item) => {
                const seniorPct = Math.round((item.seniorSalaryUSD / maxSalary) * 100);
                const juniorPct = Math.round((item.juniorSalaryUSD / maxSalary) * 100);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onOpenTrack(item.id)}
                    className="block w-full text-left group cursor-pointer"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs mb-2">
                      <span className="font-semibold text-[#F1F5F9] group-hover:text-[#38BDF8] transition-colors">
                        {item.title}
                      </span>
                      <span className="font-mono tabular-nums text-[#94A3B8]">
                        {item.monthsToReady} oy · ${item.juniorSalaryUSD} – ${item.seniorSalaryUSD} ({fmtUZSFromUSD(item.seniorSalaryUSD, usdToUzs)})
                      </span>
                    </div>
                    <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[#1C2434]">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#2563EB] to-[#22D3EE] transition-all duration-500"
                        style={{ width: `${seniorPct}%` }}
                      />
                      <div
                        className="absolute inset-y-0 left-0 rounded-full bg-[#34D399]"
                        style={{ width: `${juniorPct}%` }}
                      />
                    </div>
                  </button>
                );
              })}
              <div className="flex items-center gap-5 pt-2 text-[11px] text-[#8B9BB4] border-t border-[#1A2130]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-[#34D399]" />
                  Boshlang‘ich (Junior)
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm bg-[#22D3EE]" />
                  Tajribali (Senior)
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Community Voices */}
      {topComments.length > 0 && (
        <section className="border-t border-[#161C28] bg-[#080A0F]">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#FB7185]">Hamjamiyat fikrlari</p>
              <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
                Odamlar tajribasi va foydali maslahatlar
              </h2>
            </div>

            <div className="mt-10 grid gap-5 md:grid-cols-2">
              {topComments.map((cmt) => {
                const track = tracks.find((t) => t.id === cmt.trackId);
                const liked = likedCommentIds.includes(cmt.id);
                return (
                  <article
                    key={cmt.id}
                    className="flex flex-col rounded-2xl border border-[#1E2534] bg-[#0E1117] p-6"
                  >
                    <p className="text-sm leading-relaxed text-[#E2E8F0]">
                      «{cmt.text}»
                    </p>
                    <div className="mt-auto pt-5 flex items-center justify-between gap-3 border-t border-[#1A2130] mt-5">
                      <div className="min-w-0 text-xs text-[#8B9BB4]">
                        <p className="font-semibold text-[#F8FAFC] truncate">{cmt.author}</p>
                        <p className="truncate">
                          {track ? (
                            <button
                              type="button"
                              onClick={() => onOpenTrack(track.id)}
                              className="text-[#60A5FA] hover:underline cursor-pointer"
                            >
                              {track.title}
                            </button>
                          ) : (
                            'Yo‘nalish'
                          )}{' '}
                          · {fmtDateUz(cmt.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleCommentLike(cmt.id)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold tabular-nums cursor-pointer shrink-0 transition-colors ${
                          liked
                            ? 'bg-[#3F1420] text-[#FB7185]'
                            : 'bg-[#141923] text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-[#FB7185]' : ''}`} />
                        <span>{cmt.likes}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* FAQ Accordion */}
      <section className="border-t border-[#161C28] bg-[#050608]">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold text-[#C084FC]">Ko‘p so‘raladigan savollar</p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
              Tez-tez beriladigan savollarga javoblar
            </h2>
          </div>

          <div className="mt-10 divide-y divide-[#1A2130] rounded-2xl border border-[#1E2534] bg-[#0E1117]">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    aria-expanded={open}
                    className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left transition-colors hover:bg-[#131823] cursor-pointer"
                  >
                    <span className="font-display text-base font-semibold text-[#F8FAFC]">
                      {item.q}
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-[#38BDF8] transition-transform duration-200 ${
                        open ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="px-6 pb-5 text-sm leading-relaxed text-[#94A3B8]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="border-t border-[#161C28] bg-[#050608] pb-16 pt-6">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-[#1E3A5F] bg-gradient-to-br from-[#0B1733] via-[#0F244D] to-[#0A3A4A] p-8 sm:p-12">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#38BDF8]/18 blur-3xl"
            />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  O‘z kelajagingiz uchun bugun birinchi qadamni tashlang
                </h2>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-sky-100/85">
                  9 ta chiroyli taqdimot slaydini ko‘ring yoki yangi foydali yo‘nalishni hamjamiyat bilan bo‘lishing.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => onNavigate('slides')}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#0B1733] hover:bg-sky-50 transition-colors cursor-pointer"
                >
                  <span>Slaydlarni ochish</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={onOpenSubmit}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white hover:bg-white/20 transition-colors cursor-pointer"
                >
                  <span>Yo‘nalish qo‘shish</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
