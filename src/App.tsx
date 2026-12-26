import React, { useCallback, useEffect, useState } from 'react';
import { AppScreen, CoTraveler, GuestWish, LifeChapter, SyncQueueItem } from './types';
import {
  INITIAL_CHAPTERS,
  INITIAL_CO_TRAVELERS,
  INITIAL_SYNC_QUEUE,
  INITIAL_WISHES,
} from './data/seedData';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppHeader } from './components/AppHeader';
import { BottomNav } from './components/BottomNav';
import { Toast } from './components/Toast';
import {
  ensureSharedTrailForUser,
  fetchChaptersForOwner,
  fetchSyncQueue,
  fetchWishesForTrail,
  incrementTrailLike,
  postWishToTrail,
  removeChapterFromCloud,
  saveChapterToCloud,
  SharedTrailRecord,
  updateChapterFields,
  updateFullChapterInCloud,
  updateSharedTrailSettings,
  updateSyncItemStatus,
} from './services/firestoreService';

import { JourneyMapScreen } from './screens/JourneyMapScreen';
import { TimelineScreen } from './screens/TimelineScreen';
import { ReelsScreen } from './screens/ReelsScreen';
import { ChapterBookScreen } from './screens/ChapterBookScreen';
import { AddChapterScreen } from './screens/AddChapterScreen';
import { ShareScreen } from './screens/ShareScreen';
import { WebViewerScreen } from './screens/WebViewerScreen';
import { OfflineSyncScreen } from './screens/OfflineSyncScreen';
import { VaultScreen } from './screens/VaultScreen';
import { AuthScreen } from './screens/AuthScreen';

