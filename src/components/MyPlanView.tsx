import { Bookmark } from 'lucide-react';
import { CareerTrack } from '../types';
import { TrackCard } from './TrackCard';

interface MyPlanViewProps {
  savedTracks: CareerTrack[];
  completedSteps: Record<string, number[]>;
  likedTrackIds: string[];
  commentCounts: Record<string, number>;
  onOpen: (id: string) => void;
  onToggleLike: (id: string) => void;
  onToggleSave: (id: string) => void;
  onGoExplore: () => void;
}

export function MyPlanView({
  savedTracks,
  completedSteps,
  likedTrackIds,
  commentCounts,
  onOpen,
  onToggleLike,
  onToggleSave,
  onGoExplore,
}: MyPlanViewProps) {
  const totalSteps = savedTracks.reduce((sum, t) => sum + t.roadmap.length, 0);
  const totalDone = savedTracks.reduce((sum, t) => {
    const done = (completedSteps[t.id] || []).filter((i) => i < t.roadmap.length).length;
    return sum + done;
  }, 0);
  const overallPct = totalSteps > 0 ? Math.round((totalDone / totalSteps) * 100) : 0;

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#38BDF8]">Shaxsiy rivojlanish</p>
          <h1 className="mt-1.5 font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
            Mening rejam ({savedTracks.length})
          </h1>
          <p className="mt-2 text-sm text-[#94A3B8]">
            Saqlab qo‘yilgan yo‘nalishlar va yo‘l xaritasidagi umumiy o‘sishingiz.
          </p>
        </div>

        {savedTracks.length > 0 && (
          <div className="rounded-xl border border-[#1E2534] bg-[#0E1117] px-5 py-3.5 min-w-[230px]">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[#94A3B8]">Umumiy bajarilish</span>
              <span className="font-mono font-semibold text-[#38BDF8] tabular-nums">
                {overallPct}%
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#1C2434]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#22D3EE] transition-all duration-500"
                style={{ width: `${overallPct}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {savedTracks.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[#1E2534] bg-[#0E1117] p-16 text-center">
          <Bookmark className="mx-auto h-9 w-9 text-[#475569]" strokeWidth={1.6} />
          <h2 className="mt-3 font-display text-xl font-semibold text-[#F8FAFC]">
            Hozircha saqlangan yo‘nalishlar yo‘q
          </h2>
          <p className="mt-1.5 text-sm text-[#94A3B8] max-w-md mx-auto">
            Yoqqan kasb kartochkasidagi xatcho‘p belgisini bossangiz, u shaxsiy rejangizga tushadi va rivojlanish foizingiz hisoblab boriladi.
          </p>
          <button
            type="button"
            onClick={onGoExplore}
            className="mt-6 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-5 py-2.5 text-sm font-semibold text-white hover:from-[#3B82F6] hover:to-[#06B6D4] cursor-pointer"
          >
            Yo‘nalishlarni ko‘rish
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {savedTracks.map((track, idx) => (
            <TrackCard
              key={track.id}
              track={track}
              commentCount={commentCounts[track.id] || 0}
              completedCount={(completedSteps[track.id] || []).length}
              isLiked={likedTrackIds.includes(track.id)}
              isSaved={true}
              index={idx}
              onOpen={onOpen}
              onToggleLike={onToggleLike}
              onToggleSave={onToggleSave}
            />
          ))}
        </div>
      )}
    </section>
  );
}
