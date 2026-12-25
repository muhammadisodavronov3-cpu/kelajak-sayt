import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { CareerTrack, SKILL_CATEGORIES, SkillCategory } from '../types';
import { TECH_GALLERY } from '../data/seedData';
import { ImageWithFallback } from './ImageWithFallback';

interface SubmitTrackModalProps {
  open: boolean;
  requireModeration: boolean;
  onClose: () => void;
  onSubmit: (
    payload: Omit<CareerTrack, 'id' | 'likes' | 'views' | 'status' | 'featured' | 'createdAt'>
  ) => void;
}

export function SubmitTrackModal({
  open,
  requireModeration,
  onClose,
  onSubmit,
}: SubmitTrackModalProps) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [category, setCategory] = useState<SkillCategory>('Dasturlash');
  const [monthsToReady, setMonthsToReady] = useState('5');
  const [weeklyHours, setWeeklyHours] = useState('12');
  const [juniorSalaryUSD, setJuniorSalaryUSD] = useState('500');
  const [seniorSalaryUSD, setSeniorSalaryUSD] = useState('2200');
  const [summary, setSummary] = useState('');
  const [roadmapRaw, setRoadmapRaw] = useState('');
  const [resourceName, setResourceName] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');
  const [imageUrl, setImageUrl] = useState(TECH_GALLERY[0].url);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const roadmap = roadmapRaw
      .split(/\n+/)
      .map((s) => s.trim())
      .filter(Boolean);

    if (!title.trim() || !author.trim() || !summary.trim() || roadmap.length === 0) {
      setError('Sarlavha, muallif, tavsif va kamida 1 ta o‘rganish bosqichini kiriting.');
      return;
    }

    const resources =
      resourceName.trim() && resourceUrl.trim()
        ? [{ name: resourceName.trim(), note: 'Tavsiya etilgan manba', url: resourceUrl.trim() }]
        : [];

    onSubmit({
      title: title.trim(),
      author: author.trim(),
      category,
      monthsToReady: Math.max(1, Number(monthsToReady) || 4),
      weeklyHours: Math.max(2, Number(weeklyHours) || 10),
      juniorSalaryUSD: Math.max(150, Number(juniorSalaryUSD) || 400),
      seniorSalaryUSD: Math.max(400, Number(seniorSalaryUSD) || 1800),
      remoteFriendly: true,
      demandLevel: 'Yuqori',
      summary: summary.trim(),
      roadmap,
      resources,
      imageUrl,
    });

    setTitle('');
    setAuthor('');
    setSummary('');
    setRoadmapRaw('');
    setResourceName('');
    setResourceUrl('');
    setError('');
    onClose();
  };

  const inputCls =
    'w-full rounded-lg border border-[#283246] bg-[#141923] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none';

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 px-3 py-6 sm:px-6 sm:py-10 backdrop-blur-xs animate-fade-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-2xl rounded-2xl border border-[#1E2636] bg-[#0B0E14] text-[#F8FAFC] shadow-2xl animate-pop-modal my-auto overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#1E2636] px-6 py-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
              Yangi yo‘nalish qo‘shish
            </h2>
            <p className="mt-0.5 text-xs text-[#94A3B8]">
              {requireModeration
                ? 'Taklifingiz admin tekshirganidan keyin umumiy ro‘yxatga chiqadi.'
                : 'Taklifingiz darhol asosiy sahifada chop etiladi.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#171D29] hover:text-[#F8FAFC] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1] mb-1">Ismingiz</label>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Masalan, Jasurbek"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1] mb-1">Bo‘lim</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as SkillCategory)}
                className={`${inputCls} cursor-pointer`}
              >
                {SKILL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CBD5E1] mb-1">Yo‘nalish nomi</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Masalan, Video montaj va Motion dizayn"
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CBD5E1] mb-1">Qisqa tavsif</label>
            <input
              type="text"
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Nima uchun bu kasb bugun dolzarb?"
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1] mb-1">Muddat (oy)</label>
              <input
                type="number"
                value={monthsToReady}
                onChange={(e) => setMonthsToReady(e.target.value)}
                min={1}
                className="w-full rounded-lg border border-[#283246] bg-[#141923] px-3 py-2 font-mono text-sm text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1] mb-1">Haftasiga soat</label>
              <input
                type="number"
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(e.target.value)}
                min={2}
                className="w-full rounded-lg border border-[#283246] bg-[#141923] px-3 py-2 font-mono text-sm text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1] mb-1">Junior ($)</label>
              <input
                type="number"
                value={juniorSalaryUSD}
                onChange={(e) => setJuniorSalaryUSD(e.target.value)}
                className="w-full rounded-lg border border-[#283246] bg-[#141923] px-3 py-2 font-mono text-sm text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#CBD5E1] mb-1">Senior ($)</label>
              <input
                type="number"
                value={seniorSalaryUSD}
                onChange={(e) => setSeniorSalaryUSD(e.target.value)}
                className="w-full rounded-lg border border-[#283246] bg-[#141923] px-3 py-2 font-mono text-sm text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CBD5E1] mb-1">
              O‘rganish bosqichlari (har biri yangi qatorda)
            </label>
            <textarea
              rows={4}
              value={roadmapRaw}
              onChange={(e) => setRoadmapRaw(e.target.value)}
              placeholder={'Asosiy dasturlarni o‘rganish\nBirinchi amaliy loyiha\nPortfolio tayyorlash'}
              className={inputCls}
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              value={resourceName}
              onChange={(e) => setResourceName(e.target.value)}
              placeholder="Bepul resurs nomi (ixtiyoriy)"
              className={inputCls}
            />
            <input
              type="url"
              value={resourceUrl}
              onChange={(e) => setResourceUrl(e.target.value)}
              placeholder="https://..."
              className={inputCls}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#CBD5E1] mb-2">Rasmni tanlang</label>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {TECH_GALLERY.map((g) => (
                <button
                  key={g.url}
                  type="button"
                  onClick={() => setImageUrl(g.url)}
                  className={`aspect-[4/3] overflow-hidden rounded-lg border-2 cursor-pointer ${
                    imageUrl === g.url ? 'border-[#38BDF8]' : 'border-transparent opacity-75 hover:opacity-100'
                  }`}
                >
                  <ImageWithFallback src={g.url} alt={g.label} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {error && <p className="text-xs font-medium text-[#FB7185]">{error}</p>}

          <div className="flex justify-end gap-3 border-t border-[#1E2636] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-[#283246] px-4 py-2 text-sm font-medium text-[#CBD5E1] hover:bg-[#171D29] cursor-pointer"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              className="rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-5 py-2 text-sm font-semibold text-white hover:from-[#3B82F6] hover:to-[#06B6D4] cursor-pointer"
            >
              Yuborish
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
