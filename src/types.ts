export type AppScreen =
  | 'map'
  | 'timeline'
  | 'reels'
  | 'chapter-book'
  | 'add-chapter'
  | 'share'
  | 'web-viewer'
  | 'offline'
  | 'vault'
  | 'sign-in'
  | 'sign-up';

export type ChapterCategory =
  | 'solo'
  | 'milestone'
  | 'friends'
  | 'relocation'
  | 'sabbatical'
  | 'vacation';

export type TrailStyle = 'flight' | 'road' | 'train' | 'stardust';
export type TransitionFx = 'split' | 'flip' | 'warp' | 'cloud' | 'film';

export interface ChapterPhoto {
  id: string;
  url: string;
  caption: string;
  mediaType?: 'image' | 'video';
  time?: string;
  camera?: string;
  tag?: string;
}

export type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'JPY' | 'INR' | 'BDT' | 'CAD' | 'AUD';

export interface RouteLeg {
  id: string;
  day: number;
  from: string;
  to: string;
  mode: TrailStyle;
  distanceKm: number;
  note?: string;
}

export interface ChapterExpense {
  id: string;
  label: string;
  amount: number;
  currency: CurrencyCode;
  category: 'Stay' | 'Food' | 'Transport' | 'Activity' | 'Other';
}

export interface TaggedTraveler {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  status: 'member' | 'invited';
}

export interface LifeChapter {
  id: string;
  ownerId: string;
  title: string;
  location: string;
  shortLabel: string;
  coordinates: string;
  mapX: number; // percentage or SVG coordinate (0-400)
  mapY: number; // SVG coordinate (0-360)
  year: number;
  dateLabel: string;
  durationLabel: string;
  seasonLabel: string;
  category: ChapterCategory;
  categoryLabel: string;
  trailStyle: TrailStyle;
  transitionEffect: TransitionFx;
  summary: string;
  journalQuote: string;
  journalBody: string;
  weatherLabel: string;
  companions: string;
  stepsCount: number;
  audioTitle: string;
  audioDuration: string;
  audioTranscript: string;
  audioUrl?: string;
  travelers?: TaggedTraveler[];
  routeLegs?: RouteLeg[];
  expenses?: ChapterExpense[];
  budget?: number;
  baseCurrency?: CurrencyCode;
  moodTags: string[];
  photos: ChapterPhoto[];
  isFavorite: boolean;
  isPublic: boolean;
  orderIndex: number;
  photoCountLabel?: string;
}

export interface GuestWish {
  id: string;
  authorId: string;
  authorName: string;
  authorInitials: string;
  message: string;
  timeLabel: string;
  accent?: 'primary' | 'tertiary' | 'secondary';
}

export interface CoTraveler {
  id: string;
  name: string;
  initials: string;
  avatarUrl?: string;
  role: 'Owner' | 'Editor' | 'Photos only' | 'Viewer';
  subtitle: string;
}

export interface SyncQueueItem {
  id: string;
  ownerId: string;
  title: string;
  detail: string;
  kind: 'photo' | 'audio' | 'pin';
  status: 'pending' | 'encrypted' | 'ready' | 'synced';
  timeLabel: string;
  thumbnailUrl?: string;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  handle: string;
  email: string;
  bio: string;
  avatarUrl: string;
  tierLabel: string;
  autoSync: boolean;
  renderQuality: 'High' | 'Balanced' | 'Saver';
  lowPowerGps: boolean;
  storeHighResLocally: boolean;
  backgroundBreadcrumbs: boolean;
  interests: string[];
}
