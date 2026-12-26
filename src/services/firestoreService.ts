import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { GuestWish, LifeChapter, SyncQueueItem, UserProfile } from '../types';
import { sanitizeHttpsUrl, sanitizeSlug } from '../utils/urlSafety';

export interface SharedTrailRecord {
  id: string;
  ownerId: string;
  slug: string;
  title: string;
  dateRange: string;
  isPublicViewerEnabled: boolean;
  allowGuestWishes: boolean;
  allowDownloads: boolean;
  likesCount: number;
  wishesCount: number;
}

const MAX_ITEMS = 50;

export async function fetchUserProfile(uid: string): Promise<UserProfile | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: d.uid,
      displayName: d.displayName,
      handle: d.handle,
      email: d.email,
      bio: d.bio ?? '',
      avatarUrl: d.avatarUrl ?? '',
      tierLabel: d.tierLabel ?? 'Globetrotter Tier 4',
      autoSync: Boolean(d.autoSync),
      renderQuality: (d.renderQuality as UserProfile['renderQuality']) ?? 'High',
      lowPowerGps: d.lowPowerGps ?? true,
      storeHighResLocally: d.storeHighResLocally ?? true,
      backgroundBreadcrumbs: d.backgroundBreadcrumbs ?? true,
      interests: Array.isArray(d.interests) ? d.interests : [],
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function createUserProfile(profile: UserProfile): Promise<void> {
  const path = `users/${profile.uid}`;
  try {
    const safeAvatar = sanitizeHttpsUrl(profile.avatarUrl);
    await setDoc(doc(db, 'users', profile.uid), {
      uid: profile.uid,
      displayName: profile.displayName.slice(0, 80),
      handle: profile.handle.slice(0, 40),
      email: profile.email.slice(0, 160),
      bio: (profile.bio ?? '').slice(0, 280),
      avatarUrl: safeAvatar,
      tierLabel: (profile.tierLabel ?? 'Globetrotter Tier 4').slice(0, 60),
      autoSync: Boolean(profile.autoSync),
      renderQuality: profile.renderQuality,
      lowPowerGps: Boolean(profile.lowPowerGps),
      storeHighResLocally: Boolean(profile.storeHighResLocally),
      backgroundBreadcrumbs: Boolean(profile.backgroundBreadcrumbs),
      interests: (profile.interests ?? []).slice(0, 12),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateUserProfileFields(
  uid: string,
  patch: Partial<
    Pick<
      UserProfile,
      | 'displayName'
      | 'handle'
      | 'bio'
      | 'avatarUrl'
      | 'tierLabel'
      | 'autoSync'
      | 'renderQuality'
      | 'lowPowerGps'
      | 'storeHighResLocally'
      | 'backgroundBreadcrumbs'
      | 'interests'
    >
  >,
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.displayName !== undefined) payload.displayName = patch.displayName.slice(0, 80);
    if (patch.handle !== undefined) payload.handle = patch.handle.slice(0, 40);
    if (patch.bio !== undefined) payload.bio = patch.bio.slice(0, 280);
    if (patch.avatarUrl !== undefined) {
      payload.avatarUrl = sanitizeHttpsUrl(patch.avatarUrl);
    }
    if (patch.tierLabel !== undefined) payload.tierLabel = patch.tierLabel.slice(0, 60);
    if (patch.autoSync !== undefined) payload.autoSync = Boolean(patch.autoSync);
    if (patch.renderQuality !== undefined) payload.renderQuality = patch.renderQuality;
    if (patch.lowPowerGps !== undefined) payload.lowPowerGps = Boolean(patch.lowPowerGps);
    if (patch.storeHighResLocally !== undefined) {
      payload.storeHighResLocally = Boolean(patch.storeHighResLocally);
    }
    if (patch.backgroundBreadcrumbs !== undefined) {
      payload.backgroundBreadcrumbs = Boolean(patch.backgroundBreadcrumbs);
    }
    if (patch.interests !== undefined) payload.interests = patch.interests.slice(0, 12);
    await updateDoc(doc(db, 'users', uid), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchChaptersForOwner(uid: string): Promise<LifeChapter[]> {
  const path = 'chapters';
  try {
    const q = query(
      collection(db, 'chapters'),
      where('ownerId', '==', uid),
      limit(MAX_ITEMS),
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          ownerId: d.ownerId,
          title: d.title,
          location: d.location,
          shortLabel: d.shortLabel,
          coordinates: d.coordinates ?? '',
          mapX: Number(d.mapX ?? 200),
          mapY: Number(d.mapY ?? 150),
          year: Number(d.year ?? 2024),
          dateLabel: d.dateLabel,
          durationLabel: d.durationLabel ?? '',
          seasonLabel: d.seasonLabel ?? '',
          category: d.category,
          categoryLabel: d.categoryLabel ?? d.category,
          trailStyle: d.trailStyle,
          transitionEffect: d.transitionEffect,
          summary: d.summary ?? '',
          journalQuote: d.journalQuote ?? '',
          journalBody: d.journalBody ?? '',
          weatherLabel: d.weatherLabel ?? '',
          companions: d.companions ?? '',
          stepsCount: Number(d.stepsCount ?? 0),
          audioTitle: d.audioTitle ?? '',
          audioDuration: d.audioDuration ?? '0:30',
          audioTranscript: d.audioTranscript ?? '',
          ...(typeof d.audioUrl === 'string' && d.audioUrl ? { audioUrl: d.audioUrl } : {}),
          ...(Array.isArray(d.travelers) ? { travelers: d.travelers } : {}),
          ...(Array.isArray(d.routeLegs) ? { routeLegs: d.routeLegs } : {}),
          ...(Array.isArray(d.expenses) ? { expenses: d.expenses } : {}),
          ...(typeof d.budget === 'number' ? { budget: d.budget } : {}),
          ...(typeof d.baseCurrency === 'string' ? { baseCurrency: d.baseCurrency } : {}),
          moodTags: Array.isArray(d.moodTags) ? d.moodTags : [],
          photos: Array.isArray(d.photos) ? d.photos : [],
          isFavorite: Boolean(d.isFavorite),
          isPublic: Boolean(d.isPublic),
          orderIndex: Number(d.orderIndex ?? 0),
          photoCountLabel: d.photoCountLabel,
        } as LifeChapter;
      })
      .sort((a, b) => a.orderIndex - b.orderIndex);
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

const VALID_CURRENCIES = new Set(['USD', 'EUR', 'GBP', 'JPY', 'INR', 'BDT', 'CAD', 'AUD']);

function buildSanitizedChapterPayload(chapter: LifeChapter) {
  const cleanPhotos = chapter.photos
    .map((p) => ({ p, safeUrl: sanitizeHttpsUrl(p.url) }))
    .filter((entry) => Boolean(entry.safeUrl))
    .slice(0, 20)
    .map(({ p, safeUrl }) => ({
      id: p.id,
      url: safeUrl,
      caption: p.caption.slice(0, 80),
      ...(p.mediaType ? { mediaType: p.mediaType } : {}),
      ...(p.time ? { time: p.time } : {}),
      ...(p.camera ? { camera: p.camera } : {}),
      ...(p.tag ? { tag: p.tag } : {}),
    }));

  const safeAudio = sanitizeHttpsUrl(chapter.audioUrl);
  const cleanAudioUrl = safeAudio ? safeAudio : undefined;

  const cleanTravelers = Array.isArray(chapter.travelers)
    ? chapter.travelers.slice(0, 20).map((t) => {
        const safeAvatar = sanitizeHttpsUrl(t.avatarUrl);
        return {
          id: String(t.id).slice(0, 64),
          name: String(t.name).slice(0, 80),
          initials: String(t.initials).slice(0, 4),
          ...(safeAvatar ? { avatarUrl: safeAvatar } : {}),
          status: t.status === 'invited' ? 'invited' : 'member',
        };
      })
    : undefined;

  const cleanRouteLegs = Array.isArray(chapter.routeLegs)
    ? chapter.routeLegs.slice(0, 30).map((leg) => ({
        id: String(leg.id).slice(0, 64),
        day: Math.max(1, Math.min(365, Number(leg.day) || 1)),
        from: String(leg.from).slice(0, 120),
        to: String(leg.to).slice(0, 120),
        mode: leg.mode,
        distanceKm: Math.max(0, Math.min(50000, Number(leg.distanceKm) || 0)),
        ...(leg.note ? { note: String(leg.note).slice(0, 200) } : {}),
      }))
    : undefined;

  const cleanExpenses = Array.isArray(chapter.expenses)
    ? chapter.expenses.slice(0, 50).map((exp) => ({
        id: String(exp.id).slice(0, 64),
        label: String(exp.label).slice(0, 100),
        amount: Math.max(0, Math.min(10000000, Number(exp.amount) || 0)),
        currency: VALID_CURRENCIES.has(exp.currency) ? exp.currency : 'USD',
        category: exp.category,
      }))
    : undefined;

  const cleanBudget =
    typeof chapter.budget === 'number' && Number.isFinite(chapter.budget)
      ? Math.max(0, Math.min(10000000, chapter.budget))
      : undefined;

  const cleanBaseCurrency =
    chapter.baseCurrency && VALID_CURRENCIES.has(chapter.baseCurrency)
      ? chapter.baseCurrency
      : undefined;

  return {
    title: chapter.title.slice(0, 120),
    location: chapter.location.slice(0, 120),
    shortLabel: chapter.shortLabel.slice(0, 28),
    coordinates: (chapter.coordinates ?? '').slice(0, 64),
    mapX: Math.max(0, Math.min(400, Number(chapter.mapX || 200))),
    mapY: Math.max(0, Math.min(360, Number(chapter.mapY || 150))),
    year: Math.max(1900, Math.min(2100, Number(chapter.year || 2024))),
    dateLabel: chapter.dateLabel.slice(0, 64),
    durationLabel: (chapter.durationLabel ?? '').slice(0, 40),
    seasonLabel: (chapter.seasonLabel ?? '').slice(0, 40),
    category: chapter.category,
    categoryLabel: (chapter.categoryLabel ?? chapter.category).slice(0, 40),
    trailStyle: chapter.trailStyle,
    transitionEffect: chapter.transitionEffect,
    summary: (chapter.summary ?? '').slice(0, 600),
    journalQuote: (chapter.journalQuote ?? '').slice(0, 400),
    journalBody: (chapter.journalBody ?? '').slice(0, 1200),
    weatherLabel: (chapter.weatherLabel ?? '').slice(0, 40),
    companions: (chapter.companions ?? '').slice(0, 80),
    stepsCount: Math.max(0, Math.min(500000, Number(chapter.stepsCount || 0))),
    audioTitle: (chapter.audioTitle ?? '').slice(0, 120),
    audioDuration: (chapter.audioDuration ?? '0:30').slice(0, 20),
    audioTranscript: (chapter.audioTranscript ?? '').slice(0, 300),
    ...(cleanAudioUrl !== undefined ? { audioUrl: cleanAudioUrl } : {}),
    ...(cleanTravelers !== undefined ? { travelers: cleanTravelers } : {}),
    ...(cleanRouteLegs !== undefined ? { routeLegs: cleanRouteLegs } : {}),
    ...(cleanExpenses !== undefined ? { expenses: cleanExpenses } : {}),
    ...(cleanBudget !== undefined ? { budget: cleanBudget } : {}),
    ...(cleanBaseCurrency !== undefined ? { baseCurrency: cleanBaseCurrency } : {}),
    moodTags: (chapter.moodTags ?? []).slice(0, 12),
    photos: cleanPhotos,
    isFavorite: Boolean(chapter.isFavorite),
    isPublic: Boolean(chapter.isPublic),
    orderIndex: Math.max(0, Math.min(10000, Number(chapter.orderIndex || 0))),
    ...(chapter.photoCountLabel ? { photoCountLabel: chapter.photoCountLabel.slice(0, 40) } : {}),
  };
}

export async function saveChapterToCloud(chapter: LifeChapter, uid: string): Promise<void> {
  const path = `chapters/${chapter.id}`;
  try {
    await setDoc(doc(db, 'chapters', chapter.id), {
      ownerId: uid,
      ...buildSanitizedChapterPayload(chapter),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function updateFullChapterInCloud(chapter: LifeChapter): Promise<void> {
  const path = `chapters/${chapter.id}`;
  try {
    await updateDoc(doc(db, 'chapters', chapter.id), {
      ...buildSanitizedChapterPayload(chapter),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function updateChapterFields(
  chapterId: string,
  patch: Partial<Pick<LifeChapter, 'isFavorite' | 'isPublic' | 'moodTags' | 'summary' | 'journalBody'>>,
): Promise<void> {
  const path = `chapters/${chapterId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.isFavorite !== undefined) payload.isFavorite = Boolean(patch.isFavorite);
    if (patch.isPublic !== undefined) payload.isPublic = Boolean(patch.isPublic);
    if (patch.moodTags !== undefined) {
      payload.moodTags = patch.moodTags.slice(0, 12).map((t) => String(t).slice(0, 40));
    }
    if (patch.summary !== undefined) payload.summary = String(patch.summary).slice(0, 600);
    if (patch.journalBody !== undefined) {
      payload.journalBody = String(patch.journalBody).slice(0, 1200);
    }
    await updateDoc(doc(db, 'chapters', chapterId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function ensureSharedTrailForUser(
  uid: string,
  displayName: string,
): Promise<SharedTrailRecord> {
  const trailId = `trail-${uid}`;
  const path = `sharedTrails/${trailId}`;
  let snap;
  try {
    snap = await getDoc(doc(db, 'sharedTrails', trailId));
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }

  if (snap.exists()) {
    const d = snap.data();
    return {
      id: snap.id,
      ownerId: d.ownerId,
      slug: d.slug,
      title: d.title,
      dateRange: d.dateRange ?? 'Oct 2024 – Present',
      isPublicViewerEnabled: Boolean(d.isPublicViewerEnabled),
      allowGuestWishes: Boolean(d.allowGuestWishes),
      allowDownloads: Boolean(d.allowDownloads),
      likesCount: Number(d.likesCount ?? 0),
      wishesCount: Number(d.wishesCount ?? 0),
    };
  }

  const safeName = (displayName || 'Traveler').trim();
  const rawSlug = safeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const slug = `${rawSlug || 'traveler'}-odyssey`.slice(0, 50);
  const title = `${safeName}'s Memory Trail`.slice(0, 120);

  try {
    await setDoc(doc(db, 'sharedTrails', trailId), {
      ownerId: uid,
      slug,
      title,
      dateRange: 'Oct 12 – Nov 04, 2024',
      isPublicViewerEnabled: true,
      allowGuestWishes: true,
      allowDownloads: false,
      likesCount: 0,
      wishesCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }

  return {
    id: trailId,
    ownerId: uid,
    slug,
    title,
    dateRange: 'Oct 12 – Nov 04, 2024',
    isPublicViewerEnabled: true,
    allowGuestWishes: true,
    allowDownloads: false,
    likesCount: 0,
    wishesCount: 0,
  };
}

export async function updateSharedTrailSettings(
  trailId: string,
  patch: Partial<
    Pick<
      SharedTrailRecord,
      'isPublicViewerEnabled' | 'allowGuestWishes' | 'allowDownloads' | 'title' | 'slug'
    >
  >,
): Promise<void> {
  const path = `sharedTrails/${trailId}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.isPublicViewerEnabled !== undefined) {
      payload.isPublicViewerEnabled = Boolean(patch.isPublicViewerEnabled);
    }
    if (patch.allowGuestWishes !== undefined) {
      payload.allowGuestWishes = Boolean(patch.allowGuestWishes);
    }
    if (patch.allowDownloads !== undefined) {
      payload.allowDownloads = Boolean(patch.allowDownloads);
    }
    if (patch.title !== undefined) payload.title = String(patch.title).slice(0, 120);
    if (patch.slug !== undefined) payload.slug = sanitizeSlug(patch.slug);
    await updateDoc(doc(db, 'sharedTrails', trailId), payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function incrementTrailLike(trailId: string): Promise<void> {
  const path = `sharedTrails/${trailId}`;
  try {
    await updateDoc(doc(db, 'sharedTrails', trailId), {
      likesCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchWishesForTrail(trailId: string): Promise<GuestWish[]> {
  const path = `sharedTrails/${trailId}/wishes`;
  try {
    const q = query(
      collection(db, 'sharedTrails', trailId, 'wishes'),
      orderBy('createdAt', 'desc'),
      limit(MAX_ITEMS),
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        authorId: d.authorId,
        authorName: d.authorName,
        authorInitials: d.authorInitials,
        message: d.message,
        timeLabel: 'Saved',
        accent: d.accent ?? 'primary',
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function postWishToTrail(
  trailId: string,
  wish: { authorId: string; authorName: string; authorInitials: string; message: string; accent: 'primary' | 'tertiary' | 'secondary' },
): Promise<string> {
  const wishId = `w-${Date.now()}`;
  const path = `sharedTrails/${trailId}/wishes/${wishId}`;
  try {
    await setDoc(doc(db, 'sharedTrails', trailId, 'wishes', wishId), {
      authorId: wish.authorId,
      authorName: wish.authorName.slice(0, 80),
      authorInitials: wish.authorInitials.slice(0, 4),
      message: wish.message.slice(0, 400),
      accent: wish.accent,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'sharedTrails', trailId), {
      wishesCount: increment(1),
      updatedAt: serverTimestamp(),
    });
    return wishId;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchSyncQueue(uid: string): Promise<SyncQueueItem[]> {
  const path = 'syncQueue';
  try {
    const q = query(
      collection(db, 'syncQueue'),
      where('ownerId', '==', uid),
      limit(MAX_ITEMS),
    );
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) => {
      const d = docSnap.data();
      return {
        id: docSnap.id,
        ownerId: d.ownerId,
        title: d.title,
        detail: d.detail,
        kind: d.kind,
        status: d.status,
        timeLabel: d.timeLabel ?? 'Just now',
        thumbnailUrl: d.thumbnailUrl,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateSyncItemStatus(
  itemId: string,
  status: SyncQueueItem['status'],
): Promise<void> {
  const path = `syncQueue/${itemId}`;
  try {
    await updateDoc(doc(db, 'syncQueue', itemId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function removeChapterFromCloud(chapterId: string): Promise<void> {
  const path = `chapters/${chapterId}`;
  try {
    await deleteDoc(doc(db, 'chapters', chapterId));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}
