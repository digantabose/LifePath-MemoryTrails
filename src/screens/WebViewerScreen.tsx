import React, { useState } from 'react';
import { GuestWish, LifeChapter } from '../types';
import { SafeImage } from '../components/SafeImage';

interface WebViewerScreenProps {
  chapters: LifeChapter[];
  wishes: GuestWish[];
  likesCount: number;
  allowGuestWishes: boolean;
  onLikeTrail: () => void;
  onAddWish: (message: string) => void;
  onShowToast: (msg: string) => void;
}

export const WebViewerScreen: React.FC<WebViewerScreenProps> = ({
  chapters,
  wishes,
  likesCount,
  allowGuestWishes,
  onLikeTrail,
  onAddWish,
  onShowToast,
}) => {
  const [activeIdx, setActiveIdx] = useState(Math.min(1, Math.max(0, chapters.length - 1)));
  const [is3D, setIs3D] = useState(true);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [wishText, setWishText] = useState('');

  const chapter = chapters[activeIdx] ?? chapters[0];
  if (!chapter) return null;

  const handleSubmitWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishText.trim()) return;
    onAddWish(wishText.trim());
    setWishText('');
  };

  return (
    <div className="max-w-[1380px] mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pb-12 space-y-5">
      {/* Desktop Web Viewer Companion header strip */}
      <div className="bg-white rounded-[1.8rem] border border-slate-200/80 px-5 py-4 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#ae2f34]">
            Web Viewer Companion
          </span>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#161a32]">
            Japan Autumn Odyssey 2024
          </h1>
        </div>

        {/* Mini waypoint dots */}
        <div className="flex items-center gap-2">
          {chapters.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              title={ch.title}
              className={`h-2.5 rounded-full transition-all ${
                idx === activeIdx ? 'w-8 bg-[#ae2f34]' : 'w-2.5 bg-slate-200 hover:bg-slate-300'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setIs3D((v) => !v);
              onShowToast(is3D ? 'Switched to 2D flat map' : 'Switched to 3D tilted trail');
            }}
            className={`px-3.5 py-2 rounded-full text-xs font-bold border transition-all whitespace-nowrap ${
              is3D
                ? 'bg-[#161a32] text-white border-[#161a32]'
                : 'bg-[#fbf8ff] text-[#161a32] border-slate-200'
            }`}
          >
            {is3D ? '3D Tour On' : '2D Map'}
          </button>
          <button
            type="button"
            onClick={onLikeTrail}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#ffdad7] text-[#ae2f34] text-xs font-extrabold hover:bg-[#ffcbc6] tabular-nums whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[17px] filled">favorite</span>
            {likesCount}
          </button>
        </div>
      </div>

      {/* Asymmetric 12-col split: 7-col Map & Ribbon | 5-col Polaroid Feed & Wishes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="relative rounded-[2.2rem] overflow-hidden border border-white shadow-[0_20px_50px_rgba(22,26,50,0.09)] aspect-[16/11] bg-gradient-to-br from-[#e3eef9] via-[#f8f5ec] to-[#e4efe7]">
            <SafeImage
              src={chapter.photos[0]?.url}
              alt={chapter.title}
              className={`absolute inset-0 w-full h-full object-cover opacity-35 transition-transform duration-700 ${
                is3D ? 'scale-105' : 'scale-100'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#161a32]/30 via-transparent to-white/40" />

            <svg viewBox="0 0 400 280" className="relative z-10 w-full h-full">
              <path
                d="M 55 215 Q 145 140, 220 155 T 345 70"
                fill="none"
                stroke="#ae2f34"
                strokeWidth="4"
                className="animate-dash-trail"
              />
              {chapters.map((ch, idx) => {
                const px = 55 + (idx * 290) / Math.max(1, chapters.length - 1);
                const py = 215 - (idx * 145) / Math.max(1, chapters.length - 1) - (idx % 2 === 1 ? 24 : 0);
                const selected = idx === activeIdx;
                return (
                  <g
                    key={ch.id}
                    transform={`translate(${px}, ${py})`}
                    onClick={() => setActiveIdx(idx)}
                    style={{ cursor: 'pointer' }}
                  >
                    {selected && (
                      <circle
                        r="14"
                        fill="#ff6b6b"
                        opacity="0.3"
                        className="radar-ring"
                        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                      />
                    )}
                    <circle
                      r={selected ? 10 : 7}
                      fill={selected ? '#ae2f34' : '#ffffff'}
                      stroke="#ffffff"
                      strokeWidth="3"
                    />
                    <rect x="-34" y="-30" width="68" height="19" rx="9.5" fill={selected ? '#161a32' : '#ffffff'} />
                    <text
                      textAnchor="middle"
                      y="-17"
                      fontSize="9"
                      fontWeight="800"
                      fill={selected ? '#ffffff' : '#161a32'}
                    >
                      {ch.shortLabel}
                    </text>
                  </g>
                );
              })}
            </svg>

            <div className="absolute bottom-4 left-4 right-4 z-20 bg-white/92 backdrop-blur-md rounded-2xl p-3.5 shadow-lg flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-[#161a32]">{chapter.title}</p>
                <p className="text-[11px] text-[#574140]">{chapter.location} • {chapter.dateLabel}</p>
              </div>
              <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-[#ffeedd] text-[#8d4c00] whitespace-nowrap">
                Stop {activeIdx + 1} of {chapters.length}
              </span>
            </div>
          </div>

          {/* Waypoint Ribbon Carousel */}
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
            {chapters.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setActiveIdx(idx)}
                className={`w-48 shrink-0 rounded-2xl p-2 bg-white border transition-all text-left flex items-center gap-2.5 ${
                  idx === activeIdx ? 'border-[#ae2f34] ring-2 ring-[#ae2f34]/15 shadow-md' : 'border-slate-200/80'
                }`}
              >
                <div className="w-12 h-12 rounded-xl overflow-hidden shrink-0">
                  <SafeImage src={ch.photos[0]?.url} alt={ch.title} className="w-full h-full object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#161a32] truncate">{ch.shortLabel}</p>
                  <p className="text-[10px] text-[#574140] truncate">{ch.categoryLabel}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right 5-col: Keepsakes, Ambient Audio, Journal, Live Guestbook */}
        <div className="lg:col-span-5 space-y-4">
          {/* Polaroid keepsakes */}
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {chapter.photos.slice(0, 2).map((p, idx) => (
                <div
                  key={p.id}
                  className={`relative bg-[#fbf8ff] p-2 pb-4 rounded-xl border border-slate-200/70 ${
                    idx === 0 ? '-rotate-1' : 'rotate-1'
                  }`}
                >
                  <div className="aspect-[4/3] rounded-lg overflow-hidden">
                    <SafeImage src={p.url} alt={p.caption} className="w-full h-full object-cover" />
                  </div>
                  <p className="text-[11px] font-bold text-[#161a32] text-center mt-1.5 truncate">
                    {p.caption}
                  </p>
                </div>
              ))}
            </div>

            {/* Ambient audio */}
            <button
              type="button"
              onClick={() => {
                setIsAudioPlaying((a) => !a);
                onShowToast(isAudioPlaying ? 'Paused ambient audio' : `Playing "${chapter.audioTitle}"`);
              }}
              className="w-full flex items-center gap-3 p-3 rounded-2xl bg-[#efeef9] hover:bg-[#e5e3f4] transition-colors"
            >
              <span className="w-9 h-9 rounded-full bg-[#005db8] text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[19px]">
                  {isAudioPlaying ? 'pause' : 'play_arrow'}
                </span>
              </span>
              <span className="flex-1 text-left text-xs font-bold text-[#161a32] truncate">
                {chapter.audioTitle}
              </span>
              <span className="text-[11px] font-bold text-[#574140] tabular-nums">{chapter.audioDuration}</span>
            </button>

            <blockquote className="font-serif italic text-sm text-[#161a32] bg-[#fffaf3] border border-[#f0dfc8] rounded-2xl p-4">
              “{chapter.journalQuote}”
            </blockquote>
          </div>

          {/* Family Stamps & Wishes Guestbook */}
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-[#161a32]">Family Stamps & Wishes</h2>
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#e6f1fb] text-[#005db8] tabular-nums">
                {wishes.length}
              </span>
            </div>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {wishes.map((w) => (
                <div key={w.id} className="flex items-start gap-2.5 p-3 rounded-2xl bg-[#fbf8ff] border border-slate-100">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold text-white shrink-0 ${
                      w.accent === 'tertiary'
                        ? 'bg-[#005db8]'
                        : w.accent === 'secondary'
                          ? 'bg-[#fea52a] text-[#161a32]'
                          : 'bg-[#ae2f34]'
                    }`}
                  >
                    {w.authorInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-extrabold text-[#161a32] truncate">{w.authorName}</p>
                      <span className="text-[10px] text-[#574140] whitespace-nowrap">{w.timeLabel}</span>
                    </div>
                    <p className="text-xs text-[#574140] mt-0.5 leading-relaxed">{w.message}</p>
                  </div>
                </div>
              ))}
            </div>

            {allowGuestWishes ? (
              <form onSubmit={handleSubmitWish} className="flex gap-2">
                <input
                  type="text"
                  value={wishText}
                  onChange={(e) => setWishText(e.target.value)}
                  placeholder="Leave a wish or postcard note..."
                  className="flex-1 px-3.5 py-2.5 rounded-full bg-[#fbf8ff] border border-slate-200 text-xs text-[#161a32] focus:outline-none focus:ring-2 focus:ring-[#ae2f34]/30"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-xs font-bold whitespace-nowrap"
                >
                  Stamp
                </button>
              </form>
            ) : (
              <p className="text-xs text-[#574140] italic">Guest wishes are paused in Sharing settings.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
