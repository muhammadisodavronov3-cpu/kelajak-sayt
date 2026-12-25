export type SkillCategory =
  | 'Dasturlash'
  | 'Dizayn'
  | 'Xavfsizlik'
  | 'Analitika'
  | 'Avtomatlashtirish';

export type TrackStatus = 'published' | 'pending' | 'draft';

export type ActiveRoute = 'explore' | 'slides' | 'calculator' | 'plan' | 'admin';

export type AdminView =
  | 'overview'
  | 'tracks'
  | 'moderation'
  | 'comments'
  | 'settings';

export type SortKind = 'popular' | 'fastest' | 'salary';

export interface FreeResource {
  name: string;
  note: string;
  url: string;
}

export interface TrackComment {
  id: string;
  trackId: string;
  author: string;
  text: string;
  createdAt: string;
  likes: number;
}

export interface CareerTrack {
  id: string;
  title: string;
  summary: string;
  category: SkillCategory;
  author: string;
  monthsToReady: number;
  weeklyHours: number;
  juniorSalaryUSD: number;
  seniorSalaryUSD: number;
  remoteFriendly: boolean;
  demandLevel: 'Yuqori' | 'Juda yuqori' | 'Barqaror';
  roadmap: string[];
  resources: FreeResource[];
  imageUrl: string;
  likes: number;
  views: number;
  status: TrackStatus;
  featured: boolean;
  createdAt: string;
}

export interface PlatformSettings {
  brandName: string;
  heroTitle: string;
  heroSubtitle: string;
  usdToUzs: number;
  requireModeration: boolean;
  adminPin: string;
}

export interface PlatformData {
  tracks: CareerTrack[];
  comments: TrackComment[];
  likedTrackIds: string[];
  likedCommentIds: string[];
  savedTrackIds: string[];
  completedSteps: Record<string, number[]>;
  settings: PlatformSettings;
}

export const SKILL_CATEGORIES: SkillCategory[] = [
  'Dasturlash',
  'Dizayn',
  'Xavfsizlik',
  'Analitika',
  'Avtomatlashtirish',
];
