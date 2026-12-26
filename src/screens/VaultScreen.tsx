import React, { useState } from 'react';
import { AppScreen, LifeChapter, UserProfile } from '../types';
import { useAuth } from '../context/AuthContext';
import { SafeImage } from '../components/SafeImage';

interface VaultScreenProps {
  chapters: LifeChapter[];
  profile: UserProfile;
  onUpdateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  onNavigate: (screen: AppScreen) => void;
  onSyncChaptersToCloud: () => Promise<void>;
  onShowToast: (msg: string) => void;
}

const BADGES = [
  { label: 'First Flight', icon: 'flight_takeoff', color: 'bg-[#ffdad7] text-[#ae2f34]' },
  { label: 'Night Owl', icon: 'dark_mode', color: 'bg-[#e6f1fb] text-[#005db8]' },
  { label: 'Matcha Trail', icon: 'local_cafe', color: 'bg-[#ffeedd] text-[#8d4c00]' },
  { label: 'Storyteller', icon: 'auto_stories', color: 'bg-emerald-100 text-emerald-800' },
];

export const VaultScreen: React.FC<VaultScreenProps> = ({
  chapters,
  profile,
  onUpdateProfile,
  onNavigate,
  onSyncChaptersToCloud,
  onShowToast,
}) => {
  const { user, signOutUser } = useAuth();
  const [editingBio, setEditingBio] = useState(false);
  const [bioDraft, setBioDraft] = useState(profile.bio);

  const uniqueRegions = new Set(
    chapters.map((c) => c.location.split(',').pop()?.trim() || c.location),
  ).size;
  const totalPhotos = chapters.reduce((sum, c) => sum + c.photos.length, 0);

  const handleSaveBio = async () => {
    await onUpdateProfile({ bio: bioDraft.trim() });
    setEditingBio(false);
    onShowToast('Traveler bio saved');
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify({ profile, chapters }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lifepath-memory-vault.json';
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Exported Memory Vault backup JSON');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pb-14 space-y-6">
      {/* Traveler Profile Card */}
      <section className="bg-white rounded-[2.2rem] border border-slate-200/75 p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row items-center sm:items-start gap-5">
        <div className="w-24 h-24 rounded-[1.8rem] overflow-hidden ring-4 ring-[#ffdad7] shrink-0">
          <SafeImage src={profile.avatarUrl} alt={profile.displayName} className="w-full h-full object-cover" />
        </div>

        <div className="flex-1 text-center sm:text-left space-y-2 w-full">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-2xl font-extrabold text-[#161a32]">{profile.displayName}</h1>
            <span className="px-3 py-0.5 rounded-full bg-[#ffeedd] text-[#8d4c00] text-[11px] font-bold">
              {profile.tierLabel}
            </span>
          </div>
          <p className="text-xs font-bold text-[#ae2f34]">{profile.handle}</p>

          {editingBio ? (
            <div className="flex flex-col sm:flex-row gap-2 pt-1">
              <input
                type="text"
                value={bioDraft}
                onChange={(e) => setBioDraft(e.target.value)}
                className="flex-1 px-3.5 py-2 rounded-full bg-[#fbf8ff] border border-slate-200 text-xs text-[#161a32]"
              />
              <button
                type="button"
                onClick={handleSaveBio}
                className="px-4 py-2 rounded-full bg-[#161a32] text-white text-xs font-bold"
              >
                Save Bio
              </button>
            </div>
          ) : (
            <p className="text-sm text-[#574140] max-w-xl">{profile.bio}</p>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              setBioDraft(profile.bio);
              setEditingBio((e) => !e);
            }}
            className="px-4 py-2 rounded-full bg-[#efeef9] text-[#161a32] text-xs font-bold hover:bg-[#e2e0f3]"
          >
            {editingBio ? 'Cancel' : 'Edit Bio'}
          </button>
          {user ? (
            <button
              type="button"
              onClick={() => {
                void signOutUser();
                onShowToast('Signed out of LifePath');
              }}
              className="px-4 py-2 rounded-full bg-[#ffdad7] text-[#ae2f34] text-xs font-bold hover:bg-[#ffcbc6]"
            >
              Sign Out
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('sign-in')}
              className="px-4 py-2 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-xs font-bold shadow-sm"
            >
              Sign In
            </button>
          )}
        </div>
      </section>

      {/* 2x2 Journey Stats Bento Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        {[
          { label: 'Countries', val: uniqueRegions + 14, icon: 'public', tint: 'text-[#005db8]' },
          { label: 'Chapters Logged', val: chapters.length, icon: 'auto_stories', tint: 'text-[#ae2f34]' },
          { label: 'Distance Traveled', val: '42.8k km', icon: 'flight', tint: 'text-[#8d4c00]' },
          { label: 'Vault Frames', val: totalPhotos, icon: 'photo_library', tint: 'text-emerald-700' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-white rounded-[1.8rem] border border-slate-200/75 p-5 shadow-sm space-y-1.5"
          >
            <span className={`material-symbols-outlined text-[24px] ${stat.tint}`}>{stat.icon}</span>
            <p className="text-2xl font-extrabold text-[#161a32] tabular-nums">{stat.val}</p>
            <p className="text-[11px] font-bold text-[#574140]">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Vault Storage & Milestones */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-3">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-extrabold text-[#161a32]">Memory Vault Storage</h2>
              <span className="text-xs font-bold text-[#574140] tabular-nums">6.4 / 25 GB</span>
            </div>
            <div className="h-3.5 rounded-full bg-[#efeef9] overflow-hidden flex">
              <div className="w-[18%] bg-[#ae2f34]" />
              <div className="w-[9%] bg-[#fea52a]" />
              <div className="w-[6%] bg-[#005db8]" />
            </div>
            <p className="text-xs text-[#574140]">
              {user ? 'Synced with your Google account in Cloud Firestore.' : 'Sign in with Google to save your trail privately to the cloud.'}
            </p>
            {user && (
              <button
                type="button"
                onClick={() => void onSyncChaptersToCloud()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#e6f1fb] text-[#005db8] text-xs font-bold hover:bg-[#d7e8fa]"
              >
                <span className="material-symbols-outlined text-[16px]">cloud_upload</span>
                Save Current Trail to Cloud
              </button>
            )}
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-3">
            <h2 className="text-base font-extrabold text-[#161a32]">Trail Milestones</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {BADGES.map((b) => (
                <div key={b.label} className="rounded-2xl bg-[#fbf8ff] p-3 text-center space-y-1.5">
                  <div className={`w-10 h-10 mx-auto rounded-xl flex items-center justify-center ${b.color}`}>
                    <span className="material-symbols-outlined text-[20px]">{b.icon}</span>
                  </div>
                  <p className="text-[11px] font-bold text-[#161a32]">{b.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Vault & Sync Settings */}
        <div className="lg:col-span-6 bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-5">
          <h2 className="text-base font-extrabold text-[#161a32]">Vault & Render Settings</h2>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-[#161a32]">Auto-Sync on Wi-Fi</p>
              <p className="text-[11px] text-[#574140]">Back up photos and audio notes automatically</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={profile.autoSync}
              onClick={() => void onUpdateProfile({ autoSync: !profile.autoSync })}
              className={`w-12 h-7 rounded-full p-1 transition-colors ${
                profile.autoSync ? 'bg-[#ae2f34]' : 'bg-slate-200'
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                  profile.autoSync ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#161a32]">3D Map Rendering Quality</p>
            <div className="grid grid-cols-3 gap-2">
              {(['High', 'Balanced', 'Saver'] as const).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => {
                    void onUpdateProfile({ renderQuality: q });
                    onShowToast(`Map rendering set to ${q}`);
                  }}
                  className={`py-2 rounded-full text-xs font-bold border transition-all ${
                    profile.renderQuality === q
                      ? 'bg-[#161a32] text-white border-[#161a32]'
                      : 'bg-[#fbf8ff] text-[#574140] border-slate-200'
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('offline')}
              className="py-2.5 rounded-full bg-[#efeef9] text-[#161a32] text-xs font-bold hover:bg-[#e2e0f3]"
            >
              Manage Offline Sync
            </button>
            <button
              type="button"
              onClick={handleExportJson}
              className="py-2.5 rounded-full bg-[#161a32] text-white text-xs font-bold hover:bg-[#23284a]"
            >
              Export JSON Backup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