const AppContent: React.FC = () => {
  const { authReady, user, profile, updateProfile } = useAuth();

  const [screen, setScreen] = useState<AppScreen>('map');
  const [chapters, setChapters] = useState<LifeChapter[]>(INITIAL_CHAPTERS);
  const [selectedChapterId, setSelectedChapterId] = useState<string>(INITIAL_CHAPTERS[1].id);
  const [coTravelers, setCoTravelers] = useState<CoTraveler[]>(INITIAL_CO_TRAVELERS);
  const [wishes, setWishes] = useState<GuestWish[]>(INITIAL_WISHES);
  const [syncQueue, setSyncQueue] = useState<SyncQueueItem[]>(INITIAL_SYNC_QUEUE);
  const [isOffline, setIsOffline] = useState(false);

  const [trailRecord, setTrailRecord] = useState<SharedTrailRecord | null>(null);
  const [isPublicViewerEnabled, setIsPublicViewerEnabled] = useState(true);
  const [allowGuestWishes, setAllowGuestWishes] = useState(true);
  const [allowDownloads, setAllowDownloads] = useState(false);
  const [likesCount, setLikesCount] = useState(48);

  const [editingChapter, setEditingChapter] = useState<LifeChapter | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  useEffect(() => {
    if (!toastMsg) return;
    const t = window.setTimeout(() => setToastMsg(null), 3200);
    return () => window.clearTimeout(t);
  }, [toastMsg]);

  // Hydrate cloud state when signed in (no automatic seeding on empty)
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;

    const loadUserCloudData = async () => {
      try {
        const [cloudChapters, trail, cloudQueue] = await Promise.all([
          fetchChaptersForOwner(user.uid),
          ensureSharedTrailForUser(user.uid, user.displayName || 'Traveler'),
          fetchSyncQueue(user.uid),
        ]);
        if (cancelled) return;

        if (cloudChapters.length > 0) {
          setChapters(cloudChapters);
          setSelectedChapterId(cloudChapters[0].id);
        }
        setTrailRecord(trail);
        setIsPublicViewerEnabled(trail.isPublicViewerEnabled);
        setAllowGuestWishes(trail.allowGuestWishes);
        setAllowDownloads(trail.allowDownloads);
        if (trail.likesCount > 0) {
          setLikesCount(trail.likesCount);
        }
        if (cloudQueue.length > 0) {
          setSyncQueue(cloudQueue);
        }

        const cloudWishes = await fetchWishesForTrail(trail.id);
        if (!cancelled && cloudWishes.length > 0) {
          setWishes(cloudWishes);
        }
      } catch (err) {
        console.error('Could not hydrate cloud data:', err);
      }
    };

    void loadUserCloudData();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const isStarterChapterId = (id: string) =>
    id.startsWith('ch-sf-') ||
    id.startsWith('ch-kyoto-') ||
    id.startsWith('ch-barcelona-') ||
    id.startsWith('ch-tokyo-');

  const handleNavigate = (next: AppScreen) => {
    setEditingChapter(null);
    setScreen(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartEditChapter = (chapter: LifeChapter) => {
    setEditingChapter(chapter);
    setScreen('add-chapter');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleFavorite = (id: string) => {
    setChapters((prev) =>
      prev.map((c) => {
        if (c.id !== id) return c;
        const nextFav = !c.isFavorite;
        if (user && !isStarterChapterId(id)) {
          void updateChapterFields(id, { isFavorite: nextFav }).catch(() => undefined);
        }
        showToast(nextFav ? `Saved "${c.title}" to favorites` : `Removed favorite from "${c.title}"`);
        return { ...c, isFavorite: nextFav };
      }),
    );
  };

  const handleAddMoodTag = (chapterId: string, tag: string) => {
    setChapters((prev) =>
      prev.map((c) => {
        if (c.id !== chapterId || c.moodTags.includes(tag)) return c;
        const updatedTags = [...c.moodTags, tag];
        if (user && !isStarterChapterId(chapterId)) {
          void updateChapterFields(chapterId, { moodTags: updatedTags }).catch(() => undefined);
        }
        return { ...c, moodTags: updatedTags };
      }),
    );
    showToast(`Added #${tag} sticker`);
  };

  const handleSaveChapter = async (chapter: LifeChapter, isEdit: boolean) => {
    if (isEdit) {
      setChapters((prev) => prev.map((c) => (c.id === chapter.id ? chapter : c)));
      setSelectedChapterId(chapter.id);
      setEditingChapter(null);

      if (user && !isStarterChapterId(chapter.id)) {
        try {
          await updateFullChapterInCloud(chapter);
          showToast(`Updated "${chapter.title}" in your cloud trail`);
        } catch (err) {
          console.error('Failed to update chapter in cloud:', err);
          showToast(`Updated "${chapter.title}" locally`);
        }
      } else {
        showToast(`Updated "${chapter.title}"`);
      }
      setScreen('chapter-book');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    setChapters((prev) => [...prev, chapter]);
    setSelectedChapterId(chapter.id);
    setEditingChapter(null);

    if (user) {
      try {
        await saveChapterToCloud(chapter, user.uid);
        showToast(`Saved "${chapter.title}" to your cloud trail`);
      } catch (err) {
        console.error('Failed to save chapter to cloud:', err);
        showToast(`Added "${chapter.title}" locally`);
      }
    } else {
      showToast(`Added "${chapter.title}" to your trail preview`);
    }
    setScreen('map');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteChapter = (id: string) => {
    const target = chapters.find((c) => c.id === id);
    const remaining = chapters.filter((c) => c.id !== id);
    setChapters(remaining);
    if (selectedChapterId === id) {
      setSelectedChapterId(remaining[0]?.id ?? '');
    }
    if (user && !isStarterChapterId(id)) {
      void removeChapterFromCloud(id).catch((err) => {
        console.error('Failed to delete chapter from cloud:', err);
      });
    }
    showToast(`Deleted "${target?.title ?? 'chapter'}"`);
    if (screen === 'chapter-book') {
      handleNavigate('timeline');
    }
  };

  const handleSyncChaptersToCloud = async () => {
    if (!user) {
      showToast('Sign in with Google to sync to the cloud');
      return;
    }
    try {
      for (const ch of chapters) {
        await saveChapterToCloud({ ...ch, ownerId: user.uid }, user.uid);
      }
      showToast(`Backed up ${chapters.length} chapters to Firestore`);
    } catch (err) {
      console.error('Sync failed:', err);
      showToast('Could not complete backup — please try again');
    }
  };

  const handleToggleShareSetting = (
    key: 'isPublicViewerEnabled' | 'allowGuestWishes' | 'allowDownloads',
  ) => {
    const nextVal =
      key === 'isPublicViewerEnabled'
        ? !isPublicViewerEnabled
        : key === 'allowGuestWishes'
          ? !allowGuestWishes
          : !allowDownloads;

    if (key === 'isPublicViewerEnabled') setIsPublicViewerEnabled(nextVal);
    if (key === 'allowGuestWishes') setAllowGuestWishes(nextVal);
    if (key === 'allowDownloads') setAllowDownloads(nextVal);

    if (user && trailRecord) {
      void updateSharedTrailSettings(trailRecord.id, { [key]: nextVal }).catch(() => undefined);
    }
    showToast('Sharing preference updated');
  };

  const handleUpdateCoTravelerRole = (id: string, role: CoTraveler['role']) => {
    setCoTravelers((prev) => prev.map((ct) => (ct.id === id ? { ...ct, role } : ct)));
    showToast(`Updated co-traveler access to ${role}`);
  };

  const handleInviteCoTraveler = (nameOrEmail: string) => {
    const initials = nameOrEmail
      .split(/[\s.@]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');
    setCoTravelers((prev) => [
      ...prev,
      {
        id: `ct-${Date.now()}`,
        name: nameOrEmail,
        initials: initials || 'TR',
        role: 'Viewer',
        subtitle: 'Invite sent',
      },
    ]);
    showToast(`Invited ${nameOrEmail} to collaborate`);
  };

  const handleLikeTrail = () => {
    setLikesCount((c) => c + 1);
    if (user && trailRecord && trailRecord.isPublicViewerEnabled) {
      void incrementTrailLike(trailRecord.id).catch(() => undefined);
    }
    showToast('Sent a heart to this journey!');
  };

  const handleAddWish = (message: string) => {
    const authorName = user ? profile.displayName : 'Family Guest';
    const authorInitials = authorName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || '')
      .join('') || 'FG';

    const newWish: GuestWish = {
      id: `w-${Date.now()}`,
      authorId: user?.uid ?? 'guest',
      authorName,
      authorInitials,
      message,
      timeLabel: 'Just now',
      accent: wishes.length % 3 === 0 ? 'primary' : wishes.length % 3 === 1 ? 'tertiary' : 'secondary',
    };

    setWishes((prev) => [newWish, ...prev]);

    if (user && trailRecord && trailRecord.allowGuestWishes && trailRecord.isPublicViewerEnabled) {
      void postWishToTrail(trailRecord.id, {
        authorId: user.uid,
        authorName,
        authorInitials,
        message,
        accent: newWish.accent ?? 'primary',
      }).catch(() => undefined);
    }
    showToast('Stamped your wish onto the guestbook');
  };

  const handleForceSyncAll = () => {
    setSyncQueue((prev) => prev.map((item) => ({ ...item, status: 'synced' })));
    if (user) {
      for (const item of syncQueue) {
        if (item.ownerId === user.uid) {
          void updateSyncItemStatus(item.id, 'synced').catch(() => undefined);
        }
      }
    }
    showToast('All queued memories synced cleanly');
  };

  const handleToggleOffline = () => {
    setIsOffline((prev) => {
      const next = !prev;
      showToast(next ? 'Switched to Offline Travel Mode' : 'Back online — cloud sync ready');
      return next;
    });
  };

  const isAuthScreen = screen === 'sign-in' || screen === 'sign-up';

  return (
    <div className="min-h-screen bg-[#fbf8ff] text-[#161a32] flex flex-col">
      <AppHeader
        screen={screen}
        onNavigate={handleNavigate}
        isOffline={isOffline}
        onToggleOffline={handleToggleOffline}
      />

      <main key={screen} className="flex-1 screen-enter">
        {screen === 'map' && (
          <JourneyMapScreen
            chapters={chapters}
            selectedChapterId={selectedChapterId}
            onSelectChapter={setSelectedChapterId}
            onToggleFavorite={handleToggleFavorite}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        )}

        {screen === 'timeline' && (
          <TimelineScreen
            chapters={chapters}
            onSelectChapter={setSelectedChapterId}
            onEditChapter={handleStartEditChapter}
            onDeleteChapter={handleDeleteChapter}
            onNavigate={handleNavigate}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {screen === 'reels' && (
          <ReelsScreen
            chapters={chapters}
            selectedChapterId={selectedChapterId}
            onShowToast={showToast}
          />
        )}

        {screen === 'chapter-book' && (
          <ChapterBookScreen
            chapters={chapters}
            selectedChapterId={selectedChapterId}
            onSelectChapter={setSelectedChapterId}
            onEditChapter={handleStartEditChapter}
            onDeleteChapter={handleDeleteChapter}
            onNavigate={handleNavigate}
            onAddMoodTag={handleAddMoodTag}
            onShowToast={showToast}
          />
        )}

        {screen === 'add-chapter' && (
          <AddChapterScreen
            existingCount={chapters.length}
            ownerId={user?.uid ?? profile.uid}
            availableTravelers={coTravelers}
            editingChapter={editingChapter}
            onSaveChapter={handleSaveChapter}
            onInviteGlobal={handleInviteCoTraveler}
            onCancel={() => handleNavigate(editingChapter ? 'chapter-book' : 'map')}
            onShowToast={showToast}
          />
        )}

        {screen === 'share' && (
          <ShareScreen
            slug={trailRecord?.slug ?? 'japan-autumn-odyssey'}
            title={trailRecord?.title ?? 'Japan Autumn Odyssey 2024'}
            chaptersCount={chapters.length}
            coTravelers={coTravelers}
            isPublicViewerEnabled={isPublicViewerEnabled}
            allowGuestWishes={allowGuestWishes}
            allowDownloads={allowDownloads}
            onToggleSetting={handleToggleShareSetting}
            onUpdateRole={handleUpdateCoTravelerRole}
            onInviteCoTraveler={handleInviteCoTraveler}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        )}

        {screen === 'web-viewer' && (
          <WebViewerScreen
            chapters={chapters}
            wishes={wishes}
            likesCount={likesCount}
            allowGuestWishes={allowGuestWishes}
            onLikeTrail={handleLikeTrail}
            onAddWish={handleAddWish}
            onShowToast={showToast}
          />
        )}

        {screen === 'offline' && (
          <OfflineSyncScreen
            isOffline={isOffline}
            onToggleOffline={handleToggleOffline}
            syncQueue={syncQueue}
            onForceSyncAll={handleForceSyncAll}
            profile={profile}
            onUpdateProfile={updateProfile}
            onShowToast={showToast}
          />
        )}

        {screen === 'vault' && (
          <VaultScreen
            chapters={chapters}
            profile={profile}
            onUpdateProfile={updateProfile}
            onNavigate={handleNavigate}
            onSyncChaptersToCloud={handleSyncChaptersToCloud}
            onShowToast={showToast}
          />
        )}

        {isAuthScreen && (
          <AuthScreen
            mode={screen}
            onSwitchMode={(nextMode) => handleNavigate(nextMode)}
            onSuccess={() => handleNavigate('map')}
            onNavigate={handleNavigate}
            onShowToast={showToast}
          />
        )}
      </main>

      {!isAuthScreen && <BottomNav screen={screen} onNavigate={handleNavigate} />}
      <Toast message={toastMsg} onDismiss={() => setToastMsg(null)} />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ErrorBoundary>
  );
}
