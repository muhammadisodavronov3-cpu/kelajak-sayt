import { useState } from 'react';
import { Bookmark, Clock, Heart, MessageSquare } from 'lucide-react';
import { CareerTrack, SkillCategory } from '../types';
import { fmtNum } from '../utils/storage';
import { ImageWithFallback } from './ImageWithFallback';

interface TrackCardProps {
  track: CareerTrack;
  commentCount: number;
  completedCount: number;
  isLiked: boolean;
  isSaved: boolean;
  index: number;
  onOpen: (id: string) => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
}

const CATEGORY_COLOR: Record<SkillCategory, { text: string; bar: string; hoverBorder: string; accentLine: string }> = {
  Dasturlash: {
    text: 'text-[#60A5FA]',
    bar: 'bg-gradient-to-r from-[#3B82F6] to-[#22D3EE]',
    hoverBorder: 'hover:border-[#3B82F6]/60',
    accentLine: 'bg-gradient-to-r from-[#3B82F6] to-[#22D3EE]',
  },
  Dizayn: {
    text: 'text-[#C084FC]',
    bar: 'bg-gradient-to-r from-[#A855F7] to-[#EC4899]',
    hoverBorder: 'hover:border-[#A855F7]/60',
    accentLine: 'bg-gradient-to-r from-[#A855F7] to-[#EC4899]',
  },
  Xavfsizlik: {
    text: 'text-[#34D399]',
    bar: 'bg-gradient-to-r from-[#10B981] to-[#14B8A6]',
    hoverBorder: 'hover:border-[#10B981]/60',
    accentLine: 'bg-gradient-to-r from-[#10B981] to-[#14B8A6]',
  },
  Analitika: {
    text: 'text-[#FBBF24]',
    bar: 'bg-gradient-to-r from-[#F59E0B] to-[#F97316]',
    hoverBorder: 'hover:border-[#F59E0B]/60',
    accentLine: 'bg-gradient-to-r from-[#F59E0B] to-[#F97316]',
  },
  Avtomatlashtirish: {
    text: 'text-[#22D3EE]',
    bar: 'bg-gradient-to-r from-[#06B6D4] to-[#3B82F6]',
    hoverBorder: 'hover:border-[#06B6D4]/60',
    accentLine: 'bg-gradient-to-r from-[#06B6D4] to-[#3B82F6]',
  },
};

export function TrackCard({
  track,
  commentCount,
  completedCount,
  isLiked,
  isSaved,
  index,
  onOpen,
  onToggleLike,
  onToggleSave,
}: TrackCardProps) {
  const [burstKey, setBurstKey] = useState(0);
  const palette = CATEGORY_COLOR[track.category];
  const progress =
    track.roadmap.length > 0
      ? Math.round((completedCount / track.roadmap.length) * 100)
      : 0;

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isLiked) setBurstKey((k) => k + 1);
    onToggleLike(track.id);
  };

  return (
    <article
      className={`group skill-card animate-rise-fade flex flex-col overflow-hidden rounded-2xl border border-[#1E2534] bg-[#0E1117] hover:bg-[#121620] hover:shadow-[0_24px_48px_-24px_rgba(0,0,0,0.85)] ${palette.hoverBorder}`}
      style={{ animationDelay: `${Math.min(index * 60, 360)}ms` }}
    >
      <div className={`h-1 w-full ${palette.accentLine}`} aria-hidden="true" />
      <button
        type="button"
        onClick={() => onOpen(track.id)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#161B26] text-left cursor-pointer"
        aria-label={`${track.title} yo‘nalishini ko‘rish`}
      >
        <ImageWithFallback
          src={track.imageUrl}
          alt={track.title}
          fallbackTitle={track.title}
          className="skill-img h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0E1117]/80 to-transparent"
        />
      </button>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
          <span className={`font-semibold ${palette.text}`}>{track.category}</span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1 tabular-nums">
            <Clock className="h-3.5 w-3.5" />
            {track.monthsToReady} oy
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-mono font-medium tabular-nums text-[#F1F5F9]">
            ${track.juniorSalaryUSD}–${track.seniorSalaryUSD}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpen(track.id)}
          className="mt-2.5 text-left cursor-pointer"
        >
          <h3 className="font-display text-[1.22rem] font-semibold leading-snug text-[#F8FAFC] transition-colors group-hover:text-[#60A5FA]">
            {track.title}
          </h3>
        </button>

        <p className="mt-2 text-sm leading-relaxed text-[#94A3B8] line-clamp-2">
          {track.summary}
        </p>

        {progress > 0 && (
          <div className="mt-4">
            <div className={`flex items-center justify-between text-[11px] font-semibold mb-1 tabular-nums ${palette.text}`}>
              <span>Sizning jarayoningiz</span>
              <span>{progress}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1E2636]">
              <div
                className={`h-full rounded-full transition-all duration-300 ${palette.bar}`}
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        <div className="mt-auto pt-4 flex items-center justify-between gap-2 border-t border-[#1C2333]">
          <span className="text-xs text-[#8B9BB4] truncate">{track.demandLevel} talab</span>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleLike}
              aria-pressed={isLiked}
              aria-label={isLiked ? 'Laykni olish' : 'Layk bosish'}
              className={`relative inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold tabular-nums transition-colors cursor-pointer ${
                isLiked
                  ? 'bg-[#3F1420] text-[#FB7185]'
                  : 'text-[#94A3B8] hover:bg-[#19202F] hover:text-[#F8FAFC]'
              }`}
            >
              {burstKey > 0 && isLiked && (
                <span
                  key={burstKey}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 h-5 w-5 rounded-full border border-[#FB7185] animate-ripple-ring"
                />
              )}
              <Heart
                className={`h-4 w-4 ${
                  isLiked ? 'fill-[#FB7185] text-[#FB7185] animate-heart-bounce' : ''
                }`}
                strokeWidth={2}
              />
              <span>{fmtNum(track.likes)}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpen(track.id)}
              aria-label="Izohlar"
              className="inline-flex h-9 items-center gap-1 rounded-lg px-2 text-xs font-medium tabular-nums text-[#94A3B8] hover:bg-[#19202F] hover:text-[#F8FAFC] cursor-pointer"
            >
              <MessageSquare className="h-4 w-4" strokeWidth={1.8} />
              <span>{commentCount}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(track.id);
              }}
              aria-pressed={isSaved}
              aria-label={isSaved ? 'Rejadan olish' : 'Rejaga saqlash'}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#102142] text-[#60A5FA]'
                  : 'text-[#94A3B8] hover:bg-[#19202F] hover:text-[#F8FAFC]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-[#60A5FA]' : ''}`} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
