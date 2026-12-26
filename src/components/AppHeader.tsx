import React from 'react';
import { AppScreen } from '../types';
import { useAuth } from '../context/AuthContext';
import { SafeImage } from './SafeImage';

interface AppHeaderProps {
  screen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  isOffline: boolean;
  onToggleOffline: () => void;
}

const PRIMARY_NAV: { id: AppScreen; label: string; icon: string }[] = [
  { id: 'map', label: 'Map', icon: 'map' },
  { id: 'timeline', label: 'Timeline', icon: 'timeline' },
  { id: 'reels', label: 'Reels', icon: 'movie' },
  { id: 'chapter-book', label: 'Book', icon: 'auto_stories' },
  { id: 'web-viewer', label: 'Web View', icon: 'public' },
];

export const AppHeader: React.FC<AppHeaderProps> = ({
  screen,
  onNavigate,
  isOffline,
  onToggleOffline,
}) => {
  const { user, profile } = useAuth();

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-xl border-b border-slate-200/70 pt-safe">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Brand mark */}
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="flex items-center gap-2.5 shrink-0 group text-left"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#ae2f34] to-[#ff6b6b] flex items-center justify-center shadow-md shadow-[#ae2f34]/20 group-hover:scale-105 transition-transform">
            <span className="material-symbols-outlined text-white text-[20px]">explore</span>
          </div>
          <div className="leading-none">
            <span className="block text-[16px] font-extrabold tracking-tight text-[#161a32] whitespace-nowrap">
              LifePath
            </span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#ae2f34] whitespace-nowrap">
              MemoryTrails
            </span>
          </div>
        </button>

        {/* Desktop primary links */}
        <nav className="hidden lg:flex items-center gap-1 bg-[#efeef9]/80 p-1 rounded-full">
          {PRIMARY_NAV.map((item) => {
            const active = screen === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#ae2f34] shadow-sm'
                    : 'text-[#574140] hover:text-[#161a32]'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]">{item.icon}</span>
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleOffline}
            title={isOffline ? 'Switch to online mode' : 'Preview offline sync mode'}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold border transition-all whitespace-nowrap shrink-0 ${
              isOffline
                ? 'bg-[#ffeedd] text-[#8d4c00] border-[#fea52a]/50'
                : 'bg-[#e6f1fb] text-[#005db8] border-[#005db8]/20 hover:bg-[#dcebfa]'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">
              {isOffline ? 'cloud_off' : 'cloud_done'}
            </span>
            {isOffline ? 'Offline' : 'Synced'}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('share')}
            title="Share Journey"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0 ${
              screen === 'share'
                ? 'bg-[#ffdad7] text-[#ae2f34]'
                : 'bg-[#efeef9] text-[#161a32] hover:bg-[#e4e2f2]'
            }`}
          >
            <span className="material-symbols-outlined text-[19px]">share</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('offline')}
            title="Offline Sync"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors shrink-0 ${
              screen === 'offline'
                ? 'bg-[#ffeedd] text-[#8d4c00]'
                : 'bg-[#efeef9] text-[#161a32] hover:bg-[#e4e2f2]'
            }`}
          >
            <span className="material-symbols-outlined text-[19px]">sync</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('add-chapter')}
            className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-xs font-bold shadow-md shadow-[#ae2f34]/20 hover:opacity-95 transition-opacity whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            Add Chapter
          </button>

          {user ? (
            <button
              type="button"
              onClick={() => onNavigate('vault')}
              title={profile.displayName}
              className="w-9 h-9 rounded-full overflow-hidden ring-2 ring-[#ff6b6b]/40 hover:ring-[#ae2f34] transition-all shrink-0"
            >
              <SafeImage
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="w-full h-full object-cover"
                fallbackIcon="person"
              />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('sign-in')}
              className="px-3.5 py-1.5 rounded-full bg-[#161a32] text-white text-xs font-bold hover:bg-[#23284a] transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
