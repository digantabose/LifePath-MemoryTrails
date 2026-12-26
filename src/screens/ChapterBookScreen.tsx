import React, { useMemo, useState } from 'react';
import { AppScreen, LifeChapter } from '../types';
import { MediaPreview } from '../components/MediaPreview';
import { ConfirmModal } from '../components/ConfirmModal';
import { RouteAndBudgetSection } from '../components/RouteAndBudgetSection';
import { sanitizeMediaUrl } from '../utils/urlSafety';

interface ChapterBookScreenProps {
  chapters: LifeChapter[];
  selectedChapterId: string;
  onSelectChapter: (id: string) => void;
  onEditChapter: (chapter: LifeChapter) => void;
  onDeleteChapter: (id: string) => void;
  onNavigate: (screen: AppScreen) => void;
  onAddMoodTag: (chapterId: string, tag: string) => void;
  onShowToast: (msg: string) => void;
}

const STICKER_PRESETS = ['Grateful', 'Bucket List', 'Rainy Magic', 'Best Meal', 'Hidden Gem', 'Golden Hour'];

export const ChapterBookScreen: React.FC<ChapterBookScreenProps> = ({
  chapters,
  selectedChapterId,
  onSelectChapter,
  onEditChapter,
  onDeleteChapter,
  onNavigate,
  onAddMoodTag,
  onShowToast,
}) => {
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioSpeed, setAudioSpeed] = useState<1 | 1.25 | 1.5>(1);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const currentIdx = useMemo(
    () => Math.max(0, chapters.findIndex((c) => c.id === selectedChapterId)),
    [chapters, selectedChapterId],
  );
  const chapter = chapters[currentIdx] ?? chapters[0];

  if (!chapter) return null;

  const prevChapter = chapters[(currentIdx - 1 + chapters.length) % chapters.length];
  const nextChapter = chapters[(currentIdx + 1) % chapters.length];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pb-14 space-y-6">
      {/* Header metadata bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate('timeline')}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#574140] hover:text-[#161a32]"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          Back to Timeline
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onEditChapter(chapter)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#e6f1fb] text-[#005db8] text-xs font-bold hover:bg-[#d5e7f9] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">edit</span>
            Edit
          </button>
          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#ffdad7] text-[#ae2f34] text-xs font-bold hover:bg-[#ffcbc6] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">delete</span>
            Delete
          </button>
          <button
            type="button"
            onClick={() => setShowStickerPicker((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#ffeedd] text-[#8d4c00] text-xs font-bold hover:bg-[#ffe2c7] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">add_reaction</span>
            Sticker
          </button>
          <button
            type="button"
            onClick={() => onNavigate('share')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#161a32] text-white text-xs font-bold hover:bg-[#23284a] whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[16px]">share</span>
            Share
          </button>
        </div>
      </div>

      {/* Chapter Title Hero */}
      <section className="bg-white rounded-[2.2rem] border border-slate-200/75 shadow-[0_18px_45px_rgba(22,26,50,0.06)] p-6 sm:p-8 space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="px-3 py-1 rounded-full bg-[#ffdad7] text-[#ae2f34]">{chapter.categoryLabel}</span>
          <span className="px-3 py-1 rounded-full bg-[#efeef9] text-[#161a32] tabular-nums">{chapter.dateLabel}</span>
          <span className="px-3 py-1 rounded-full bg-[#e6f1fb] text-[#005db8]">{chapter.weatherLabel}</span>
        </div>

        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#161a32] tracking-tight">
            {chapter.title}
          </h1>
          <p className="text-sm text-[#574140] mt-2 leading-relaxed max-w-2xl">{chapter.summary}</p>
        </div>

        {/* Tagged travelers chips if present */}
        {chapter.travelers && chapter.travelers.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold text-[#574140]">With:</span>
            {chapter.travelers.map((t) => (
              <span
                key={t.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#fbf8ff] border border-slate-200 text-xs font-bold text-[#161a32]"
              >
                <span className="w-5 h-5 rounded-full bg-[#efeef9] text-[9px] font-extrabold flex items-center justify-center">
                  {t.initials}
                </span>
                {t.name}
                {t.status === 'invited' && (
                  <span className="text-[9px] text-[#8d4c00] uppercase">Invited</span>
                )}
              </span>
            ))}
          </div>
        )}

        {/* 3-up metadata cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-2xl bg-[#fbf8ff] border border-slate-200/70 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ffdad7] text-[#ae2f34] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">location_on</span>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#574140]">Location</p>
              <p className="text-xs font-extrabold text-[#161a32] truncate">{chapter.location}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#fbf8ff] border border-slate-200/70 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#e6f1fb] text-[#005db8] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">group</span>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#574140]">Companions</p>
              <p className="text-xs font-extrabold text-[#161a32] truncate">{chapter.companions}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#fbf8ff] border border-slate-200/70 p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#ffeedd] text-[#8d4c00] flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">directions_walk</span>
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#574140]">Footsteps</p>
              <p className="text-xs font-extrabold text-[#161a32] tabular-nums">
                {chapter.stepsCount.toLocaleString()} steps
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('map')}
          className="w-full rounded-2xl bg-gradient-to-r from-[#e6f1fb] via-[#f3f0fc] to-[#ffeedd] border border-slate-200/70 p-4 flex items-center justify-between gap-3 hover:shadow-md transition-shadow text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-[#005db8] text-white flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-[20px]">map</span>
            </div>
            <div>
              <p className="text-xs font-extrabold text-[#161a32]">Trace this trail on the animated map</p>
              <p className="text-[11px] text-[#574140] tabular-nums">{chapter.coordinates}</p>
            </div>
          </div>
          <span className="px-4 py-1.5 rounded-full bg-white text-[#005db8] text-xs font-bold shadow-sm whitespace-nowrap shrink-0">
            View Trail
          </span>
        </button>
      </section>

      {/* Washi-taped Polaroid Keepsakes */}
      <section className="space-y-4">
        <h2 className="text-xl font-extrabold text-[#161a32]">Keepsake Polaroids & Clips</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {chapter.photos.map((photo, idx) => (
            <div
              key={photo.id}
              className={`relative bg-white p-3 pb-5 rounded-2xl shadow-[0_14px_30px_rgba(22,26,50,0.09)] border border-slate-200/80 transition-transform hover:rotate-0 ${
                idx % 2 === 0 ? '-rotate-1' : 'rotate-1'
              }`}
            >
              <div
                className={`absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-5 rounded-sm opacity-75 shadow-sm ${
                  idx % 3 === 0 ? 'bg-[#ffd1a1] -rotate-2' : idx % 3 === 1 ? 'bg-[#ffb3b8] rotate-2' : 'bg-[#b3d4f5] -rotate-1'
                }`}
              />
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#efeef9]">
                <MediaPreview
                  media={photo}
                  alt={photo.caption}
                  controls={photo.mediaType === 'video'}
                  muted
                  loop
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="mt-3 flex items-start justify-between gap-2">
                <div>
                  <p className="text-sm font-extrabold text-[#161a32]">{photo.caption}</p>
                  {photo.camera && (
                    <p className="text-[11px] text-[#574140] mt-0.5">{photo.camera}</p>
                  )}
                </div>
                {photo.time && (
                  <span className="text-[10px] font-bold text-[#574140] bg-[#efeef9] px-2 py-0.5 rounded-full tabular-nums whitespace-nowrap">
                    {photo.time}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Route Legs & Expense/Budget Tracker (live currency converter) */}
      {(chapter.routeLegs?.length || chapter.expenses?.length || chapter.budget) && (
        <RouteAndBudgetSection
          routeLegs={chapter.routeLegs ?? []}
          expenses={chapter.expenses ?? []}
          budget={chapter.budget ?? 1000}
          baseCurrency={chapter.baseCurrency ?? 'USD'}
          editable={false}
        />
      )}

      {/* Journal Reflection & Audio Memory */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#fffaf3] rounded-[2rem] border border-[#f0dfc8] p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8d4c00]">
            <span className="material-symbols-outlined text-[18px]">edit_note</span>
            Journal Reflection
          </div>
          <blockquote className="font-serif italic text-xl sm:text-2xl text-[#161a32] leading-snug">
            “{chapter.journalQuote}”
          </blockquote>
          <p className="text-sm text-[#574140] leading-relaxed">{chapter.journalBody}</p>

          <div className="flex flex-wrap gap-2 pt-2">
            {chapter.moodTags.map((tag) => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full bg-white border border-[#ebd7bc] text-xs font-bold text-[#8d4c00]"
              >
                #{tag}
              </span>
            ))}
          </div>

          {showStickerPicker && (
            <div className="pt-2 border-t border-[#f0dfc8]">
              <p className="text-[11px] font-bold text-[#574140] mb-2">Tap a sticker tag to add:</p>
              <div className="flex flex-wrap gap-2">
                {STICKER_PRESETS.filter((s) => !chapter.moodTags.includes(s)).map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      onAddMoodTag(chapter.id, preset);
                      setShowStickerPicker(false);
                    }}
                    className="px-3 py-1.5 rounded-full bg-[#fea52a] text-[#161a32] text-xs font-extrabold hover:opacity-90"
                  >
                    + {preset}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-[2rem] border border-slate-200/75 p-6 shadow-sm flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#005db8]">
                <span className="material-symbols-outlined text-[18px]">graphic_eq</span>
                Audio Memory
              </span>
              <button
                type="button"
                onClick={() => setAudioSpeed((s) => (s === 1 ? 1.25 : s === 1.25 ? 1.5 : 1))}
                className="px-2.5 py-1 rounded-full bg-[#e6f1fb] text-[#005db8] text-[11px] font-extrabold tabular-nums"
              >
                {audioSpeed}x
              </button>
            </div>
            <h3 className="text-lg font-extrabold text-[#161a32]">{chapter.audioTitle}</h3>
            <p className="text-xs italic font-serif text-[#574140]">“{chapter.audioTranscript}”</p>
          </div>

          {sanitizeMediaUrl(chapter.audioUrl, true) ? (
            <div className="rounded-2xl bg-[#efeef9] p-3">
              <audio controls src={sanitizeMediaUrl(chapter.audioUrl, true)} className="w-full h-10" />
            </div>
          ) : (
            <div className="rounded-2xl bg-[#efeef9] p-4 flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsAudioPlaying((p) => !p);
                  onShowToast(isAudioPlaying ? 'Paused voice memo' : `Playing "${chapter.audioTitle}"`);
                }}
                className="w-11 h-11 rounded-full bg-[#005db8] text-white flex items-center justify-center shadow-md shrink-0"
              >
                <span className="material-symbols-outlined text-[24px]">
                  {isAudioPlaying ? 'pause' : 'play_arrow'}
                </span>
              </button>
              <div className="flex-1 flex items-end gap-1 h-9">
                {[0.35, 0.7, 0.5, 1, 0.65, 0.85, 0.4, 0.9, 0.55, 0.75, 0.45, 0.8, 0.6, 0.5].map((h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h * 100}%`, transformOrigin: 'bottom' }}
                    className={`flex-1 rounded-full bg-[#005db8]/75 ${isAudioPlaying ? `eq-bar-${(i % 5) + 1}` : ''}`}
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-[#161a32] tabular-nums">{chapter.audioDuration}</span>
            </div>
          )}
        </div>
      </div>

      {/* Previous / Next chapter pagination */}
      {chapters.length > 1 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => onSelectChapter(prevChapter.id)}
            className="flex items-center gap-3 p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-[#ae2f34]/40 text-left transition-all"
          >
            <span className="material-symbols-outlined text-[#574140]">arrow_back</span>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#574140]">Previous Chapter</p>
              <p className="text-sm font-extrabold text-[#161a32] truncate">{prevChapter.title}</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onSelectChapter(nextChapter.id)}
            className="flex items-center justify-end gap-3 p-4 rounded-2xl bg-white border border-slate-200/80 hover:border-[#ae2f34]/40 text-right transition-all"
          >
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#574140]">Next Chapter</p>
              <p className="text-sm font-extrabold text-[#161a32] truncate">{nextChapter.title}</p>
            </div>
            <span className="material-symbols-outlined text-[#574140]">arrow_forward</span>
          </button>
        </div>
      )}

      <ConfirmModal
        open={showDeleteModal}
        title="Delete this chapter?"
        description={`"${chapter.title}" will be permanently removed from your timeline and map.`}
        confirmLabel="Delete Chapter"
        onCancel={() => setShowDeleteModal(false)}
        onConfirm={() => {
          setShowDeleteModal(false);
          onDeleteChapter(chapter.id);
        }}
      />
    </div>
  );
};
