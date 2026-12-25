import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Calculator, Search } from 'lucide-react';
import {
  ActiveRoute,
  CareerTrack,
  PlatformData,
  PlatformSettings,
  SKILL_CATEGORIES,
  SkillCategory,
  SortKind,
  TrackStatus,
} from './types';
import { HERO_STUDIO_IMAGE, INITIAL_PLATFORM_DATA } from './data/seedData';
import {
  fmtNum,
  loadPlatformData,
  savePlatformData,
  uid,
} from './utils/storage';
import { Header } from './components/Header';
import { TrackCard } from './components/TrackCard';
import { TrackDrawer } from './components/TrackDrawer';
import { SubmitTrackModal } from './components/SubmitTrackModal';
import { CareerCalculatorView } from './components/CareerCalculatorView';
import { MyPlanView } from './components/MyPlanView';
import { AdminPanel } from './components/AdminPanel';
import { SlidesView } from './components/SlidesView';
import { ExploreMoreSections } from './components/ExploreMoreSections';
import { PagePager } from './components/PagePager';
import { ImageWithFallback } from './components/ImageWithFallback';
import { Toast } from './components/Toast';

const HASH_TO_ROUTE: Record<string, ActiveRoute> = {
  '#kasblar': 'explore',
  '#slaydlar': 'slides',
  '#kalkulyator': 'calculator',
  '#rejam': 'plan',
  '#admin': 'admin',
};

const ROUTE_TO_HASH: Record<ActiveRoute, string> = {
  explore: '#kasblar',
  slides: '#slaydlar',
  calculator: '#kalkulyator',
  plan: '#rejam',
  admin: '#admin',
};

function readInitialRoute(): ActiveRoute {
  return HASH_TO_ROUTE[window.location.hash] || 'explore';
}

