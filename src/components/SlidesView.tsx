import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Globe,
  Heart,
  Inbox,
  LayoutDashboard,
  Maximize2,
  MessageSquare,
  Minimize2,
  Printer,
  ShieldCheck,
  TrendingUp,
  Volume2,
} from 'lucide-react';
import { CareerTrack, PlatformData, SkillCategory } from '../types';
import { HERO_STUDIO_IMAGE, TECH_GALLERY } from '../data/seedData';
import { fmtNum, fmtUZSFromUSD } from '../utils/storage';
import { ImageWithFallback } from './ImageWithFallback';

interface SlidesViewProps {
  data: PlatformData;
  onGoExplore: () => void;
  onGoCalculator: () => void;
}

const SLIDE_META = [
  { num: 1, label: 'Muqova', color: 'bg-[#2563EB]' },
  { num: 2, label: 'Muammo', color: 'bg-[#D97706]' },
  { num: 3, label: 'Yechim', color: 'bg-[#0891B2]' },
  { num: 4, label: 'Yo‘nalishlar', color: 'bg-[#7C3AED]' },
  { num: 5, label: 'Yo‘l xaritasi', color: 'bg-[#059669]' },
  { num: 6, label: 'Daromad', color: 'bg-[#4F46E5]' },
  { num: 7, label: 'Hamjamiyat', color: 'bg-[#E11D48]' },
  { num: 8, label: 'Admin panel', color: 'bg-[#334155]' },
  { num: 9, label: 'Xulosa', color: 'bg-[#0284C7]' },
];

const SPEAKER_NOTES: string[] = [
  'Assalomu alaykum! Bugun sizlarga «Kelajak» platformasini taqdim etaman. Bu sayt zamon bilan hamnafas bo‘lish, talabgir kasblarni o‘rganish va o‘z kelajagini rejalashtirish uchun yaratilgan.',
  'Bugungi kunda mehnat bozori juda tez yangilanmoqda. Ko‘pchilik nima o‘rganishni bilmaydi, ma’lumotlar esa har yerda tarqoq. Shu sababli yoshlarga aniq va ishonchli yo‘l xaritasi kerak.',
  '«Kelajak» sayti bitta joyda 4 ta asosiy imkoniyatni jamlaydi: zamonaviy kasblar katalogi, bosqichma-bosqich yo‘l xaritasi, bepul resurslar va jonli daromad kalkulyatori.',
  'Platformada Dasturlash, UI/UX dizayn, Kiberxavfsizlik, Ma’lumotlar tahlili, Mobil ilovalar va Biznes avtomatlashtirish kabi eng dolzarb yo‘nalishlar kiritilgan.',
  'Har bir kasb ichida interaktiv yo‘l xaritasi bor. Foydalanuvchi har bir bosqichni bajarganda belgilaydi va o‘zining o‘sish foizini jonli ko‘rib boradi.',
  'Kalkulyator yordamida kuniga necha soat o‘rganishga tayyor ekaningizni kiritsangiz, sayt qancha oyda tayyor bo‘lishingizni hamda dollar va so‘mdagi taxminiy oylikni hisoblab beradi.',
  'Odamlar o‘zlari uchun eng foydali yo‘nalishga layk bosishi, izoh qoldirishi va shaxsiy rejasiga saqlab qo‘yishi mumkin. Yangi foydali yo‘nalishlarni hamma taklif qila oladi.',
  'Saytda parol bilan himoyalangan to‘liq Admin paneli ham bor: statistika, bo‘limlar diagrammasi, yangi kasb qo‘shish, moderatsiya navbati va JSON zaxira nusxa.',
  'Xulosa qilib aytganda, «Kelajak» — bu shunchaki sayt emas, balki bugundan o‘z rivojlanishini boshlash uchun tayyor yo‘l xaritasi. E’tiboringiz uchun katta rahmat!',
];

const CAT_BAR_COLOR: Record<SkillCategory, string> = {
  Dasturlash: 'from-[#3B82F6] to-[#22D3EE]',
  Dizayn: 'from-[#A855F7] to-[#EC4899]',
  Xavfsizlik: 'from-[#10B981] to-[#14B8A6]',
  Analitika: 'from-[#F59E0B] to-[#F97316]',
  Avtomatlashtirish: 'from-[#06B6D4] to-[#3B82F6]',
};

