import { PlatformData } from '../types';
import { INITIAL_PLATFORM_DATA } from '../data/seedData';

const STORAGE_KEY = 'kelajak_platform_data_v1';

export function loadPlatformData(): PlatformData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_PLATFORM_DATA;
    const parsed = JSON.parse(raw) as Partial<PlatformData>;
    return {
      tracks: Array.isArray(parsed.tracks) ? parsed.tracks : INITIAL_PLATFORM_DATA.tracks,
      comments: Array.isArray(parsed.comments) ? parsed.comments : INITIAL_PLATFORM_DATA.comments,
      likedTrackIds: Array.isArray(parsed.likedTrackIds) ? parsed.likedTrackIds : [],
      likedCommentIds: Array.isArray(parsed.likedCommentIds) ? parsed.likedCommentIds : [],
      savedTrackIds: Array.isArray(parsed.savedTrackIds) ? parsed.savedTrackIds : [],
      completedSteps:
        parsed.completedSteps && typeof parsed.completedSteps === 'object'
          ? parsed.completedSteps
          : {},
      settings: {
        ...INITIAL_PLATFORM_DATA.settings,
        ...(parsed.settings ?? {}),
      },
    };
  } catch {
    return INITIAL_PLATFORM_DATA;
  }
}

export function savePlatformData(data: PlatformData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function uid(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function fmtNum(n: number): string {
  return new Intl.NumberFormat('uz-UZ').format(Math.round(n));
}

export function fmtUZSFromUSD(usd: number, rate: number): string {
  const mln = (usd * rate) / 1_000_000;
  return `${mln.toFixed(1).replace(/\.0$/, '')} mln so‘m`;
}

const UZ_MONTHS = [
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

export function fmtDateUz(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return `${d.getDate()} ${UZ_MONTHS[d.getMonth()]}, ${d.getFullYear()}`;
}
