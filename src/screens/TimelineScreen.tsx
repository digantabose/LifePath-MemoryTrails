import React, { useMemo, useState } from 'react';
import { AppScreen, LifeChapter } from '../types';
import { SafeImage } from '../components/SafeImage';

import { ConfirmModal } from '../components/ConfirmModal';

interface TimelineScreenProps {
  chapters: LifeChapter[];
  onSelectChapter: (id: string) => void;
  onEditChapter: (chapter: LifeChapter) => void;
  onDeleteChapter: (id: string) => void;
  onNavigate: (screen: AppScreen) => void;
  onToggleFavorite: (id: string) => void;
}

export const TimelineScreen: React.FC<TimelineScreenProps> = ({
  chapters,
  onSelectChapter,
  onEditChapter,
  onDeleteChapter,
  onNavigate,
  onToggleFavorite,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedYear, setSelectedYear] = useState<'all' | number>('all');
  const [pendingDelete, setPendingDelete] = useState<LifeChapter | null>(null);

  const years = useMemo(
    () => Array.from(new Set(chapters.map((c) => c.year))).sort((a, b) => b - a),
    [chapters],
  );

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...chapters]
      .sort((a, b) => b.year - a.year || a.orderIndex - b.orderIndex)
      .filter((c) => {
        if (selectedYear !== 'all' && c.year !== selectedYear) return false;
        if (!q) return true;
        return (
          c.title.toLowerCase().includes(q) ||
          c.location.toLowerCase().includes(q) ||
          c.summary.toLowerCase().includes(q) ||
          c.categoryLabel.toLowerCase().includes(q)
        );
      });
  }, [chapters, searchQuery, selectedYear]);

  const totalPhotos = chapters.reduce((acc, c) => acc + c.photos.length, 0);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pb-14 space-y-6">
      {/* Stats gradient banner */}
      <section className="rounded-[2rem] bg-gradient-to-br from-[#ae2f34] via-[#d94a4f] to-[#fea52a] p-6 sm:p-8 text-white shadow-[0_18px_40px_rgba(174,47,52,0.22)] relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-white/15 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/85">
              Story Timeline Trail
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1 tracking-tight">
              Every Chapter in Sequence
            </h1>
            <p className="text-sm text-white/85 mt-1 max-w-md">
              Browse milestones, keepsake polaroids, and voice notes from your first flight to today.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-3 sm:gap-5 shrink-0">
            <div className="bg-white/18 backdrop-blur-md rounded-2xl px-3.5 py-2.5 text-center">
              <p className="text-xl font-extrabold tabular-nums">{chapters.length}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/80">Chapters</p>
            </div>
            <div className="bg-white/18 backdrop-blur-md rounded-2xl px-3.5 py-2.5 text-center">
              <p className="text-xl font-extrabold tabular-nums">{years.length}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/80">Years</p>
            </div>
            <div className="bg-white/18 backdrop-blur-md rounded-2xl px-3.5 py-2.5 text-center">
              <p className="text-xl font-extrabold tabular-nums">{totalPhotos}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/80">Frames</p>
            </div>
          </div>
        </div>
      </section>

      {/* Search + Year chips */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[#574140] text-[20px]">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Kyoto, Barcelona, solo trip..."
            className="w-full pl-11 pr-10 py-2.5 rounded-full bg-white border border-slate-200/90 text-sm text-[#161a32] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#ae2f34]/30"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#574140] hover:text-[#161a32]"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedYear('all')}
            className={`px-4 py-2 rounded-full text-xs font-bold border transition-all whitespace-nowrap shrink-0 ${
              selectedYear === 'all'
                ? 'bg-[#161a32] text-white border-[#161a32]'
                : 'bg-white text-[#574140] border-slate-200/80 hover:border-[#ae2f34]/40'
            }`}
          >
            All Years
          </button>
          {years.map((yr) => (
            <button
              key={yr}
              type="button"
              onClick={() => setSelectedYear(yr)}
              className={`px-4 py-2 rounded-full text-xs font-bold border transition-all tabular-nums whitespace-nowrap shrink-0 ${
                selectedYear === yr
                  ? 'bg-[#161a32] text-white border-[#161a32]'
                  : 'bg-white text-[#574140] border-slate-200/80 hover:border-[#ae2f34]/40'
              }`}
            >
              {yr}
            </button>
          ))}
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-[2rem] border border-slate-200/70 p-10 text-center space-y-3">
          <span className="material-symbols-outlined text-4xl text-[#ae2f34]">search_off</span>
          <h2 className="text-lg font-extrabold text-[#161a32]">No chapters match that filter</h2>
          <p className="text-sm text-[#574140]">Try clearing your search or viewing all years.</p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setSelectedYear('all');
            }}
            className="mt-2 px-5 py-2.5 rounded-full bg-[#161a32] text-white text-xs font-bold"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        /* Continuous vertical gradient timeline */
        <div className="relative pl-8 sm:pl-12 space-y-8">
          <div className="absolute left-3 sm:left-4 top-3 bottom-3 w-[3px] rounded-full bg-gradient-to-b from-[#ff6b6b] via-[#fea52a] to-[#005db8]" />

          {filtered.map((ch, idx) => (
            <article key={ch.id} className="relative">
              {/* Node dot */}
              <div className="absolute -left-[27px] sm:-left-[39px] top-6 w-5 h-5 rounded-full bg-white border-4 border-[#ae2f34] shadow-md" />

              <div className="bg-white rounded-[2rem] border border-slate-200/75 shadow-[0_12px_32px_rgba(22,26,50,0.06)] p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold text-[#ae2f34] mb-1">
                      <span className="tabular-nums">{ch.dateLabel}</span>
                      <span className="text-slate-300">•</span>
                      <span className="text-[#005db8]">{ch.categoryLabel}</span>
                    </div>
                    <h2 className="text-xl font-extrabold text-[#161a32]">{ch.title}</h2>
                    <p className="text-xs text-[#574140] flex items-center gap-1 mt-0.5">
                      <span className="material-symbols-outlined text-[15px]">location_on</span>
                      {ch.location}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onEditChapter(ch)}
                      aria-label={`Edit ${ch.title}`}
                      title="Edit chapter"
                      className="w-9 h-9 rounded-full bg-[#e6f1fb] hover:bg-[#d5e7f9] text-[#005db8] flex items-center justify-center transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(ch)}
                      aria-label={`Delete ${ch.title}`}
                      title="Delete chapter"
                      className="w-9 h-9 rounded-full bg-[#efeef9] hover:bg-[#ffdad7] text-[#574140] hover:text-[#ae2f34] flex items-center justify-center transition-colors"
                    >
                      <span className="material-symbols-outlined text-[18px]">delete</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(ch.id)}
                      aria-label="Toggle favorite"
                      className="w-9 h-9 rounded-full bg-[#efeef9] hover:bg-[#ffdad7] flex items-center justify-center transition-colors"
                    >
                      <span
                        className={`material-symbols-outlined text-[19px] ${
                          ch.isFavorite ? 'text-[#ae2f34] filled' : 'text-[#574140]'
                        }`}
                      >
                        favorite
                      </span>
                    </button>
                  </div>
                </div>

                <p className="text-sm text-[#574140] leading-relaxed">{ch.summary}</p>

                {/* Varied editorial photo layouts matching Stitch */}
                {idx % 3 === 1 && ch.photos.length >= 2 ? (
                  <div className="flex gap-4 overflow-x-auto no-scrollbar py-2">
                    {ch.photos.slice(0, 4).map((photo, pIdx) => (
                      <div
                        key={photo.id}
                        className={`w-40 sm:w-44 shrink-0 bg-white p-2 pb-5 rounded-xl shadow-md border border-slate-200/70 ${
                          pIdx % 2 === 0 ? '-rotate-2' : 'rotate-2'
                        } hover:rotate-0 transition-transform`}
                      >
                        <div className="aspect-[4/3] rounded-lg overflow-hidden">
                          <SafeImage
                            src={photo.url}
                            alt={photo.caption}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <p className="text-[11px] font-bold text-[#161a32] text-center mt-2 truncate">
                          {photo.caption}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : ch.photos.length >= 4 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {ch.photos.slice(0, 4).map((photo, pIdx) => (
                      <div
                        key={photo.id}
                        className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-[#efeef9]"
                      >
                        <SafeImage
                          src={photo.url}
                          alt={photo.caption}
                          className="w-full h-full object-cover hover:scale-105 transition-transform"
                        />
                        {pIdx === 3 && ch.photoCountLabel && (
                          <div className="absolute inset-0 bg-[#161a32]/50 flex items-center justify-center text-white text-sm font-extrabold">
                            {ch.photoCountLabel}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[#efeef9]">
                    <SafeImage
                      src={ch.photos[0]?.url}
                      alt={ch.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChapter(ch.id);
                        onNavigate('map');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#efeef9] hover:bg-[#e2e0f3] text-[#161a32] text-xs font-bold whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[16px]">pin_drop</span>
                      Jump to Map
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectChapter(ch.id);
                        onNavigate('reels');
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#ffeedd] hover:bg-[#ffe1c4] text-[#8d4c00] text-xs font-bold whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-[16px]">play_arrow</span>
                      Play Chapter
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onSelectChapter(ch.id);
                      onNavigate('chapter-book');
                    }}
                    className="inline-flex items-center gap-1 text-xs font-extrabold text-[#ae2f34] hover:underline whitespace-nowrap"
                  >
                    Open Scrapbook
                    <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Floating Add Chapter CTA */}
      <div className="flex justify-center pt-2">
        <button
          type="button"
          onClick={() => onNavigate('add-chapter')}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-sm font-bold shadow-lg shadow-[#ae2f34]/25 hover:scale-[1.02] transition-transform"
        >
          <span className="material-symbols-outlined text-[20px]">add_location_alt</span>
          Add New Life Chapter
        </button>
      </div>

      <ConfirmModal
        open={Boolean(pendingDelete)}
        title="Delete this chapter?"
        description={
          pendingDelete
            ? `Are you sure you want to remove "${pendingDelete.title}" from your timeline? This cannot be undone.`
            : ''
        }
        confirmLabel="Delete Chapter"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) {
            onDeleteChapter(pendingDelete.id);
          }
          setPendingDelete(null);
        }}
      />
    </div>
  );
};