export function SlidesView({ data, onGoExplore, onGoCalculator }: SlidesViewProps) {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState<'next' | 'prev'>('next');
  const [showNotes, setShowNotes] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);

  const published: CareerTrack[] = data.tracks.filter((t) => t.status === 'published');
  const totalLikes = published.reduce((s, t) => s + t.likes, 0);
  const totalViews = published.reduce((s, t) => s + t.views, 0);
  const totalResources = published.reduce((s, t) => s + t.resources.length, 0);
  const maxSalary = Math.max(1, ...published.map((t) => t.seniorSalaryUSD));

  const goTo = useCallback(
    (nextIdx: number) => {
      const bounded = Math.max(0, Math.min(8, nextIdx));
      if (bounded === index) return;
      setDir(bounded > index ? 'next' : 'prev');
      setIndex(bounded);
    },
    [index]
  );

  const goNext = useCallback(() => goTo(index + 1), [goTo, index]);
  const goPrev = useCallback(() => goTo(index - 1), [goTo, index]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'Escape' && fullscreen) {
        setFullscreen(false);
      } else if (e.key === 'Home') {
        goTo(0);
      } else if (e.key === 'End') {
        goTo(8);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goNext, goPrev, goTo, fullscreen]);

  const animClass = dir === 'next' ? 'animate-slide-next' : 'animate-slide-prev';

  const renderSlide = (slideIdx: number) => {
    switch (slideIdx) {
      case 0:
        return (
          <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[#1E3A5F] bg-gradient-to-br from-[#060912] via-[#0B1E47] to-[#0B4F6C] text-white flex flex-col justify-between p-7 sm:p-12">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#38BDF8]/20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-[#6366F1]/25 blur-3xl" />

            <div className="relative flex items-center justify-between text-xs text-white/75">
              <span className="font-semibold text-[#7DD3FC]">Taqdimot · 01 / 09</span>
              <span>{data.settings.brandName} Platformasi</span>
            </div>

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center my-auto py-6">
              <div className="lg:col-span-7">
                <h2 className="font-display text-4xl sm:text-5xl lg:text-[3.7rem] font-bold leading-[1.06] tracking-tight text-white">
                  {data.settings.brandName} — zamonaviy kasblar platformasi
                </h2>
                <p className="mt-4 max-w-xl text-base sm:text-lg leading-relaxed text-sky-100/90">
                  Yoshlar va mutaxassislar uchun talabgir raqamli ko‘nikmalar, yo‘l xaritalari, bepul manbalar va daromad kalkulyatori.
                </p>
                <div className="mt-6 flex flex-wrap gap-6 text-sm text-sky-100">
                  <span>{published.length} ta yo‘nalish</span>
                  <span aria-hidden="true">·</span>
                  <span>{totalResources} ta bepul manba</span>
                  <span aria-hidden="true">·</span>
                  <span>{fmtNum(totalLikes)} ta layk</span>
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="aspect-[16/10] overflow-hidden rounded-2xl border border-white/20 shadow-2xl animate-float-gentle">
                  <ImageWithFallback
                    src={HERO_STUDIO_IMAGE}
                    alt="Kelajak platformasi"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-between text-xs text-white/65 border-t border-white/15 pt-4">
              <span>Bugungi zamonga mos yechim</span>
              <span className="font-mono">2026</span>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="relative h-full w-full overflow-hidden rounded-2xl border border-amber-500/25 bg-gradient-to-br from-[#110C06] via-[#2B1907] to-[#5C290B] text-white flex flex-col justify-between p-7 sm:p-12">
            <div className="pointer-events-none absolute right-0 top-0 h-80 w-80 rounded-full bg-[#F59E0B]/18 blur-3xl" />

            <div className="relative flex items-center justify-between text-xs text-amber-200/80">
              <span className="font-semibold">Muammo · 02 / 09</span>
              <span>{data.settings.brandName}</span>
            </div>

            <div className="relative my-auto py-6">
              <h2 className="font-display text-3xl sm:text-5xl font-bold leading-tight text-white max-w-3xl">
                Nega bugun yangi zamonaviy ko‘nikma o‘rganish zarur?
              </h2>

              <div className="mt-9 grid gap-5 sm:grid-cols-3">
                {[
                  {
                    num: '01.',
                    title: 'Zamon tez o‘zgarmoqda',
                    desc: 'Oddiy va takroriy ishlar avtomatlashmoqda. Raqamli kasblarga esa talab har yili o‘smoqda.',
                  },
                  {
                    num: '02.',
                    title: 'Bilimlar juda tarqoq',
                    desc: 'Yangi boshlovchilar nima o‘rganishni, qaysi tartibda boshlashni va ishonchli bepul manbani topa olmaydi.',
                  },
                  {
                    num: '03.',
                    title: 'Masofaviy ish imkoni',
                    desc: 'Zamonaviy ko‘nikma bilan istalgan shahardan turib dunyo kompaniyalarida yuqori daromad topish mumkin.',
                  },
                ].map((item) => (
                  <div
                    key={item.num}
                    className="rounded-2xl border border-amber-200/20 bg-white/6 p-6 backdrop-blur-sm"
                  >
                    <span className="font-mono text-sm font-semibold text-[#FCD34D]">
                      {item.num}
                    </span>
                    <h3 className="mt-3 font-display text-xl font-semibold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-amber-50/85">
                      {item.desc}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative border-t border-white/15 pt-4 text-xs text-amber-200/70">
              Muammoni hal qilish uchun aniq va tushunarli platforma kerak
            </div>
          </div>
        );

      case 2:
        return (
          <div className="relative h-full w-full overflow-hidden rounded-2xl border border-cyan-500/25 bg-gradient-to-br from-[#041820] via-[#0B3D54] to-[#173B8F] text-white flex flex-col justify-between p-7 sm:p-12">
            <div className="relative flex items-center justify-between text-xs text-cyan-100/80">
              <span className="font-semibold">Yechim · 03 / 09</span>
              <span>{data.settings.brandName}</span>
            </div>

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center my-auto py-6">
              <div className="lg:col-span-6 space-y-5">
                <h2 className="font-display text-3xl sm:text-5xl font-bold leading-tight text-white">
                  «Kelajak» bitta platformada nima beradi?
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 pt-2">
                  {[
                    { icon: Compass, title: 'Aniq yo‘nalish', desc: 'Eng talabgir kasblarning tayyor ro‘yxati.' },
                    { icon: Check, title: 'Yo‘l xaritasi', desc: 'Qadam-baqadam bajarish va foiz hisobi.' },
                    { icon: Calculator, title: 'Kalkulyator', desc: 'O‘rganish muddati va daromad taxmini.' },
                    { icon: Globe, title: 'Bepul manbalar', desc: 'Tekshirilgan rasmiy qo‘llanma havolalari.' },
                  ].map((f) => {
                    const Icon = f.icon;
                    return (
                      <div key={f.title} className="rounded-xl border border-white/15 bg-white/8 p-4 backdrop-blur-sm">
                        <Icon className="h-5 w-5 text-[#67E8F9]" />
                        <h3 className="mt-2.5 font-display text-base font-semibold text-white">
                          {f.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-cyan-50/85">
                          {f.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-white/20 shadow-2xl">
                  <ImageWithFallback
                    src={TECH_GALLERY[0].url}
                    alt="Dasturlash muhiti"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="relative border-t border-white/15 pt-4 text-xs text-cyan-100/75">
              Ortiqcha reklamasiz, sodda va foydali tuzilma
            </div>
          </div>
        );

      case 3:
        return (
          <div className="relative h-full w-full overflow-hidden rounded-2xl border border-violet-500/25 bg-gradient-to-br from-[#0F0B1E] via-[#1C123B] to-[#0D1A36] text-white flex flex-col justify-between p-7 sm:p-12">
            <div className="pointer-events-none absolute -top-20 right-0 h-72 w-72 rounded-full bg-[#A855F7]/20 blur-3xl" />

            <div className="relative flex items-center justify-between text-xs text-violet-200/80">
              <span className="font-semibold text-[#C084FC]">Asosiy yo‘nalishlar · 04 / 09</span>
              <span>{data.settings.brandName}</span>
            </div>

            <div className="relative my-auto py-5">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                Platformadagi talabgir zamonaviy kasblar
              </h2>
              <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {published.slice(0, 6).map((t) => (
                  <div
                    key={t.id}
                    className="overflow-hidden rounded-xl border border-white/12 bg-[#131126]/85"
                  >
                    <div className={`h-1.5 bg-gradient-to-r ${CAT_BAR_COLOR[t.category]}`} />
                    <div className="p-4">
                      <p className="text-xs font-semibold text-violet-200/80">{t.category}</p>
                      <h3 className="mt-1 font-display text-base font-bold text-white line-clamp-1">
                        {t.title}
                      </h3>
                      <div className="mt-3 flex items-center justify-between text-xs font-mono tabular-nums text-slate-300">
                        <span>{t.monthsToReady} oy</span>
                        <span className="text-[#38BDF8] font-semibold">
                          ${t.juniorSalaryUSD}–${t.seniorSalaryUSD}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative border-t border-white/15 pt-4 text-xs text-violet-200/75">
              Admin panelidan istalgan payt yangi yo‘nalish qo‘shish mumkin
            </div>
          </div>
        );

      case 4:
        return (
          <div className="relative h-full w-full overflow-hidden rounded-2xl border border-emerald-500/25 bg-gradient-to-br from-[#021C16] via-[#064333] to-[#0B6660] text-white flex flex-col justify-between p-7 sm:p-12">
            <div className="relative flex items-center justify-between text-xs text-emerald-100/80">
              <span className="font-semibold">Yo‘l xaritasi · 05 / 09</span>
              <span>{data.settings.brandName}</span>
            </div>

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center my-auto py-6">
              <div className="lg:col-span-6">
                <h2 className="font-display text-3xl sm:text-5xl font-bold leading-tight text-white">
                  Bosqichma-bosqich interaktiv o‘rganish
                </h2>
                <ol className="mt-6 space-y-3">
                  {[
                    { step: '1', label: 'Asosiy nazariya va tushunchalar', done: true },
                    { step: '2', label: 'Kerakli dasturlar bilan amaliy mashq', done: true },
                    { step: '3', label: 'Birinchi real mini-loyiha yaratish', done: true },
                    { step: '4', label: 'Portfolio va GitHub sahifasini to‘ldirish', done: false },
                    { step: '5', label: 'Ilk ish yoki frilans buyurtmaga chiqish', done: false },
                  ].map((s) => (
                    <li
                      key={s.step}
                      className="flex items-center gap-3 rounded-xl border border-white/15 bg-white/8 px-4 py-2.5 text-sm"
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-bold ${
                          s.done ? 'bg-[#34D399] text-[#022C22]' : 'bg-white/15 text-white'
                        }`}
                      >
                        {s.done ? <Check className="h-3.5 w-3.5" strokeWidth={2.8} /> : s.step}
                      </span>
                      <span className={s.done ? 'text-emerald-100 line-through opacity-85' : 'text-white font-medium'}>
                        {s.label}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>
              <div className="lg:col-span-6">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-white/20 shadow-2xl">
                  <ImageWithFallback
                    src={TECH_GALLERY[1].url}
                    alt="Dizayn va rejalashtirish"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-between border-t border-white/15 pt-4 text-xs text-emerald-100/80">
              <span>Har bir bajarilgan bosqich brauzeringizda saqlanadi</span>
              <span className="font-mono font-semibold text-[#6EE7B7]">60% namuna</span>
            </div>
          </div>
        );

      case 5:
        return (
          <div className="relative h-full w-full overflow-hidden rounded-2xl border border-indigo-500/25 bg-gradient-to-br from-[#0F0D2A] via-[#211E5E] to-[#13327A] text-white flex flex-col justify-between p-7 sm:p-12">
            <div className="relative flex items-center justify-between text-xs text-indigo-100/80">
              <span className="font-semibold">Daromad va vaqt · 06 / 09</span>
              <span>{data.settings.brandName}</span>
            </div>

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center my-auto py-5">
              <div className="lg:col-span-7">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  Oylik daromad salohiyati (real taqqoslama)
                </h2>
                <p className="mt-2 text-sm text-indigo-100/85">
                  1 AQSh dollari = {fmtNum(data.settings.usdToUzs)} so‘m kursi bo‘yicha
                </p>

                <div className="mt-6 space-y-4">
                  {published.slice(0, 5).map((t) => {
                    const seniorPct = Math.round((t.seniorSalaryUSD / maxSalary) * 100);
                    const juniorPct = Math.round((t.juniorSalaryUSD / maxSalary) * 100);
                    return (
                      <div key={t.id}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-white truncate pr-2">{t.title}</span>
                          <span className="font-mono tabular-nums text-[#A5B4FC] shrink-0">
                            ${t.juniorSalaryUSD} – ${t.seniorSalaryUSD} ({fmtUZSFromUSD(t.seniorSalaryUSD, data.settings.usdToUzs)})
                          </span>
                        </div>
                        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-white/15">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#38BDF8] to-[#818CF8]"
                            style={{ width: `${seniorPct}%` }}
                          />
                          <div
                            className="absolute inset-y-0 left-0 rounded-full bg-[#34D399]"
                            style={{ width: `${juniorPct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-white/20 shadow-2xl">
                  <ImageWithFallback
                    src={TECH_GALLERY[3].url}
                    alt="Ma’lumotlar tahlili"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="relative border-t border-white/15 pt-4 text-xs text-indigo-100/80">
              Yashil qism — boshlang‘ich (Junior), ko‘k-binafsha — tajribali (Senior) daraja
            </div>
          </div>
        );

      case 6:
        return (
          <div className="relative h-full w-full overflow-hidden rounded-2xl border border-rose-500/25 bg-gradient-to-br from-[#1B0912] via-[#2B1020] to-[#0D1E36] text-white flex flex-col justify-between p-7 sm:p-12">
            <div className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-[#F43F5E]/18 blur-3xl" />

            <div className="relative flex items-center justify-between text-xs text-rose-200/80">
              <span className="font-semibold text-[#FB7185]">Hamjamiyat · 07 / 09</span>
              <span>{data.settings.brandName}</span>
            </div>

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center my-auto py-6">
              <div className="lg:col-span-6">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  Layk, izoh va shaxsiy reja tizimi
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  Foydalanuvchilar eng foydali kasbga layk bosib ovoz beradi, savol va tajribalarini izohda bo‘lishadi hamda o‘z rejasiga saqlaydi.
                </p>

                <div className="mt-6 grid grid-cols-2 gap-4">
                  {[
                    { icon: Heart, label: 'Jami layklar', value: fmtNum(totalLikes), color: 'text-[#FB7185] bg-[#3F1420]' },
                    { icon: MessageSquare, label: 'Izohlar', value: fmtNum(data.comments.length), color: 'text-[#60A5FA] bg-[#102142]' },
                    { icon: TrendingUp, label: 'Ko‘rishlar', value: fmtNum(totalViews), color: 'text-[#34D399] bg-[#0B2E24]' },
                    { icon: Bookmark, label: 'Saqlangan', value: fmtNum(data.savedTrackIds.length), color: 'text-[#C084FC] bg-[#281640]' },
                  ].map((s) => {
                    const Icon = s.icon;
                    return (
                      <div key={s.label} className="rounded-xl border border-white/12 bg-white/6 p-4">
                        <span className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ${s.color}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-white">
                          {s.value}
                        </p>
                        <p className="text-xs text-slate-300">{s.label}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-6">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-white/15 shadow-xl">
                  <ImageWithFallback
                    src={TECH_GALLERY[2].url}
                    alt="Kiberxavfsizlik va ishonch"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="relative border-t border-white/15 pt-4 text-xs text-rose-200/75">
              Saytdagi barcha raqamlar jonli tarzda yangilanadi
            </div>
          </div>
        );

      case 7:
        return (
          <div className="relative h-full w-full overflow-hidden rounded-2xl border border-[#243044] bg-gradient-to-br from-[#090C12] via-[#121824] to-[#0B1220] text-white flex flex-col justify-between p-7 sm:p-12">
            <div className="relative flex items-center justify-between text-xs text-slate-300">
              <span className="font-semibold text-[#38BDF8]">Boshqaruv · 08 / 09</span>
              <span>{data.settings.brandName}</span>
            </div>

            <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center my-auto py-6">
              <div className="lg:col-span-7">
                <h2 className="font-display text-3xl sm:text-4xl font-bold text-white">
                  To‘liq Admin paneli va xavfsiz boshqaruv
                </h2>
                <div className="mt-6 grid gap-3 sm:grid-cols-2">
                  {[
                    { icon: LayoutDashboard, title: 'Statistika va diagramma', desc: 'Eng ko‘p layk olgan kasblar va jonli ko‘rsatkichlar.' },
                    { icon: Inbox, title: 'Moderatsiya navbati', desc: 'Yuborilgan yangi takliflarni bir tugmada tasdiqlash.' },
                    { icon: ShieldCheck, title: 'Parol bilan himoya', desc: 'Admin kirish parolini istalgan payt o‘zgartirish.' },
                    { icon: MessageSquare, title: 'Izohlar va JSON zaxira', desc: 'Nazorat qilish hamda ma’lumotlarni eksport/import.' },
                  ].map((m) => {
                    const Icon = m.icon;
                    return (
                      <div key={m.title} className="rounded-xl border border-[#243044] bg-[#141B29]/90 p-4">
                        <Icon className="h-5 w-5 text-[#38BDF8]" />
                        <h3 className="mt-2 font-display text-base font-semibold text-white">
                          {m.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-300 leading-relaxed">
                          {m.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="lg:col-span-5">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#243044] shadow-2xl">
                  <ImageWithFallback
                    src={TECH_GALLERY[4].url}
                    alt="Zamonaviy mobil qurilmalar"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </div>

            <div className="relative flex items-center justify-between border-t border-[#243044] pt-4 text-xs text-slate-400">
              <span>Admin kirish kodi: Sozlamalar bo‘limida boshqariladi</span>
              <span className="font-mono text-[#7DD3FC]">kelajak2026</span>
            </div>
          </div>
        );

      default:
        return (
          <div className="relative h-full w-full overflow-hidden rounded-2xl border border-sky-400/25 bg-gradient-to-br from-[#0F2A75] via-[#1D4ED8] to-[#0E7490] text-white flex flex-col justify-between p-7 sm:p-12 text-center">
            <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 h-72 w-[36rem] rounded-full bg-white/15 blur-3xl" />

            <div className="relative flex items-center justify-between text-xs text-blue-100/85">
              <span className="font-semibold">Xulosa · 09 / 09</span>
              <span>{data.settings.brandName}</span>
            </div>

            <div className="relative my-auto py-8 max-w-2xl mx-auto">
              <h2 className="font-display text-4xl sm:text-6xl font-bold leading-tight text-white">
                Kelajakni bugundan boshlang!
              </h2>
              <p className="mt-4 text-base sm:text-lg leading-relaxed text-blue-50/90">
                Bugun bitta foydali ko‘nikmani tanlang, rejangizga saqlang va har kuni kichik qadam bilan oldinga yuring.
              </p>

              <div className="mt-8 flex flex-wrap justify-center gap-3 no-print">
                <button
                  type="button"
                  onClick={() => {
                    setFullscreen(false);
                    onGoExplore();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-[#0F2A75] shadow-lg hover:bg-blue-50 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <span>Kasblarni ko‘rish</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFullscreen(false);
                    onGoCalculator();
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/35 bg-white/12 px-6 py-3 text-sm font-semibold text-white hover:bg-white/20 backdrop-blur-sm transition-colors cursor-pointer"
                >
                  <Calculator className="h-4 w-4" />
                  <span>Kalkulyatorni ochish</span>
                </button>
              </div>
            </div>

            <div className="relative border-t border-white/20 pt-4 text-xs text-blue-100/80">
              E’tiboringiz uchun katta rahmat! · {data.settings.brandName}
            </div>
          </div>
        );
    }
  };

  return (
    <section
      className={
        fullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-[#050608] p-4 sm:p-6'
          : 'min-h-screen flex flex-col bg-[#050608]'
      }
    >
      {/* Standalone Presentation Top Bar */}
      {!fullscreen && (
        <div className="no-print sticky top-0 z-30 border-b border-[#1A2232] bg-[#050608]/92 backdrop-blur-md">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={onGoExplore}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#242E42] bg-[#0E1117] px-3 py-1.5 text-xs font-semibold text-[#E2E8F0] hover:border-[#38BDF8]/60 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>Saytga qaytish</span>
              </button>
              <span aria-hidden="true" className="hidden sm:inline text-[#334155]">·</span>
              <span className="hidden sm:inline font-display text-sm font-bold text-[#F8FAFC] truncate">
                {data.settings.brandName} taqdimoti
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden md:inline font-mono text-xs font-medium text-[#94A3B8] tabular-nums mr-1">
                {index + 1} / 9
              </span>
              <button
                type="button"
                onClick={() => setShowNotes((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  showNotes
                    ? 'border-[#2563EB] bg-[#102142] text-[#7DD3FC]'
                    : 'border-[#252E42] bg-[#0E1117] text-[#CBD5E1] hover:bg-[#161C28]'
                }`}
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Nutq matni</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#252E42] bg-[#0E1117] px-3 py-1.5 text-xs font-semibold text-[#CBD5E1] hover:bg-[#161C28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">PDF / Chop etish</span>
              </button>

              <button
                type="button"
                onClick={() => setFullscreen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-3 py-1.5 text-xs font-semibold text-white hover:from-[#3B82F6] hover:to-[#06B6D4] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">To‘liq ekran</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {fullscreen && (
        <div className="no-print flex items-center justify-between gap-3 mb-4 text-[#F8FAFC]">
          <p className="font-mono text-xs font-semibold text-[#7DD3FC] tabular-nums">
            {data.settings.brandName} · Slayd {index + 1} / 9
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowNotes((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                showNotes
                  ? 'border-[#2563EB] bg-[#102142] text-[#7DD3FC]'
                  : 'border-[#252E42] bg-[#0E1117] text-[#CBD5E1]'
              }`}
            >
              <Volume2 className="h-3.5 w-3.5" />
              <span>Nutq matni</span>
            </button>
            <button
              type="button"
              onClick={() => setFullscreen(false)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E293B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#334155] cursor-pointer"
            >
              <Minimize2 className="h-3.5 w-3.5" />
              <span>Kichraytirish</span>
            </button>
          </div>
        </div>
      )}

      <div
        className={
          fullscreen
            ? 'flex-1 flex flex-col min-h-0'
            : 'mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center px-4 py-7 sm:px-6 lg:px-8'
        }
      >

      <div
        className={`relative w-full ${
          fullscreen ? 'flex-1 min-h-0' : 'min-h-[460px] lg:aspect-[16/9]'
        }`}
      >
        <div key={index} className={`h-full w-full ${animClass}`}>
          {renderSlide(index)}
        </div>
      </div>

      <div className="no-print mt-5 flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={goPrev}
          disabled={index === 0}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#252E42] bg-[#0E1117] px-4 py-2 text-sm font-semibold text-[#F8FAFC] hover:bg-[#161C28] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Oldingi</span>
        </button>

        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1">
          {SLIDE_META.map((s, idx) => {
            const active = idx === index;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => goTo(idx)}
                title={`${s.num}. ${s.label}`}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? `${s.color} text-white shadow-sm`
                    : 'bg-[#0E1117] border border-[#1E2534] text-[#94A3B8] hover:border-[#38BDF8]/60 hover:text-[#F8FAFC]'
                }`}
              >
                <span className="font-mono tabular-nums">{s.num}</span>
                {active && <span className="hidden sm:inline">{s.label}</span>}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={goNext}
          disabled={index === 8}
          className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-4 py-2 text-sm font-semibold text-white hover:from-[#3B82F6] hover:to-[#06B6D4] transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
        >
          <span>Keyingi</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {showNotes && (
        <div className="no-print mt-4 rounded-xl border border-[#1E2534] bg-[#0E1117] p-4 sm:p-5 text-[#CBD5E1]">
          <p className="text-xs font-semibold mb-1 text-[#38BDF8]">
            Gapirib berish uchun nutq matni (Slayd {index + 1})
          </p>
          <p className="text-sm leading-relaxed">{SPEAKER_NOTES[index]}</p>
        </div>
      )}

      {/* Hidden Print-All Layout so PDF export outputs all 9 slides */}
      <div className="hidden print:block space-y-6 mt-8">
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((sIdx) => (
          <div key={sIdx} className="print-slide-break aspect-[16/9] w-full">
            {renderSlide(sIdx)}
          </div>
        ))}
      </div>
      </div>
    </section>
  );
}
