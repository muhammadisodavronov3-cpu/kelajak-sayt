import { useRef, useState } from 'react';
import {
  Check,
  Compass,
  Download,
  Eye,
  Heart,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageSquare,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  AdminView,
  CareerTrack,
  PlatformData,
  PlatformSettings,
  SKILL_CATEGORIES,
  SkillCategory,
  TrackStatus,
} from '../types';
import { TECH_GALLERY } from '../data/seedData';
import { fmtDateUz, fmtNum } from '../utils/storage';
import { ImageWithFallback } from './ImageWithFallback';

interface AdminPanelProps {
  data: PlatformData;
  isUnlocked: boolean;
  onUnlock: () => void;
  onLock: () => void;
  onSaveTrack: (
    payload: Omit<CareerTrack, 'id' | 'likes' | 'views' | 'createdAt'> & { id?: string }
  ) => void;
  onUpdateStatus: (id: string, status: TrackStatus) => void;
  onToggleFeatured: (id: string) => void;
  onDeleteTrack: (id: string) => void;
  onDeleteComment: (id: string) => void;
  onUpdateSettings: (settings: PlatformSettings) => void;
  onImportData: (jsonData: PlatformData) => void;
  onResetData: () => void;
  onNotify: (msg: string) => void;
}

const STATUS_META: Record<TrackStatus, { label: string; cls: string }> = {
  published: { label: 'Chop etilgan', cls: 'text-[#34D399]' },
  pending: { label: 'Kutilmoqda', cls: 'text-[#FBBF24]' },
  draft: { label: 'Qoralama', cls: 'text-[#94A3B8]' },
};

interface EditorState {
  id?: string;
  title: string;
  summary: string;
  author: string;
  category: SkillCategory;
  monthsToReady: string;
  weeklyHours: string;
  juniorSalaryUSD: string;
  seniorSalaryUSD: string;
  demandLevel: 'Yuqori' | 'Juda yuqori' | 'Barqaror';
  status: TrackStatus;
  featured: boolean;
  roadmapRaw: string;
  imageUrl: string;
}

const EMPTY_EDITOR: EditorState = {
  title: '',
  summary: '',
  author: 'Tahririyat',
  category: 'Dasturlash',
  monthsToReady: '6',
  weeklyHours: '12',
  juniorSalaryUSD: '600',
  seniorSalaryUSD: '2500',
  demandLevel: 'Yuqori',
  status: 'published',
  featured: false,
  roadmapRaw: '',
  imageUrl: TECH_GALLERY[0].url,
};

