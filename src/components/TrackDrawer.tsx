import { useEffect, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  Calculator,
  Check,
  Clock,
  Globe,
  Heart,
  MessageSquare,
  Send,
  X,
} from 'lucide-react';
import { CareerTrack, TrackComment } from '../types';
import { fmtDateUz, fmtNum, fmtUZSFromUSD } from '../utils/storage';
import { ImageWithFallback } from './ImageWithFallback';

interface TrackDrawerProps {
  track: CareerTrack | null;
  comments: TrackComment[];
  usdToUzs: number;
  isLiked: boolean;
  isSaved: boolean;
  likedCommentIds: string[];
  completedSteps: number[];
  onClose: () => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onToggleStep: (trackId: string, stepIndex: number) => void;
  onAddComment: (trackId: string, author: string, text: string) => void;
  onToggleCommentLike: (commentId: string) => void;
  onOpenCalculator: (trackId: string) => void;
}

export function TrackDrawer({
  track,
  comments,
  usdToUzs,
  isLiked,
  isSaved,
  likedCommentIds,
  completedSteps,
  onClose,
  onToggleLike,
  onToggleSave,
  onToggleStep,
  onAddComment,
  onToggleCommentLike,
  onOpenCalculator,
}: TrackDrawerProps) {
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [burstKey, setBurstKey] = useState(0);

  useEffect(() => {
    if (!track) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [track, onClose]);

  if (!track) return null;

  const total = track.roadmap.length;
  const done = completedSteps.filter((i) => i >= 0 && i < total).length;
  const pct = total > 0 ? Math.round((done / total) * 100) : 0;

  const handleLike = () => {
    if (!isLiked) setBurstKey((k) => k + 1);
    onToggleLike(track.id);
  };

  const handleComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim() || !text.trim()) {
      setError('Ismingiz va fikringizni kiriting.');
      return;
    }
    setError('');
    onAddComment(track.id, author.trim(), text.trim());
    setText('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-xs animate-fade-overlay"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="track-drawer-title"
    >
      <div
        className="relative flex h-full w-full max-w-2xl flex-col overflow-y-auto border-l border-[#1E2636] bg-[#0B0E14] text-[#F8FAFC] shadow-2xl animate-slide-drawer"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#1E2636] bg-[#0B0E14]/95 px-5 py-3.5 backdrop-blur-md">
          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <span className="font-semibold text-[#38BDF8]">{track.category}</span>
            <span aria-hidden="true">·</span>
            <span>{track.demandLevel} talab</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Yopish"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#171D29] hover:text-[#F8FAFC] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="aspect-[16/9] w-full shrink-0 overflow-hidden bg-[#141923]">
          <ImageWithFallback
            src={track.imageUrl}
            alt={track.title}
            fallbackTitle={track.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div className="px-5 py-7 sm:px-8">
          <h2
            id="track-drawer-title"
            className="font-display text-3xl font-bold leading-tight text-[#F8FAFC]"
          >
            {track.title}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
            {track.summary}
          </p>

          <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-xl border border-[#1E2534] bg-[#10141D] p-4">
            <div>
              <p className="text-[11px] text-[#8B9BB4]">Boshlang‘ich oylik</p>
              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#F8FAFC]">
                ${track.juniorSalaryUSD}+
              </p>
              <p className="text-[11px] text-[#8B9BB4] tabular-nums">
                {fmtUZSFromUSD(track.juniorSalaryUSD, usdToUzs)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#8B9BB4]">Tajribali oylik</p>
              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#34D399]">
                ${track.seniorSalaryUSD}+
              </p>
              <p className="text-[11px] text-[#8B9BB4] tabular-nums">
                {fmtUZSFromUSD(track.seniorSalaryUSD, usdToUzs)}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#8B9BB4]">O‘rganish muddati</p>
              <p className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-[#F8FAFC] inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#38BDF8]" />
                {track.monthsToReady} oy
              </p>
              <p className="text-[11px] text-[#8B9BB4] tabular-nums">
                Haftasiga {track.weeklyHours} soat
              </p>
            </div>
            <div>
              <p className="text-[11px] text-[#8B9BB4]">Ish shakli</p>
              <p className="mt-0.5 text-sm font-semibold text-[#F8FAFC] inline-flex items-center gap-1">
                <Globe className="h-3.5 w-3.5 text-[#60A5FA]" />
                {track.remoteFriendly ? 'Masofaviy' : 'Ofis'}
              </p>
              <p className="text-[11px] text-[#8B9BB4]">Dunyo bo‘ylab</p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleLike}
              className={`relative inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                isLiked
                  ? 'border-[#881337] bg-[#3F1420] text-[#FB7185]'
                  : 'border-[#252E42] bg-[#121722] text-[#CBD5E1] hover:bg-[#19202F]'
              }`}
            >
              {burstKey > 0 && isLiked && (
                <span
                  key={burstKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full border border-[#FB7185] animate-ripple-ring"
                />
              )}
              <Heart
                className={`h-4 w-4 ${isLiked ? 'fill-[#FB7185] text-[#FB7185] animate-heart-bounce' : ''}`}
              />
              <span>{fmtNum(track.likes)} layk</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleSave(track.id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                isSaved
                  ? 'border-[#1E40AF] bg-[#102142] text-[#60A5FA]'
                  : 'border-[#252E42] bg-[#121722] text-[#CBD5E1] hover:bg-[#19202F]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#60A5FA]' : ''}`} />
              <span>{isSaved ? 'Rejaga qo‘shilgan' : 'Rejamga saqlash'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCalculator(track.id);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-3.5 py-2 text-xs font-semibold text-white hover:from-[#3B82F6] hover:to-[#06B6D4] cursor-pointer"
            >
              <Calculator className="h-4 w-4" />
              <span>Muddat va daromadni hisoblash</span>
            </button>
          </div>

          <section className="mt-8">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                Bosqichma-bosqich yo‘l xaritasi
              </h3>
              <span className="font-mono text-xs font-semibold text-[#38BDF8] tabular-nums">
                {done}/{total} ({pct}%)
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#1C2434]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#22D3EE] transition-all duration-300"
                style={{ width: `${pct}%` }}
              />
            </div>

            <ol className="mt-4 space-y-2.5">
              {track.roadmap.map((step, idx) => {
                const checked = completedSteps.includes(idx);
                return (
                  <li key={idx}>
                    <button
                      type="button"
                      onClick={() => onToggleStep(track.id, idx)}
                      className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                        checked
                          ? 'border-[#1D4ED8]/60 bg-[#0F1E3A]'
                          : 'border-[#1E2534] bg-[#10141D] hover:border-[#38BDF8]/50'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-xs font-semibold transition-colors ${
                          checked
                            ? 'bg-[#2563EB] text-white'
                            : 'bg-[#1C2434] text-[#94A3B8]'
                        }`}
                      >
                        {checked ? <Check className="h-3.5 w-3.5" strokeWidth={2.6} /> : idx + 1}
                      </span>
                      <span
                        className={`text-sm leading-relaxed ${
                          checked ? 'line-through text-[#8B9BB4]' : 'text-[#E2E8F0]'
                        }`}
                      >
                        {step}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </section>

          {track.resources.length > 0 && (
            <section className="mt-8">
              <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                Ishonchli bepul resurslar
              </h3>
              <div className="mt-3 divide-y divide-[#1E2534] rounded-xl border border-[#1E2534] bg-[#10141D]">
                {track.resources.map((res) => (
                  <a
                    key={res.name}
                    href={res.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between gap-4 px-4 py-3.5 hover:bg-[#161C28] transition-colors"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F8FAFC]">{res.name}</p>
                      <p className="text-xs text-[#94A3B8]">{res.note}</p>
                    </div>
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-[#38BDF8]" />
                  </a>
                ))}
              </div>
            </section>
          )}

          <section className="mt-9 border-t border-[#1E2534] pt-7">
            <div className="flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-[#38BDF8]" />
              <h3 className="font-display text-xl font-semibold text-[#F8FAFC] tabular-nums">
                Savol va izohlar ({comments.length})
              </h3>
            </div>

            <form onSubmit={handleComment} className="mt-4 space-y-3">
              <div className="grid gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Ismingiz"
                  maxLength={60}
                  className="sm:col-span-1 rounded-lg border border-[#283246] bg-[#141923] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                />
                <input
                  type="text"
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Tajribangiz yoki savolingiz..."
                  maxLength={360}
                  className="sm:col-span-2 rounded-lg border border-[#283246] bg-[#141923] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              {error && <p className="text-xs font-medium text-[#FB7185]">{error}</p>}
              <div className="flex justify-end">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white hover:bg-[#3B82F6] cursor-pointer"
                >
                  <Send className="h-4 w-4" />
                  <span>Yuborish</span>
                </button>
              </div>
            </form>

            <div className="mt-5 divide-y divide-[#1A2130]">
              {comments.length === 0 ? (
                <p className="py-5 text-sm text-[#8B9BB4]">
                  Hali izoh yo‘q. Birinchi bo‘lib savol yoki maslahat qoldiring.
                </p>
              ) : (
                comments.map((cmt) => {
                  const liked = likedCommentIds.includes(cmt.id);
                  return (
                    <div key={cmt.id} className="py-4">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-xs text-[#8B9BB4]">
                          <span className="text-sm font-semibold text-[#F8FAFC]">{cmt.author}</span>
                          <span>·</span>
                          <span>{fmtDateUz(cmt.createdAt)}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleCommentLike(cmt.id)}
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium tabular-nums cursor-pointer ${
                            liked
                              ? 'bg-[#3F1420] text-[#FB7185]'
                              : 'text-[#94A3B8] hover:bg-[#19202F]'
                          }`}
                        >
                          <Heart className={`h-3.5 w-3.5 ${liked ? 'fill-[#FB7185]' : ''}`} />
                          <span>{cmt.likes}</span>
                        </button>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#CBD5E1]">{cmt.text}</p>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