export default function App() {
  const [data, setData] = useState<PlatformData>(() => loadPlatformData());
  const [route, setRoute] = useState<ActiveRoute>(readInitialRoute);
  const [category, setCategory] = useState<'Barchasi' | SkillCategory>('Barchasi');
  const [sortBy, setSortBy] = useState<SortKind>('popular');
  const [search, setSearch] = useState('');
  const [activeTrackId, setActiveTrackId] = useState<string | null>(null);
  const [calcTrackId, setCalcTrackId] = useState<string | undefined>(undefined);
  const [submitOpen, setSubmitOpen] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastRef = useRef<number | null>(null);

  useEffect(() => {
    savePlatformData(data);
  }, [data]);

  useEffect(() => {
    const onHash = () => {
      const next = HASH_TO_ROUTE[window.location.hash];
      if (next) {
        setRoute(next);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const navigateTo = useCallback((next: ActiveRoute) => {
    setRoute(next);
    const targetHash = ROUTE_TO_HASH[next];
    if (window.location.hash !== targetHash) {
      window.history.pushState(null, '', targetHash);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastRef.current) window.clearTimeout(toastRef.current);
    toastRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const publishedTracks = useMemo(
    () => data.tracks.filter((t) => t.status === 'published'),
    [data.tracks]
  );

  const pendingCount = useMemo(
    () => data.tracks.filter((t) => t.status === 'pending').length,
    [data.tracks]
  );

  const totalLikes = useMemo(
    () => publishedTracks.reduce((sum, t) => sum + t.likes, 0),
    [publishedTracks]
  );

  const totalResources = useMemo(
    () => publishedTracks.reduce((sum, t) => sum + t.resources.length, 0),
    [publishedTracks]
  );

  const filteredTracks = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = publishedTracks.filter((t) => {
      const catOk = category === 'Barchasi' || t.category === category;
      const qOk =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q);
      return catOk && qOk;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'popular') return b.likes - a.likes;
      if (sortBy === 'fastest') return a.monthsToReady - b.monthsToReady;
      return b.seniorSalaryUSD - a.seniorSalaryUSD;
    });
  }, [publishedTracks, category, search, sortBy]);

  const savedTracks = useMemo(
    () => publishedTracks.filter((t) => data.savedTrackIds.includes(t.id)),
    [publishedTracks, data.savedTrackIds]
  );

  const activeTrack = useMemo(
    () => data.tracks.find((t) => t.id === activeTrackId) || null,
    [data.tracks, activeTrackId]
  );

  const activeComments = useMemo(
    () =>
      data.comments
        .filter((c) => c.trackId === activeTrackId)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [data.comments, activeTrackId]
  );

  const commentCounts = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of data.comments) map[c.trackId] = (map[c.trackId] || 0) + 1;
    return map;
  }, [data.comments]);

  const handleOpenTrack = useCallback((id: string) => {
    setActiveTrackId(id);
    setData((prev) => ({
      ...prev,
      tracks: prev.tracks.map((t) => (t.id === id ? { ...t, views: t.views + 1 } : t)),
    }));
  }, []);

  const handleToggleLike = useCallback((id: string) => {
    setData((prev) => {
      const liked = prev.likedTrackIds.includes(id);
      return {
        ...prev,
        likedTrackIds: liked
          ? prev.likedTrackIds.filter((x) => x !== id)
          : [...prev.likedTrackIds, id],
        tracks: prev.tracks.map((t) =>
          t.id === id ? { ...t, likes: Math.max(0, t.likes + (liked ? -1 : 1)) } : t
        ),
      };
    });
  }, []);

  const handleToggleSave = useCallback(
    (id: string) => {
      setData((prev) => {
        const exists = prev.savedTrackIds.includes(id);
        notify(exists ? 'Rejadan olib tashlandi.' : 'Shaxsiy rejangizga saqlandi.');
        return {
          ...prev,
          savedTrackIds: exists
            ? prev.savedTrackIds.filter((x) => x !== id)
            : [...prev.savedTrackIds, id],
        };
      });
    },
    [notify]
  );

  const handleToggleStep = useCallback((trackId: string, stepIndex: number) => {
    setData((prev) => {
      const curr = prev.completedSteps[trackId] || [];
      const next = curr.includes(stepIndex)
        ? curr.filter((x) => x !== stepIndex)
        : [...curr, stepIndex];
      return {
        ...prev,
        completedSteps: { ...prev.completedSteps, [trackId]: next },
      };
    });
  }, []);

  const handleAddComment = useCallback(
    (trackId: string, author: string, text: string) => {
      setData((prev) => ({
        ...prev,
        comments: [
          { id: uid('kc'), trackId, author, text, createdAt: new Date().toISOString(), likes: 0 },
          ...prev.comments,
        ],
      }));
      notify('Fikringiz qo‘shildi.');
    },
    [notify]
  );

  const handleToggleCommentLike = useCallback((commentId: string) => {
    setData((prev) => {
      const liked = prev.likedCommentIds.includes(commentId);
      return {
        ...prev,
        likedCommentIds: liked
          ? prev.likedCommentIds.filter((x) => x !== commentId)
          : [...prev.likedCommentIds, commentId],
        comments: prev.comments.map((c) =>
          c.id === commentId ? { ...c, likes: Math.max(0, c.likes + (liked ? -1 : 1)) } : c
        ),
      };
    });
  }, []);

  const handleSubmitTrack = useCallback(
    (payload: Omit<CareerTrack, 'id' | 'likes' | 'views' | 'status' | 'featured' | 'createdAt'>) => {
      const status: TrackStatus = data.settings.requireModeration ? 'pending' : 'published';
      setData((prev) => ({
        ...prev,
        tracks: [
          {
            ...payload,
            id: uid('trk'),
            likes: 1,
            views: 1,
            status,
            featured: false,
            createdAt: new Date().toISOString(),
          },
          ...prev.tracks,
        ],
      }));
      notify(
        status === 'pending'
          ? 'Yo‘nalish yuborildi. Admin tasdiqlagach chiqadi.'
          : 'Yangi yo‘nalish chop etildi!'
      );
    },
    [data.settings.requireModeration, notify]
  );

  const handleSaveTrackAdmin = useCallback(
    (payload: Omit<CareerTrack, 'id' | 'likes' | 'views' | 'createdAt'> & { id?: string }) => {
      if (payload.id) {
        setData((prev) => ({
          ...prev,
          tracks: prev.tracks.map((t) => (t.id === payload.id ? { ...t, ...payload, id: t.id } : t)),
        }));
        notify('Yo‘nalish yangilandi.');
      } else {
        setData((prev) => ({
          ...prev,
          tracks: [
            { ...payload, id: uid('trk'), likes: 0, views: 0, createdAt: new Date().toISOString() },
            ...prev.tracks,
          ],
        }));
        notify('Yangi yo‘nalish qo‘shildi.');
      }
    },
    [notify]
  );

  const handleOpenCalculator = useCallback(
    (trackId: string) => {
      setCalcTrackId(trackId);
      navigateTo('calculator');
    },
    [navigateTo]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#050608] text-[#F8FAFC]">
      {route !== 'slides' && (
        <Header
          brandName={data.settings.brandName}
          activeRoute={route}
          savedCount={savedTracks.length}
          pendingCount={pendingCount}
          onNavigate={navigateTo}
          onOpenSubmit={() => setSubmitOpen(true)}
        />
      )}

      <main key={route} className="flex-1 animate-page-enter">
        {route === 'explore' && (
          <>
            {/* Dark Obsidian Hero with atmospheric luminous accents */}
            <section className="relative overflow-hidden border-b border-[#161C28] bg-[#050608]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-28 -left-24 h-96 w-96 rounded-full bg-[#2563EB]/20 blur-3xl"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-28 right-0 h-96 w-96 rounded-full bg-[#06B6D4]/16 blur-3xl"
              />
              <div className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
                <div className="grid gap-10 lg:grid-cols-12 lg:items-stretch">
                  <div className="lg:col-span-6 flex flex-col justify-center">
                    <p className="text-xs font-semibold text-[#38BDF8]">
                      Zamonaviy kasblar va raqamli rivojlanish
                    </p>
                    <h1 className="mt-3 font-display text-4xl sm:text-[3.35rem] font-bold leading-[1.08] tracking-tight text-white">
                      {data.settings.heroTitle}
                    </h1>
                    <p className="mt-4 max-w-xl text-base leading-relaxed text-[#94A3B8]">
                      {data.settings.heroSubtitle}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          document.getElementById('katalog')?.scrollIntoView({ behavior: 'smooth' })
                        }
                        className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-[#2563EB]/25 hover:from-[#3B82F6] hover:to-[#06B6D4] active:scale-[0.98] transition-all cursor-pointer"
                      >
                        <span>Yo‘nalishlarni ko‘rish</span>
                        <ArrowRight className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateTo('slides')}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#24324B] bg-[#0E131D] px-5 py-2.5 text-sm font-semibold text-[#7DD3FC] hover:border-[#38BDF8]/60 hover:bg-[#141B29] transition-colors cursor-pointer"
                      >
                        <span>Taqdimot (9 slayd)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => navigateTo('calculator')}
                        className="inline-flex items-center gap-2 rounded-lg border border-[#1E2534] bg-[#0E1117] px-4 py-2.5 text-sm font-semibold text-[#E2E8F0] hover:bg-[#141923] transition-colors cursor-pointer"
                      >
                        <Calculator className="h-4 w-4 text-[#34D399]" />
                        <span>Kalkulyator</span>
                      </button>
                    </div>
                  </div>

                  <div className="lg:col-span-6 overflow-hidden rounded-2xl border border-[#1F2736] bg-[#0E1117] shadow-2xl shadow-black/60 min-h-[260px] lg:min-h-[390px]">
                    <ImageWithFallback
                      src={HERO_STUDIO_IMAGE}
                      alt="Zamonaviy texnologiya ofisi"
                      className="h-full w-full object-cover animate-studio-drift"
                    />
                  </div>
                </div>

                {/* Full-width luminous KPI strip */}
                <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-6 border-t border-[#1A2130] pt-7">
                  {[
                    { label: 'Faol yo‘nalishlar', value: `${publishedTracks.length} ta`, color: 'text-[#60A5FA]' },
                    { label: 'Berilgan layklar', value: fmtNum(totalLikes), color: 'text-[#FB7185]' },
                    { label: 'Bepul manbalar', value: `${totalResources} ta`, color: 'text-[#34D399]' },
                    { label: 'Izoh va tajribalar', value: `${data.comments.length} ta`, color: 'text-[#C084FC]' },
                  ].map((s) => (
                    <div key={s.label}>
                      <p className={`font-mono text-2xl sm:text-3xl font-bold tabular-nums ${s.color}`}>
                        {s.value}
                      </p>
                      <p className="mt-1 text-xs text-[#94A3B8]">{s.label}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Skills Catalog */}
            <section id="katalog" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
                <div>
                  <p className="text-xs font-semibold text-[#60A5FA]">Katalog</p>
                  <h2 className="mt-1 font-display text-3xl sm:text-4xl font-bold text-[#F8FAFC]">
                    Eng talabgir zamonaviy kasblar
                  </h2>
                  <p className="mt-1.5 text-sm text-[#94A3B8]">
                    Yo‘l xaritasini oching, bosqichlarni belgilang va foydali bo‘lganiga layk bosing.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Kasb yoki ko‘nikma qidirish..."
                      className="w-full sm:w-64 rounded-lg border border-[#242E42] bg-[#0E1117] pl-9 pr-3.5 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                    />
                  </div>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortKind)}
                    aria-label="Saralash"
                    className="rounded-lg border border-[#242E42] bg-[#0E1117] px-3.5 py-2 text-sm text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none cursor-pointer"
                  >
                    <option value="popular">Eng ko‘p layk</option>
                    <option value="fastest">Eng tez o‘rganiladigan</option>
                    <option value="salary">Eng yuqori daromad</option>
                  </select>
                </div>
              </div>

              <div className="mt-6 flex items-center gap-1.5 overflow-x-auto pb-1">
                {(['Barchasi', ...SKILL_CATEGORIES] as const).map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setCategory(cat)}
                      className={`rounded-lg px-3.5 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-[#2563EB] to-[#0891B2] text-white'
                          : 'border border-[#1E2534] bg-[#0E1117] text-[#94A3B8] hover:border-[#38BDF8]/50 hover:text-[#F8FAFC]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              {filteredTracks.length === 0 ? (
                <div className="mt-10 rounded-2xl border border-[#1E2534] bg-[#0E1117] p-14 text-center">
                  <p className="font-display text-xl font-semibold text-[#F8FAFC]">
                    Hech narsa topilmadi
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setCategory('Barchasi');
                    }}
                    className="mt-4 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white cursor-pointer"
                  >
                    Filtrlarni tozalash
                  </button>
                </div>
              ) : (
                <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredTracks.map((track, idx) => (
                    <TrackCard
                      key={track.id}
                      track={track}
                      commentCount={commentCounts[track.id] || 0}
                      completedCount={(data.completedSteps[track.id] || []).length}
                      isLiked={data.likedTrackIds.includes(track.id)}
                      isSaved={data.savedTrackIds.includes(track.id)}
                      index={idx}
                      onOpen={handleOpenTrack}
                      onToggleLike={handleToggleLike}
                      onToggleSave={handleToggleSave}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Additional Sections to make the site longer & richer */}
            <ExploreMoreSections
              tracks={publishedTracks}
              comments={data.comments}
              likedCommentIds={data.likedCommentIds}
              usdToUzs={data.settings.usdToUzs}
              onOpenTrack={handleOpenTrack}
              onToggleCommentLike={handleToggleCommentLike}
              onNavigate={navigateTo}
              onOpenSubmit={() => setSubmitOpen(true)}
            />
          </>
        )}

        {route === 'slides' && (
          <SlidesView
            data={data}
            onGoExplore={() => navigateTo('explore')}
            onGoCalculator={() => navigateTo('calculator')}
          />
        )}

        {route === 'calculator' && (
          <CareerCalculatorView
            tracks={publishedTracks}
            usdToUzs={data.settings.usdToUzs}
            initialTrackId={calcTrackId}
          />
        )}

        {route === 'plan' && (
          <MyPlanView
            savedTracks={savedTracks}
            completedSteps={data.completedSteps}
            likedTrackIds={data.likedTrackIds}
            commentCounts={commentCounts}
            onOpen={handleOpenTrack}
            onToggleLike={handleToggleLike}
            onToggleSave={handleToggleSave}
            onGoExplore={() => navigateTo('explore')}
          />
        )}

        {route === 'admin' && (
          <AdminPanel
            data={data}
            isUnlocked={adminUnlocked}
            onUnlock={() => setAdminUnlocked(true)}
            onLock={() => setAdminUnlocked(false)}
            onSaveTrack={handleSaveTrackAdmin}
            onUpdateStatus={(id, status) => {
              setData((prev) => ({
                ...prev,
                tracks: prev.tracks.map((t) => (t.id === id ? { ...t, status } : t)),
              }));
              notify('Yo‘nalish tasdiqlandi va chop etildi.');
            }}
            onToggleFeatured={(id) => {
              setData((prev) => ({
                ...prev,
                tracks: prev.tracks.map((t) => (t.id === id ? { ...t, featured: !t.featured } : t)),
              }));
              notify('Tavsiya holati yangilandi.');
            }}
            onDeleteTrack={(id) => {
              setData((prev) => ({
                ...prev,
                tracks: prev.tracks.filter((t) => t.id !== id),
                comments: prev.comments.filter((c) => c.trackId !== id),
                likedTrackIds: prev.likedTrackIds.filter((x) => x !== id),
                savedTrackIds: prev.savedTrackIds.filter((x) => x !== id),
              }));
              if (activeTrackId === id) setActiveTrackId(null);
              notify('Yo‘nalish o‘chirildi.');
            }}
            onDeleteComment={(id) => {
              setData((prev) => ({
                ...prev,
                comments: prev.comments.filter((c) => c.id !== id),
              }));
              notify('Izoh o‘chirildi.');
            }}
            onUpdateSettings={(settings: PlatformSettings) => {
              setData((prev) => ({ ...prev, settings }));
              notify('Sozlamalar saqlandi.');
            }}
            onImportData={(imported) => setData(imported)}
            onResetData={() => {
              setData(INITIAL_PLATFORM_DATA);
              notify('Ma’lumotlar boshlang‘ich holatga qaytarildi.');
            }}
            onNotify={notify}
          />
        )}
      </main>

      {route !== 'slides' && (
        <>
          <PagePager activeRoute={route} onNavigate={navigateTo} />

          <footer className="border-t border-[#161C28] bg-[#040507] text-[#94A3B8]">
            <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-4 px-4 py-9 sm:px-6 lg:px-8 text-xs">
              <div className="flex items-center gap-3">
                <span className="font-display text-base font-bold text-white">
                  {data.settings.brandName}
                </span>
                <span aria-hidden="true">·</span>
                <span>Zamonaviy kasblar va raqamli rivojlanish</span>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-5">
                <button type="button" onClick={() => navigateTo('explore')} className="hover:text-white cursor-pointer">
                  Kasblar
                </button>
                <button type="button" onClick={() => navigateTo('slides')} className="hover:text-[#7DD3FC] cursor-pointer">
                  Slaydlar (9)
                </button>
                <button type="button" onClick={() => navigateTo('calculator')} className="hover:text-white cursor-pointer">
                  Kalkulyator
                </button>
                <button type="button" onClick={() => navigateTo('plan')} className="hover:text-white cursor-pointer">
                  Rejam
                </button>
                <button type="button" onClick={() => navigateTo('admin')} className="hover:text-[#7DD3FC] cursor-pointer">
                  Admin
                </button>
              </div>
            </div>
          </footer>
        </>
      )}

      <TrackDrawer
        track={activeTrack}
        comments={activeComments}
        usdToUzs={data.settings.usdToUzs}
        isLiked={activeTrack ? data.likedTrackIds.includes(activeTrack.id) : false}
        isSaved={activeTrack ? data.savedTrackIds.includes(activeTrack.id) : false}
        likedCommentIds={data.likedCommentIds}
        completedSteps={activeTrack ? data.completedSteps[activeTrack.id] || [] : []}
        onClose={() => setActiveTrackId(null)}
        onToggleLike={handleToggleLike}
        onToggleSave={handleToggleSave}
        onToggleStep={handleToggleStep}
        onAddComment={handleAddComment}
        onToggleCommentLike={handleToggleCommentLike}
        onOpenCalculator={handleOpenCalculator}
      />

      <SubmitTrackModal
        open={submitOpen}
        requireModeration={data.settings.requireModeration}
        onClose={() => setSubmitOpen(false)}
        onSubmit={handleSubmitTrack}
      />

      <Toast message={toast} />
    </div>
  );
}
