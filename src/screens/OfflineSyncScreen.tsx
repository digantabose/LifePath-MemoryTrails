import React, { useState } from 'react';
import { SyncQueueItem, UserProfile } from '../types';
import { STITCH_ASSETS } from '../data/assets';
import { SafeImage } from '../components/SafeImage';

interface OfflineSyncScreenProps {
  isOffline: boolean;
  onToggleOffline: () => void;
  syncQueue: SyncQueueItem[];
  onForceSyncAll: () => void;
  profile: UserProfile;
  onUpdateProfile: (patch: Partial<UserProfile>) => Promise<void>;
  onShowToast: (msg: string) => void;
}

export const OfflineSyncScreen: React.FC<OfflineSyncScreenProps> = ({
  isOffline,
  onToggleOffline,
  syncQueue,
  onForceSyncAll,
  profile,
  onUpdateProfile,
  onShowToast,
}) => {
  const [isQueuePaused, setIsQueuePaused] = useState(false);

  const pendingCount = syncQueue.filter((i) => i.status !== 'synced').length;

  const handleCopySos = () => {
    void navigator.clipboard?.writeText('35.0116° N, 135.6777° E (Arashiyama, Kyoto)').catch(() => undefined);
    onShowToast('Offline SOS coordinates copied');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pb-14 space-y-6">
      {/* Status Banner */}
      <section
        className={`rounded-[2rem] p-6 border flex flex-wrap items-center justify-between gap-4 ${
          isOffline
            ? 'bg-[#ffeedd] border-[#fea52a]/40 text-[#5c3000]'
            : 'bg-[#e6f1fb] border-[#005db8]/25 text-[#003a75]'
        }`}
      >
        <div className="flex items-center gap-3.5">
          <div
            className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              isOffline ? 'bg-[#fea52a] text-[#161a32]' : 'bg-[#005db8] text-white'
            }`}
          >
            <span className="material-symbols-outlined text-[26px]">
              {isOffline ? 'cloud_off' : 'cloud_done'}
            </span>
          </div>
          <div>
            <h1 className="text-xl font-extrabold">
              {isOffline ? 'Travel Offline Mode Active' : 'Cloud Trail Sync Active'}
            </h1>
            <p className="text-xs opacity-85 mt-0.5 tabular-nums">
              {pendingCount > 0
                ? `${pendingCount} memory items safely cached locally on device.`
                : 'All chapters, voice notes, and pins are safely backed up.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onToggleOffline}
          className="px-4 py-2 rounded-full bg-white text-[#161a32] text-xs font-extrabold shadow-sm whitespace-nowrap"
        >
          {isOffline ? 'Reconnect Online' : 'Simulate Offline'}
        </button>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Cached Region + Storage Health */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl overflow-hidden shrink-0">
                <SafeImage
                  src={STITCH_ASSETS.mapHonshuJapan}
                  alt="Kansai & Kyoto offline map"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#005db8]">
                  Cached Region Ready
                </span>
                <h2 className="text-base font-extrabold text-[#161a32] truncate">
                  Kansai & Kyoto Trails
                </h2>
                <p className="text-xs text-[#574140] tabular-nums">412 MB • Vector + Satellite</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-[#161a32]">
                <span>Device Storage Health</span>
                <span className="tabular-nums">1.84 GB / 4.0 GB</span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#efeef9] overflow-hidden flex">
                <div className="w-[30%] bg-[#ae2f34]" />
                <div className="w-[22%] bg-[#fea52a]" />
                <div className="w-[14%] bg-[#005db8]" />
              </div>
              <div className="flex flex-wrap gap-3 text-[11px] font-semibold text-[#574140]">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#ae2f34]" /> Photos</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#fea52a]" /> Maps</span>
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#005db8]" /> Audio</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onShowToast('Queued Amalfi Coast offline vector map (184 MB)')}
              className="w-full py-2.5 rounded-full bg-[#efeef9] hover:bg-[#e1dff2] text-[#161a32] text-xs font-bold"
            >
              Download Next Region
            </button>
          </div>

          {/* Offline Emergency Beacon */}
          <div className="bg-[#161a32] text-white rounded-[2rem] p-5 shadow-md space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#fea52a]">
                <span className="material-symbols-outlined text-[18px]">sos</span>
                Offline Emergency Beacon
              </span>
              <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/15">GPS Cached</span>
            </div>
            <p className="text-sm font-extrabold tabular-nums">35.0116° N, 135.6777° E</p>
            <p className="text-xs text-white/75">Last verified trailhead: Arashiyama Bamboo Grove, Kyoto</p>
            <button
              type="button"
              onClick={handleCopySos}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#fea52a] text-[#161a32] text-xs font-extrabold"
            >
              <span className="material-symbols-outlined text-[16px]">content_copy</span>
              Copy Coordinates
            </button>
          </div>
        </div>

        {/* Right: Unsynced Queue + Battery Saver */}
        <div className="lg:col-span-6 space-y-5">
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-[#161a32]">Unsynced Queue</h2>
              <button
                type="button"
                onClick={() => {
                  setIsQueuePaused((p) => !p);
                  onShowToast(isQueuePaused ? 'Upload queue resumed' : 'Upload queue paused');
                }}
                className="text-xs font-bold text-[#005db8] hover:underline"
              >
                {isQueuePaused ? 'Resume Queue' : 'Pause Queue'}
              </button>
            </div>

            <div className="space-y-2.5">
              {syncQueue.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 rounded-2xl bg-[#fbf8ff] border border-slate-100"
                >
                  <div className="w-10 h-10 rounded-xl bg-white shadow-sm flex items-center justify-center overflow-hidden shrink-0">
                    {item.thumbnailUrl ? (
                      <SafeImage src={item.thumbnailUrl} alt={item.title} className="w-full h-full object-cover" />
                    ) : (
                      <span className="material-symbols-outlined text-[20px] text-[#005db8]">
                        {item.kind === 'audio' ? 'mic' : 'pin_drop'}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-extrabold text-[#161a32] truncate">{item.title}</p>
                    <p className="text-[11px] text-[#574140] truncate">{item.detail}</p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full capitalize whitespace-nowrap ${
                      item.status === 'synced'
                        ? 'bg-emerald-100 text-emerald-800'
                        : item.status === 'encrypted'
                          ? 'bg-[#e6f1fb] text-[#005db8]'
                          : 'bg-[#ffeedd] text-[#8d4c00]'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={onForceSyncAll}
              disabled={pendingCount === 0}
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-xs font-bold shadow-md disabled:opacity-50"
            >
              {pendingCount === 0 ? 'All Items Synced' : 'Force Cellular Upload'}
            </button>
          </div>

          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-3.5">
            <h3 className="text-base font-extrabold text-[#161a32]">Power & Field Battery Saver</h3>
            {[
              { key: 'lowPowerGps' as const, label: 'Low-Power GPS Sampling', val: profile.lowPowerGps },
              { key: 'storeHighResLocally' as const, label: 'Store High-Res Locally', val: profile.storeHighResLocally },
              { key: 'backgroundBreadcrumbs' as const, label: 'Background Trail Breadcrumbs', val: profile.backgroundBreadcrumbs },
            ].map((tog) => (
              <div key={tog.key} className="flex items-center justify-between gap-3">
                <span className="text-xs font-bold text-[#161a32]">{tog.label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={tog.val}
                  onClick={() => {
                    void onUpdateProfile({ [tog.key]: !tog.val });
                    onShowToast(`${tog.label} ${!tog.val ? 'enabled' : 'disabled'}`);
                  }}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors ${
                    tog.val ? 'bg-[#005db8]' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      tog.val ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