export function AdminPanel({
  data,
  isUnlocked,
  onUnlock,
  onLock,
  onSaveTrack,
  onUpdateStatus,
  onToggleFeatured,
  onDeleteTrack,
  onDeleteComment,
  onUpdateSettings,
  onImportData,
  onResetData,
  onNotify,
}: AdminPanelProps) {
  const [pin, setPin] = useState('');
  const [pinErr, setPinErr] = useState('');
  const [view, setView] = useState<AdminView>('overview');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | TrackStatus>('all');
  const [commentSearch, setCommentSearch] = useState('');
  const [editorOpen, setEditorOpen] = useState(false);
  const [editor, setEditor] = useState<EditorState>(EMPTY_EDITOR);
  const [editorErr, setEditorErr] = useState('');
  const [confirmDelId, setConfirmDelId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [settingsDraft, setSettingsDraft] = useState<PlatformSettings>(data.settings);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const pending = data.tracks.filter((t) => t.status === 'pending');
  const published = data.tracks.filter((t) => t.status === 'published');
  const totalLikes = data.tracks.reduce((s, t) => s + t.likes, 0);
  const totalViews = data.tracks.reduce((s, t) => s + t.views, 0);

  const inputCls =
    'w-full rounded-lg border border-[#283246] bg-[#141923] px-3.5 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none';

  if (!isUnlocked) {
    return (
      <section className="mx-auto max-w-md px-4 py-20 sm:px-6">
        <div className="rounded-2xl border border-[#1E2534] bg-[#0E1117] p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102142] text-[#38BDF8]">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-5 font-display text-2xl font-bold text-[#F8FAFC]">
            Admin paneliga kirish
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
            Yo‘nalishlarni tahrirlash, moderatsiya, izohlarni nazorat qilish va valyuta kursi / sozlamalarni boshqarish uchun parolni kiriting.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (pin.trim() === data.settings.adminPin) {
                setPinErr('');
                setPin('');
                onUnlock();
              } else {
                setPinErr('Parol noto‘g‘ri.');
              }
            }}
            className="mt-6 space-y-4"
          >
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="Admin paroli"
              autoFocus
              className={`${inputCls} py-2.5`}
            />
            {pinErr && <p className="text-xs font-medium text-[#FB7185]">{pinErr}</p>}
            <button
              type="submit"
              className="w-full rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-4 py-2.5 text-sm font-semibold text-white hover:from-[#3B82F6] hover:to-[#06B6D4] cursor-pointer"
            >
              Kirish
            </button>
          </form>

          <p className="mt-5 border-t border-[#1E2534] pt-4 text-xs text-[#8B9BB4]">
            Standart demo parol: <code className="font-mono font-semibold text-[#38BDF8]">kelajak2026</code>
          </p>
        </div>
      </section>
    );
  }

  const openEdit = (t: CareerTrack) => {
    setEditor({
      id: t.id,
      title: t.title,
      summary: t.summary,
      author: t.author,
      category: t.category,
      monthsToReady: String(t.monthsToReady),
      weeklyHours: String(t.weeklyHours),
      juniorSalaryUSD: String(t.juniorSalaryUSD),
      seniorSalaryUSD: String(t.seniorSalaryUSD),
      demandLevel: t.demandLevel,
      status: t.status,
      featured: t.featured,
      roadmapRaw: t.roadmap.join('\n'),
      imageUrl: t.imageUrl,
    });
    setEditorErr('');
    setEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const roadmap = editor.roadmapRaw.split(/\n+/).map((s) => s.trim()).filter(Boolean);
    if (!editor.title.trim() || !editor.summary.trim() || roadmap.length === 0) {
      setEditorErr('Nom, tavsif va kamida 1 ta bosqichni kiriting.');
      return;
    }
    const existing = editor.id ? data.tracks.find((t) => t.id === editor.id) : undefined;
    onSaveTrack({
      id: editor.id,
      title: editor.title.trim(),
      summary: editor.summary.trim(),
      author: editor.author.trim() || 'Tahririyat',
      category: editor.category,
      monthsToReady: Math.max(1, Number(editor.monthsToReady) || 5),
      weeklyHours: Math.max(2, Number(editor.weeklyHours) || 12),
      juniorSalaryUSD: Math.max(100, Number(editor.juniorSalaryUSD) || 500),
      seniorSalaryUSD: Math.max(300, Number(editor.seniorSalaryUSD) || 2000),
      remoteFriendly: existing?.remoteFriendly ?? true,
      demandLevel: editor.demandLevel,
      status: editor.status,
      featured: editor.featured,
      roadmap,
      resources: existing?.resources ?? [],
      imageUrl: editor.imageUrl,
    });
    setEditorOpen(false);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kelajak-zaxira-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('JSON zaxira nusxa yuklab olindi.');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as PlatformData;
        if (parsed && Array.isArray(parsed.tracks) && Array.isArray(parsed.comments)) {
          onImportData(parsed);
          setSettingsDraft(parsed.settings || data.settings);
          onNotify('Ma’lumotlar muvaffaqiyatli yuklandi.');
        } else {
          onNotify('Fayl formati noto‘g‘ri.');
        }
      } catch {
        onNotify('JSON o‘qishda xatolik.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const filteredTracks = data.tracks.filter((t) => {
    const st = statusFilter === 'all' || t.status === statusFilter;
    const q = search.trim().toLowerCase();
    return st && (!q || t.title.toLowerCase().includes(q) || t.category.toLowerCase().includes(q));
  });

  const filteredComments = data.comments.filter((c) => {
    const q = commentSearch.trim().toLowerCase();
    if (!q) return true;
    return c.author.toLowerCase().includes(q) || c.text.toLowerCase().includes(q);
  });

  const catStats = SKILL_CATEGORIES.map((category) => {
    const items = data.tracks.filter((t) => t.category === category);
    return { category, count: items.length, likes: items.reduce((s, t) => s + t.likes, 0) };
  }).sort((a, b) => b.likes - a.likes);
  const maxLikes = Math.max(1, ...catStats.map((c) => c.likes));

  const menu: { id: AdminView; label: string; icon: typeof LayoutDashboard; count?: number }[] = [
    { id: 'overview', label: 'Statistika', icon: LayoutDashboard },
    { id: 'tracks', label: 'Yo‘nalishlar', icon: Compass, count: data.tracks.length },
    { id: 'moderation', label: 'Moderatsiya', icon: Inbox, count: pending.length },
    { id: 'comments', label: 'Izohlar', icon: MessageSquare, count: data.comments.length },
    { id: 'settings', label: 'Sozlamalar', icon: Settings },
  ];

  const titles: Record<AdminView, string> = {
    overview: 'Umumiy statistika',
    tracks: 'Yo‘nalishlarni boshqarish',
    moderation: 'Moderatsiya navbati',
    comments: 'Izohlar nazorati',
    settings: 'Platforma sozlamalari',
  };

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col lg:flex-row gap-8">
        <aside className="lg:w-60 shrink-0">
          <div className="rounded-2xl border border-[#1E2534] bg-[#0E1117] p-3">
            <nav className="flex lg:flex-col gap-1 overflow-x-auto">
              {menu.map((item) => {
                const Icon = item.icon;
                const active = view === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setView(item.id)}
                    className={`flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
                      active ? 'bg-[#102142] text-[#60A5FA]' : 'text-[#94A3B8] hover:bg-[#161C28] hover:text-[#F8FAFC]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.count !== undefined && (
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          item.id === 'moderation' && item.count > 0
                            ? 'text-[#FBBF24] font-semibold'
                            : 'text-[#8B9BB4]'
                        }`}
                      >
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
            <div className="mt-3 border-t border-[#1E2534] pt-3 hidden lg:block">
              <button
                type="button"
                onClick={onLock}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-[#94A3B8] hover:bg-[#161C28] hover:text-[#F8FAFC] cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
                <span>Chiqish</span>
              </button>
            </div>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1E2534] pb-5">
            <div>
              <p className="text-xs text-[#8B9BB4]">Admin panel / {titles[view]}</p>
              <h1 className="mt-1 font-display text-3xl font-bold text-[#F8FAFC]">
                {titles[view]}
              </h1>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditor(EMPTY_EDITOR);
                  setEditorErr('');
                  setEditorOpen(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-4 py-2 text-sm font-semibold text-white hover:from-[#3B82F6] hover:to-[#06B6D4] cursor-pointer whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>Yangi yo‘nalish</span>
              </button>
              <button
                type="button"
                onClick={onLock}
                className="lg:hidden rounded-lg border border-[#283246] p-2 text-[#94A3B8] cursor-pointer"
                aria-label="Chiqish"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          </div>

          {view === 'overview' && (
            <div className="mt-6 space-y-6 animate-rise-fade">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  { label: 'Chop etilgan', value: fmtNum(published.length), icon: Compass, color: 'text-[#60A5FA]' },
                  { label: 'Jami layklar', value: fmtNum(totalLikes), icon: Heart, color: 'text-[#FB7185]' },
                  { label: 'Jami ko‘rishlar', value: fmtNum(totalViews), icon: Eye, color: 'text-[#34D399]' },
                  { label: 'Moderatsiyada', value: fmtNum(pending.length), icon: Inbox, color: 'text-[#FBBF24]' },
                ].map((k) => {
                  const Icon = k.icon;
                  return (
                    <div key={k.label} className="rounded-xl border border-[#1E2534] bg-[#0E1117] p-5">
                      <div className="flex items-center justify-between text-[#94A3B8]">
                        <span className="text-xs font-medium">{k.label}</span>
                        <Icon className={`h-4 w-4 ${k.color}`} />
                      </div>
                      <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#F8FAFC]">
                        {k.value}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="grid gap-6 lg:grid-cols-5">
                <div className="lg:col-span-2 rounded-xl border border-[#1E2534] bg-[#0E1117] p-6">
                  <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                    Bo‘limlar bo‘yicha layklar
                  </h2>
                  <div className="mt-5 space-y-4">
                    {catStats.map((c) => (
                      <div key={c.category}>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="font-medium text-[#E2E8F0]">
                            {c.category} <span className="text-[#8B9BB4]">({c.count})</span>
                          </span>
                          <span className="font-mono tabular-nums text-[#38BDF8]">{fmtNum(c.likes)}</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-[#1C2434]">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-[#22D3EE] transition-all duration-700"
                            style={{ width: `${Math.round((c.likes / maxLikes) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="lg:col-span-3 rounded-xl border border-[#1E2534] bg-[#0E1117] overflow-hidden">
                  <div className="border-b border-[#1E2534] px-6 py-4">
                    <h2 className="font-display text-lg font-semibold text-[#F8FAFC]">
                      Eng ommabop yo‘nalishlar
                    </h2>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead className="bg-[#121620] text-left text-xs text-[#8B9BB4]">
                        <tr>
                          <th className="px-6 py-3 font-medium">Yo‘nalish</th>
                          <th className="px-4 py-3 font-medium text-right">Layk</th>
                          <th className="px-6 py-3 font-medium text-right">Ko‘rish</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1A2130]">
                        {[...data.tracks]
                          .sort((a, b) => b.likes - a.likes)
                          .slice(0, 5)
                          .map((t) => (
                            <tr key={t.id} className="hover:bg-[#131823]">
                              <td className="px-6 py-3">
                                <button
                                  type="button"
                                  onClick={() => openEdit(t)}
                                  className="text-left font-medium text-[#F8FAFC] hover:text-[#38BDF8] cursor-pointer line-clamp-1"
                                >
                                  {t.title}
                                </button>
                                <span className="text-xs text-[#8B9BB4]">
                                  {t.category} · ${t.juniorSalaryUSD}–${t.seniorSalaryUSD}
                                </span>
                              </td>
                              <td className="px-4 py-3 text-right font-mono tabular-nums text-[#FB7185]">
                                {fmtNum(t.likes)}
                              </td>
                              <td className="px-6 py-3 text-right font-mono tabular-nums text-[#94A3B8]">
                                {fmtNum(t.views)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {view === 'tracks' && (
            <div className="mt-6 space-y-5 animate-rise-fade">
              <div className="flex flex-col sm:flex-row gap-3 justify-between">
                <div className="relative flex-1 max-w-sm">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Yo‘nalish qidirish..."
                    className="w-full rounded-lg border border-[#283246] bg-[#0E1117] pl-9 pr-3.5 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                  />
                </div>
                <div className="inline-flex items-center gap-1 rounded-lg bg-[#0E1117] border border-[#1E2534] p-1 self-start overflow-x-auto">
                  {(
                    [
                      { id: 'all', label: 'Barchasi' },
                      { id: 'published', label: 'Chop etilgan' },
                      { id: 'pending', label: 'Kutilmoqda' },
                      { id: 'draft', label: 'Qoralama' },
                    ] as const
                  ).map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStatusFilter(st.id)}
                      className={`rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                        statusFilter === st.id
                          ? 'bg-[#1C2434] text-[#F8FAFC]'
                          : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-[#1E2534] bg-[#0E1117] overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="bg-[#121620] text-left text-xs text-[#8B9BB4] border-b border-[#1E2534]">
                      <tr>
                        <th className="px-5 py-3 font-medium">Yo‘nalish</th>
                        <th className="px-4 py-3 font-medium">Holat</th>
                        <th className="px-4 py-3 font-medium text-right">Layk</th>
                        <th className="px-5 py-3 font-medium text-right">Amallar</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1A2130]">
                      {filteredTracks.map((t) => (
                        <tr key={t.id} className="hover:bg-[#131823]">
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3 min-w-[230px]">
                              <div className="h-11 w-14 shrink-0 overflow-hidden rounded-lg bg-[#1A2130]">
                                <ImageWithFallback src={t.imageUrl} alt={t.title} className="h-full w-full object-cover" />
                              </div>
                              <div>
                                <p className="font-medium text-[#F8FAFC] line-clamp-1">{t.title}</p>
                                <p className="text-xs text-[#8B9BB4]">
                                  {t.category} · {t.monthsToReady} oy · ${t.juniorSalaryUSD}+
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5 whitespace-nowrap">
                            <span className={`text-xs font-medium ${STATUS_META[t.status].cls}`}>
                              {STATUS_META[t.status].label}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right font-mono tabular-nums text-[#FB7185]">
                            {fmtNum(t.likes)}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => onToggleFeatured(t.id)}
                                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg cursor-pointer ${
                                  t.featured ? 'bg-[#102142] text-[#60A5FA]' : 'text-[#8B9BB4] hover:bg-[#1C2434]'
                                }`}
                              >
                                <Star className={`h-4 w-4 ${t.featured ? 'fill-[#60A5FA]' : ''}`} />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEdit(t)}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8B9BB4] hover:bg-[#1C2434] hover:text-[#F8FAFC] cursor-pointer"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              {confirmDelId === t.id ? (
                                <div className="flex items-center gap-1 ml-1">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDeleteTrack(t.id);
                                      setConfirmDelId(null);
                                    }}
                                    className="rounded bg-[#E11D48] px-2.5 py-1 text-xs font-medium text-white cursor-pointer"
                                  >
                                    Ha
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDelId(null)}
                                    className="rounded border border-[#283246] px-2 py-1 text-xs text-[#CBD5E1] cursor-pointer"
                                  >
                                    Yo‘q
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDelId(t.id)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8B9BB4] hover:bg-[#3F1420] hover:text-[#FB7185] cursor-pointer"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {view === 'moderation' && (
            <div className="mt-6 space-y-4 animate-rise-fade">
              {pending.length === 0 ? (
                <div className="rounded-xl border border-[#1E2534] bg-[#0E1117] p-12 text-center">
                  <Check className="mx-auto h-8 w-8 text-[#34D399]" />
                  <p className="mt-3 font-display text-xl font-semibold text-[#F8FAFC]">
                    Moderatsiya navbati bo‘sh
                  </p>
                </div>
              ) : (
                pending.map((t) => (
                  <div
                    key={t.id}
                    className="flex flex-col sm:flex-row gap-5 rounded-xl border border-[#1E2534] bg-[#0E1117] p-5"
                  >
                    <div className="sm:w-44 aspect-[4/3] shrink-0 overflow-hidden rounded-lg bg-[#1A2130]">
                      <ImageWithFallback src={t.imageUrl} alt={t.title} className="h-full w-full object-cover" />
                    </div>
                    <div className="flex flex-1 flex-col">
                      <p className="text-xs text-[#8B9BB4]">
                        <span className="font-semibold text-[#FBBF24]">Tekshiruv kutilmoqda</span>
                        <span className="mx-1.5">·</span>
                        <span>{t.category}</span>
                        <span className="mx-1.5">·</span>
                        <span>{t.author}</span>
                      </p>
                      <h3 className="mt-2 font-display text-xl font-semibold text-[#F8FAFC]">{t.title}</h3>
                      <p className="mt-1 text-sm text-[#94A3B8]">{t.summary}</p>
                      <div className="mt-auto pt-4 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(t.id, 'published')}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563EB] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3B82F6] cursor-pointer"
                        >
                          <Check className="h-4 w-4" />
                          <span>Tasdiqlash</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEdit(t)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#283246] px-3.5 py-2 text-xs text-[#CBD5E1] hover:bg-[#161C28] cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Tahrirlash</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTrack(t.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-[#881337] px-3.5 py-2 text-xs text-[#FB7185] hover:bg-[#3F1420] cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Rad etish</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {view === 'comments' && (
            <div className="mt-6 space-y-5 animate-rise-fade">
              <div className="relative max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
                <input
                  type="text"
                  value={commentSearch}
                  onChange={(e) => setCommentSearch(e.target.value)}
                  placeholder="Izoh qidirish..."
                  className="w-full rounded-lg border border-[#283246] bg-[#0E1117] pl-9 pr-3.5 py-2 text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                />
              </div>
              <div className="rounded-xl border border-[#1E2534] bg-[#0E1117] divide-y divide-[#1A2130]">
                {filteredComments.map((c) => {
                  const track = data.tracks.find((t) => t.id === c.trackId);
                  return (
                    <div key={c.id} className="flex items-start justify-between gap-4 p-5">
                      <div>
                        <p className="text-xs text-[#8B9BB4]">
                          <strong className="text-sm text-[#F8FAFC]">{c.author}</strong> · {fmtDateUz(c.createdAt)} · {c.likes} layk
                        </p>
                        <p className="mt-1 text-sm text-[#CBD5E1]">{c.text}</p>
                        {track && <p className="mt-1 text-xs text-[#38BDF8]">{track.title}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => onDeleteComment(c.id)}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#8B9BB4] hover:bg-[#3F1420] hover:text-[#FB7185] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {view === 'settings' && (
            <div className="mt-6 space-y-6 max-w-2xl animate-rise-fade">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  onUpdateSettings(settingsDraft);
                }}
                className="rounded-xl border border-[#1E2534] bg-[#0E1117] p-6 space-y-4"
              >
                <h2 className="font-display text-xl font-semibold text-[#F8FAFC]">
                  Umumiy sozlamalar
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#CBD5E1] mb-1">Sayt nomi</label>
                    <input
                      type="text"
                      value={settingsDraft.brandName}
                      onChange={(e) => setSettingsDraft((p) => ({ ...p, brandName: e.target.value }))}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#CBD5E1] mb-1">USD / UZS kursi</label>
                    <input
                      type="number"
                      value={settingsDraft.usdToUzs}
                      onChange={(e) =>
                        setSettingsDraft((p) => ({ ...p, usdToUzs: Math.max(1000, Number(e.target.value) || 12900) }))
                      }
                      className={`${inputCls} font-mono`}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#CBD5E1] mb-1">Asosiy sarlavha</label>
                  <input
                    type="text"
                    value={settingsDraft.heroTitle}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, heroTitle: e.target.value }))}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#CBD5E1] mb-1">Admin paroli</label>
                  <input
                    type="text"
                    value={settingsDraft.adminPin}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, adminPin: e.target.value }))}
                    className={`${inputCls} font-mono`}
                  />
                </div>
                <label className="flex items-center gap-3 text-sm text-[#CBD5E1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.requireModeration}
                    onChange={(e) => setSettingsDraft((p) => ({ ...p, requireModeration: e.target.checked }))}
                    className="h-4 w-4 accent-[#38BDF8]"
                  />
                  <span>Yangi takliflarni moderatsiyadan o‘tkazish</span>
                </label>
                <button
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-5 py-2.5 text-sm font-semibold text-white hover:from-[#3B82F6] hover:to-[#06B6D4] cursor-pointer"
                >
                  Saqlash
                </button>
              </form>

              <div className="rounded-xl border border-[#1E2534] bg-[#0E1117] p-6 space-y-4">
                <h2 className="font-display text-xl font-semibold text-[#F8FAFC]">
                  Ma’lumotlar zaxirasi
                </h2>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#283246] bg-[#141923] px-4 py-2 text-sm font-medium text-[#F8FAFC] hover:bg-[#1C2434] cursor-pointer"
                  >
                    <Download className="h-4 w-4 text-[#38BDF8]" />
                    <span>Eksport (JSON)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-2 rounded-lg border border-[#283246] bg-[#141923] px-4 py-2 text-sm font-medium text-[#F8FAFC] hover:bg-[#1C2434] cursor-pointer"
                  >
                    <Upload className="h-4 w-4 text-[#38BDF8]" />
                    <span>Import (JSON)</span>
                  </button>
                  <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
                  {confirmReset ? (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetData();
                          setConfirmReset(false);
                        }}
                        className="rounded-lg bg-[#E11D48] px-4 py-2 text-sm font-medium text-white cursor-pointer"
                      >
                        Tasdiqlash
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="rounded-lg border border-[#283246] px-3 py-2 text-sm text-[#CBD5E1] cursor-pointer"
                      >
                        Yo‘q
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmReset(true)}
                      className="inline-flex items-center gap-2 rounded-lg border border-[#881337] px-4 py-2 text-sm font-medium text-[#FB7185] hover:bg-[#3F1420] cursor-pointer"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Tiklash</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/75 px-3 py-6 sm:px-6 sm:py-10 backdrop-blur-xs animate-fade-overlay"
          onClick={() => setEditorOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-[#1E2636] bg-[#0B0E14] text-[#F8FAFC] shadow-2xl animate-pop-modal my-auto overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#1E2636] px-6 py-4">
              <h2 className="font-display text-2xl font-bold text-[#F8FAFC]">
                {editor.id ? 'Yo‘nalishni tahrirlash' : 'Yangi yo‘nalish'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#94A3B8] hover:bg-[#171D29] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-6 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  value={editor.author}
                  onChange={(e) => setEditor((p) => ({ ...p, author: e.target.value }))}
                  placeholder="Muallif"
                  className={inputCls}
                />
                <select
                  value={editor.category}
                  onChange={(e) => setEditor((p) => ({ ...p, category: e.target.value as SkillCategory }))}
                  className={`${inputCls} cursor-pointer`}
                >
                  {SKILL_CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={editor.title}
                onChange={(e) => setEditor((p) => ({ ...p, title: e.target.value }))}
                placeholder="Yo‘nalish nomi"
                className={inputCls}
              />
              <input
                type="text"
                value={editor.summary}
                onChange={(e) => setEditor((p) => ({ ...p, summary: e.target.value }))}
                placeholder="Qisqa tavsif"
                className={inputCls}
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <input
                  type="number"
                  value={editor.monthsToReady}
                  onChange={(e) => setEditor((p) => ({ ...p, monthsToReady: e.target.value }))}
                  placeholder="Oy"
                  className="rounded-lg border border-[#283246] bg-[#141923] px-3 py-2 font-mono text-sm text-[#F8FAFC]"
                />
                <input
                  type="number"
                  value={editor.juniorSalaryUSD}
                  onChange={(e) => setEditor((p) => ({ ...p, juniorSalaryUSD: e.target.value }))}
                  placeholder="Junior $"
                  className="rounded-lg border border-[#283246] bg-[#141923] px-3 py-2 font-mono text-sm text-[#F8FAFC]"
                />
                <input
                  type="number"
                  value={editor.seniorSalaryUSD}
                  onChange={(e) => setEditor((p) => ({ ...p, seniorSalaryUSD: e.target.value }))}
                  placeholder="Senior $"
                  className="rounded-lg border border-[#283246] bg-[#141923] px-3 py-2 font-mono text-sm text-[#F8FAFC]"
                />
                <select
                  value={editor.status}
                  onChange={(e) => setEditor((p) => ({ ...p, status: e.target.value as TrackStatus }))}
                  className="rounded-lg border border-[#283246] bg-[#141923] px-2.5 py-2 text-sm text-[#F8FAFC]"
                >
                  <option value="published">Chop etilgan</option>
                  <option value="pending">Kutilmoqda</option>
                  <option value="draft">Qoralama</option>
                </select>
              </div>
              <textarea
                rows={4}
                value={editor.roadmapRaw}
                onChange={(e) => setEditor((p) => ({ ...p, roadmapRaw: e.target.value }))}
                placeholder="O‘rganish bosqichlari (har biri yangi qatorda)"
                className={inputCls}
              />
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {TECH_GALLERY.map((g) => (
                  <button
                    key={g.url}
                    type="button"
                    onClick={() => setEditor((p) => ({ ...p, imageUrl: g.url }))}
                    className={`aspect-[4/3] overflow-hidden rounded-lg border-2 cursor-pointer ${
                      editor.imageUrl === g.url ? 'border-[#38BDF8]' : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                  >
                    <ImageWithFallback src={g.url} alt={g.label} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
              <label className="flex items-center gap-2 text-sm text-[#CBD5E1] cursor-pointer">
                <input
                  type="checkbox"
                  checked={editor.featured}
                  onChange={(e) => setEditor((p) => ({ ...p, featured: e.target.checked }))}
                  className="h-4 w-4 accent-[#38BDF8]"
                />
                <span>Asosiy sahifada (Tavsiya etilgan)</span>
              </label>
              {editorErr && <p className="text-xs text-[#FB7185]">{editorErr}</p>}
              <div className="flex justify-end gap-3 border-t border-[#1E2636] pt-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-lg border border-[#283246] px-4 py-2 text-sm text-[#CBD5E1] cursor-pointer"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-gradient-to-r from-[#2563EB] to-[#0891B2] px-5 py-2 text-sm font-semibold text-white cursor-pointer"
                >
                  Saqlash
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
