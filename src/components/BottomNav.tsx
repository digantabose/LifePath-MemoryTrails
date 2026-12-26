import React from 'react';
import { AppScreen } from '../types';

interface BottomNavProps {
  screen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ screen, onNavigate }) => {
  const isTabActive = (id: AppScreen) => screen === id;

  return (
    <div className="fixed bottom-4 left-0 right-0 z-50 flex justify-center px-4 pointer-events-none lg:hidden pb-safe">
      <nav
        aria-label="Primary navigation"
        className="pointer-events-auto flex items-center justify-between gap-1 bg-white/95 backdrop-blur-xl rounded-full px-3 py-2 shadow-[0_12px_36px_rgba(22,26,50,0.16)] border border-slate-200/80 w-full max-w-[390px]"
      >
        <button
          type="button"
          onClick={() => onNavigate('map')}
          className={`flex flex-col items-center justify-center min-w-[54px] py-1.5 rounded-full transition-all ${
            isTabActive('map') ? 'text-[#ae2f34] bg-[#ffdad7]/50' : 'text-[#574140]'
          }`}
        >
          <span className="material-symbols-outlined text-[21px]">map</span>
          <span className="text-[10px] font-bold mt-0.5 whitespace-nowrap">Map</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('timeline')}
          className={`flex flex-col items-center justify-center min-w-[54px] py-1.5 rounded-full transition-all ${
            isTabActive('timeline') ? 'text-[#ae2f34] bg-[#ffdad7]/50' : 'text-[#574140]'
          }`}
        >
          <span className="material-symbols-outlined text-[21px]">timeline</span>
          <span className="text-[10px] font-bold mt-0.5 whitespace-nowrap">Timeline</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('add-chapter')}
          aria-label="Add Life Chapter"
          className="w-12 h-12 -mt-5 rounded-full bg-gradient-to-br from-[#ae2f34] to-[#ff6b6b] text-white shadow-lg shadow-[#ae2f34]/35 flex items-center justify-center hover:scale-105 active:scale-95 transition-transform border-4 border-white shrink-0"
        >
          <span className="material-symbols-outlined text-[24px]">add</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('reels')}
          className={`flex flex-col items-center justify-center min-w-[54px] py-1.5 rounded-full transition-all ${
            isTabActive('reels') ? 'text-[#ae2f34] bg-[#ffdad7]/50' : 'text-[#574140]'
          }`}
        >
          <span className="material-symbols-outlined text-[21px]">movie</span>
          <span className="text-[10px] font-bold mt-0.5 whitespace-nowrap">Reels</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('vault')}
          className={`flex flex-col items-center justify-center min-w-[54px] py-1.5 rounded-full transition-all ${
            isTabActive('vault') ? 'text-[#ae2f34] bg-[#ffdad7]/50' : 'text-[#574140]'
          }`}
        >
          <span className="material-symbols-outlined text-[21px]">person</span>
          <span className="text-[10px] font-bold mt-0.5 whitespace-nowrap">Vault</span>
        </button>
      </nav>
    </div>
  );
};
