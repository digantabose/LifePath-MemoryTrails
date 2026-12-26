import React, { useEffect, useMemo, useState } from 'react';
import { AppScreen, ChapterCategory, LifeChapter } from '../types';
import { SafeImage } from '../components/SafeImage';
import { MediaPreview } from '../components/MediaPreview';

interface JourneyMapScreenProps {
  chapters: LifeChapter[];
  selectedChapterId: string;
  onSelectChapter: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onNavigate: (screen: AppScreen) => void;
  onShowToast: (msg: string) => void;
}

const FILTER_CHIPS: { id: 'all' | ChapterCategory; label: string }[] = [
  { id: 'all', label: 'All Trips' },
  { id: 'solo', label: 'Solo' },
  { id: 'milestone', label: 'Milestone' },
  { id: 'friends', label: 'Friends' },
  { id: 'relocation', label: 'Relocation' },
];

export const JourneyMapScreen: React.FC<JourneyMapScreenProps> = ({
  chapters,
  selectedChapterId,
  onSelectChapter,
  onToggleFavorite,
  onNavigate,
  onShowToast,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | ChapterCategory>('all');
  const [mapLayer, setMapLayer] = useState<'terrain' | 'vintage' | 'cobalt'>('terrain');
  const [isPlaying, setIsPlaying] = useState(true);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [progress, setProgress] = useState(66);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const orderedChapters = useMemo(
    () => [...chapters].sort((a, b) => a.year - b.year),
    [chapters],
  );

  const filteredChapters = useMemo(() => {
    if (activeFilter === 'all') return orderedChapters;
    const matched = orderedChapters.filter((c) => c.category === activeFilter);
    return matched.length > 0 ? matched : orderedChapters;
  }, [orderedChapters, activeFilter]);

  const activeChapter = useMemo(() => {
    return (
      chapters.find((c) => c.id === selectedChapterId) ??
      filteredChapters[filteredChapters.length - 1] ??
      chapters[0]
    );
  }, [chapters, filteredChapters, selectedChapterId]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setProgress((prev) => {
        const next = prev + 0.55 * speed;
        return next > 100 ? 0 : next;
      });
    }, 100);
    return () => window.clearInterval(timer);
  }, [isPlaying, speed]);

  const pathPoints = useMemo(() => {
    const pts = orderedChapters.map((c) => ({ x: c.mapX, y: c.mapY }));
    if (pts.length === 0) return '';
    if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 1; i < pts.length; i++) {
      const prev = pts[i - 1];
      const curr = pts[i];
      const midX = (prev.x + curr.x) / 2;
      const midY = (prev.y + curr.y) / 2 - 22;
      d += ` Q ${midX} ${midY}, ${curr.x} ${curr.y}`;
    }
    return d;
  }, [orderedChapters]);

  const planePos = useMemo(() => {
    if (orderedChapters.length < 2) {
      return { x: orderedChapters[0]?.mapX ?? 200, y: orderedChapters[0]?.mapY ?? 160, angle: 0 };
    }
    const t = progress / 100;
    const scaled = t * (orderedChapters.length - 1);
    const idx = Math.min(orderedChapters.length - 2, Math.floor(scaled));
    const localT = scaled - idx;
    const a = orderedChapters[idx];
    const b = orderedChapters[idx + 1];
    const x = a.mapX + (b.mapX - a.mapX) * localT;
    const y = a.mapY + (b.mapY - a.mapY) * localT - Math.sin(localT * Math.PI) * 16;
    const angle = Math.atan2(b.mapY - a.mapY, b.mapX - a.mapX) * (180 / Math.PI);
    return { x, y, angle };
  }, [orderedChapters, progress]);

  const mapSurfaceClass =
    mapLayer === 'cobalt'
      ? 'from-[#dceaf9] via-[#e7f1fb] to-[#cfe3f8]'
      : mapLayer === 'vintage'
        ? 'from-[#f8eedb] via-[#fbf4e4] to-[#f1e1c8]'
        : 'from-[#e9f2f7] via-[#f7f4ec] to-[#e4efe9]';

  const handleCycleLayer = () => {
    const next = mapLayer === 'terrain' ? 'vintage' : mapLayer === 'vintage' ? 'cobalt' : 'terrain';
    setMapLayer(next);
    onShowToast(`Map style set to ${next.charAt(0).toUpperCase() + next.slice(1)}`);
  };

  const handleJumpStep = (dir: -1 | 1) => {
    const idx = orderedChapters.findIndex((c) => c.id === activeChapter?.id);
    const nextIdx = (idx + dir + orderedChapters.length) % orderedChapters.length;
    const target = orderedChapters[nextIdx];
    if (target) {
      onSelectChapter(target.id);
      setProgress(Math.round((nextIdx / Math.max(1, orderedChapters.length - 1)) * 100));
    }
  };

  const handleCycleSpeed = () => {
    const next = speed === 1 ? 2 : speed === 2 ? 0.5 : 1;
    setSpeed(next);
  };

  if (!activeChapter) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pb-12 space-y-5 screen-enter">
      {/* Header row + category filter chips */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#ae2f34] mb-1">
            <span className="material-symbols-outlined text-[15px]">flight_takeoff</span>
            Animated Journey Map
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#161a32] tracking-tight">
            Your World, One Memory at a Time
          </h1>
          <p className="text-sm text-[#574140] mt-1">
            {chapters.length} chapters mapped across{' '}
            {new Set(chapters.map((c) => c.location.split(',').pop()?.trim())).size} regions
          </p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {FILTER_CHIPS.map((chip) => {
            const active = activeFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setActiveFilter(chip.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap shrink-0 border active:scale-95 ${
                  active
                    ? 'bg-[#161a32] text-white border-[#161a32] shadow-sm'
                    : 'bg-white text-[#574140] border-slate-200/80 hover:border-[#ae2f34]/40 hover:text-[#161a32]'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main split: Unobstructed Map + Playback Dock Below | Scrapbook Card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 xl:col-span-8 space-y-3">
          {/* Map Canvas — completely unobstructed on mobile! */}
          <div
            className={`relative w-full aspect-[4/3] sm:aspect-[16/10] rounded-[2rem] bg-gradient-to-br ${mapSurfaceClass} border border-white shadow-[0_18px_45px_rgba(22,26,50,0.08)] overflow-hidden transition-colors duration-500`}
          >
            <svg
              viewBox="0 0 400 320"
              className="w-full h-full object-cover select-none"
              role="img"
              aria-label="Interactive animated world memory map"
            >
              <defs>
                <linearGradient id="trailLineGrad" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#005db8" />
                  <stop offset="50%" stopColor="#fea52a" />
                  <stop offset="100%" stopColor="#ff6b6b" />
                </linearGradient>
                <filter id="glowSoft" x="-25%" y="-25%" width="150%" height="150%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Soft land silhouettes */}
              <path
                d="M 22 92 Q 55 48, 108 62 Q 128 84, 98 128 Q 74 164, 52 178 Q 20 140, 22 92 Z"
                fill="rgba(255,255,255,0.68)"
                stroke="rgba(22,26,50,0.06)"
                strokeWidth="1"
              />
              <path
                d="M 135 125 Q 178 96, 222 118 Q 238 164, 198 198 Q 148 214, 135 170 Z"
                fill="rgba(255,255,255,0.68)"
                stroke="rgba(22,26,50,0.06)"
                strokeWidth="1"
              />
              <path
                d="M 228 86 Q 282 58, 344 74 Q 382 108, 360 156 Q 318 176, 266 154 Q 222 132, 228 86 Z"
                fill="rgba(255,255,255,0.72)"
                stroke="rgba(22,26,50,0.06)"
                strokeWidth="1"
              />
              <path
                d="M 55 212 Q 95 202, 118 242 Q 108 278, 72 284 Q 38 260, 55 212 Z"
                fill="rgba(255,255,255,0.58)"
                stroke="rgba(22,26,50,0.06)"
                strokeWidth="1"
              />

              {/* Latitude / longitude lines */}
              {[64, 128, 192, 256].map((y) => (
                <line
                  key={`lat-${y}`}
                  x1="0"
                  y1={y}
                  x2="400"
                  y2={y}
                  stroke="rgba(22,26,50,0.05)"
                  strokeDasharray="3 6"
                />
              ))}
              {[80, 160, 240, 320].map((x) => (
                <line
                  key={`lon-${x}`}
                  x1={x}
                  y1="0"
                  x2={x}
                  y2="320"
                  stroke="rgba(22,26,50,0.05)"
                  strokeDasharray="3 6"
                />
              ))}

              {/* Animated route glow + marching dashes */}
              {pathPoints && (
                <>
                  <path
                    d={pathPoints}
                    fill="none"
                    stroke="url(#trailLineGrad)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    opacity="0.24"
                    className={isPlaying ? 'animate-trail-glow' : ''}
                    filter="url(#glowSoft)"
                  />
                  <path
                    d={pathPoints}
                    fill="none"
                    stroke="url(#trailLineGrad)"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    className={isPlaying ? 'animate-dash-trail' : ''}
                  />
                </>
              )}

              {/* Waypoint pins */}
              {orderedChapters.map((ch) => {
                const isSelected = ch.id === activeChapter.id;
                const isVisible =
                  activeFilter === 'all' || ch.category === activeFilter || isSelected;
                return (
                  <g
                    key={ch.id}
                    transform={`translate(${ch.mapX}, ${ch.mapY})`}
                    onClick={() => onSelectChapter(ch.id)}
                    style={{
                      cursor: 'pointer',
                      opacity: isVisible ? 1 : 0.32,
                      transition: 'opacity 0.25s ease',
                    }}
                  >
                    {isSelected && (
                      <circle
                        r="14"
                        fill="#ff6b6b"
                        opacity="0.3"
                        className="radar-ring"
                        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
                      />
                    )}
                    <circle
                      r={isSelected ? 10 : 7}
                      fill={isSelected ? '#ae2f34' : '#ffffff'}
                      stroke={isSelected ? '#ffffff' : '#005db8'}
                      strokeWidth="3"
                    />
                    <g transform="translate(0, -18)">
                      <rect
                        x="-32"
                        y="-12"
                        width="64"
                        height="18"
                        rx="9"
                        fill={isSelected ? '#161a32' : 'rgba(255,255,255,0.95)'}
                        stroke={isSelected ? 'none' : 'rgba(22,26,50,0.12)'}
                      />
                      <text
                        textAnchor="middle"
                        y="0.5"
                        fontSize="8.5"
                        fontWeight="800"
                        fill={isSelected ? '#ffffff' : '#161a32'}
                        style={{ fontFamily: 'Plus Jakarta Sans, sans-serif' }}
                      >
                        {ch.shortLabel}
                      </text>
                    </g>
                  </g>
                );
              })}

              {/* Smooth plane marker */}
              <g transform={`translate(${planePos.x}, ${planePos.y}) rotate(${planePos.angle})`}>
                <circle r="10" fill="#fea52a" opacity="0.28" />
                <path
                  d="M 8 0 L -5 -6 L -2 0 L -5 6 Z"
                  fill="#ae2f34"
                  stroke="#ffffff"
                  strokeWidth="1.2"
                />
              </g>
            </svg>

            {/* Compact top-left coordinates badge */}
            <div className="absolute top-3 left-3 sm:top-4 sm:left-4 bg-white/92 backdrop-blur-md px-2.5 py-1.5 sm:px-3.5 sm:py-2 rounded-2xl shadow-md border border-slate-200/70 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#ff6b6b] animate-pulse shrink-0" />
              <div className="leading-tight">
                <p className="text-[10px] sm:text-[11px] font-extrabold text-[#161a32] whitespace-nowrap">
                  {activeChapter.shortLabel}
                </p>
                <p className="hidden sm:block text-[10px] font-medium text-[#574140] tabular-nums">
                  {activeChapter.coordinates}
                </p>
              </div>
            </div>

            {/* Compact top-right map controls */}
            <div className="absolute top-3 right-3 sm:top-4 sm:right-4 flex flex-col gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={handleCycleLayer}
                title="Switch map layer"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/92 backdrop-blur-md border border-slate-200/70 shadow-md flex items-center justify-center text-[#161a32] hover:text-[#ae2f34] active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-[18px] sm:text-[20px]">layers</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onSelectChapter(orderedChapters[orderedChapters.length - 1].id);
                  setProgress(100);
                  onShowToast('Centered on latest chapter');
                }}
                title="Recenter trail"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/92 backdrop-blur-md border border-slate-200/70 shadow-md flex items-center justify-center text-[#161a32] hover:text-[#ae2f34] active:scale-95 transition-all"
              >
                <span className="material-symbols-outlined text-[18px] sm:text-[20px]">my_location</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reels')}
                title="Open Story Reel Studio"
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#ae2f34] to-[#ff6b6b] shadow-md flex items-center justify-center text-white hover:scale-105 active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-[18px] sm:text-[20px]">movie</span>
              </button>
            </div>
          </div>

          {/* Playback controller docked CLEANLY BELOW the map on mobile & desktop */}
          <div className="bg-white rounded-2xl p-2.5 sm:px-4 shadow-[0_8px_28px_rgba(22,26,50,0.06)] border border-slate-200/80 flex items-center gap-2.5 sm:gap-3">
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleJumpStep(-1)}
                aria-label="Previous stop"
                className="w-8 h-8 rounded-full hover:bg-[#efeef9] active:scale-95 flex items-center justify-center text-[#161a32] transition-all"
              >
                <span className="material-symbols-outlined text-[19px]">skip_previous</span>
              </button>
              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label={isPlaying ? 'Pause trail playback' : 'Play trail playback'}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#ae2f34] to-[#ff6b6b] text-white flex items-center justify-center shadow-md active:scale-95 transition-transform"
              >
                <span className="material-symbols-outlined text-[20px]">
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => handleJumpStep(1)}
                aria-label="Next stop"
                className="w-8 h-8 rounded-full hover:bg-[#efeef9] active:scale-95 flex items-center justify-center text-[#161a32] transition-all"
              >
                <span className="material-symbols-outlined text-[19px]">skip_next</span>
              </button>
            </div>

            <div className="flex-1 min-w-0 flex items-center gap-2 sm:gap-3">
              <span className="text-[11px] font-bold text-[#574140] tabular-nums whitespace-nowrap">
                {orderedChapters[0]?.year}
              </span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(progress)}
                onChange={(e) => setProgress(Number(e.target.value))}
                aria-label="Journey timeline scrubber"
                className="flex-1 min-w-0 accent-[#ae2f34] h-1.5 rounded-full cursor-pointer"
              />
              <span className="text-[11px] font-bold text-[#574140] tabular-nums whitespace-nowrap">
                {orderedChapters[orderedChapters.length - 1]?.year}
              </span>
            </div>

            <button
              type="button"
              onClick={handleCycleSpeed}
              className="px-2.5 sm:px-3 py-1 rounded-full bg-[#efeef9] hover:bg-[#e3e1f2] text-[11px] font-extrabold text-[#161a32] tabular-nums shrink-0 whitespace-nowrap active:scale-95 transition-all"
            >
              {speed}x
            </button>
          </div>

          {/* Quick chapter strip */}
          <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar pb-1 pt-0.5">
            {orderedChapters.map((ch) => {
              const selected = ch.id === activeChapter.id;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onSelectChapter(ch.id)}
                  className={`flex items-center gap-2.5 p-2 pr-4 rounded-2xl border transition-all shrink-0 text-left active:scale-95 ${
                    selected
                      ? 'bg-[#161a32] text-white border-[#161a32] shadow-md'
                      : 'bg-white text-[#161a32] border-slate-200/80 hover:border-[#ff6b6b]/50'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl overflow-hidden shrink-0">
                    <SafeImage
                      src={ch.photos[0]?.url}
                      alt={ch.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold whitespace-nowrap">{ch.shortLabel}</p>
                    <p
                      className={`text-[10px] font-medium whitespace-nowrap ${
                        selected ? 'text-white/75' : 'text-[#574140]'
                      }`}
                    >
                      {ch.categoryLabel}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active milestone scrapbook card */}
        <aside
          key={activeChapter.id}
          className="lg:col-span-5 xl:col-span-4 bg-white rounded-[2rem] border border-slate-200/70 shadow-[0_18px_45px_rgba(22,26,50,0.08)] overflow-hidden screen-enter"
        >
          <div className="relative h-56 overflow-hidden">
            <MediaPreview
              media={activeChapter.photos[0]}
              alt={activeChapter.title}
              autoPlay
              muted
              loop
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#161a32]/80 via-[#161a32]/15 to-transparent pointer-events-none" />
            <button
              type="button"
              onClick={() => onToggleFavorite(activeChapter.id)}
              aria-label={activeChapter.isFavorite ? 'Remove favorite' : 'Favorite chapter'}
              className="absolute top-3.5 right-3.5 w-10 h-10 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center shadow-md active:scale-90 transition-transform"
            >
              <span
                className={`material-symbols-outlined text-[21px] ${
                  activeChapter.isFavorite ? 'text-[#ae2f34] filled' : 'text-[#574140]'
                }`}
              >
                favorite
              </span>
            </button>
            <div className="absolute bottom-3.5 left-4 right-4 text-white pointer-events-none">
              <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#ffd399]">
                <span>{activeChapter.dateLabel}</span>
                <span>•</span>
                <span>{activeChapter.durationLabel}</span>
              </div>
              <h2 className="text-xl font-extrabold leading-tight mt-0.5">{activeChapter.title}</h2>
              <p className="text-xs text-white/85 flex items-center gap-1 mt-0.5">
                <span className="material-symbols-outlined text-[14px]">location_on</span>
                {activeChapter.location}
              </p>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <p className="text-sm text-[#574140] leading-relaxed">{activeChapter.summary}</p>

            {/* Media strip */}
            {activeChapter.photos.length > 1 && (
              <div className="grid grid-cols-3 gap-2">
                {activeChapter.photos.slice(0, 3).map((photo) => (
                  <div
                    key={photo.id}
                    className="relative aspect-square rounded-xl overflow-hidden bg-[#efeef9] ring-1 ring-slate-200/70"
                  >
                    <MediaPreview
                      media={photo}
                      alt={photo.caption}
                      muted
                      loop
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                    />
                    {photo.mediaType === 'video' && (
                      <span className="absolute bottom-1 right-1 w-5 h-5 rounded-full bg-[#161a32]/80 text-white flex items-center justify-center">
                        <span className="material-symbols-outlined text-[12px]">play_arrow</span>
                      </span>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Mini audio waveform toggle */}
            <button
              type="button"
              onClick={() => {
                setIsAudioPlaying((a) => !a);
                onShowToast(
                  isAudioPlaying
                    ? 'Paused ambient memory note'
                    : `Playing "${activeChapter.audioTitle}"`,
                );
              }}
              className="w-full flex items-center gap-3 p-3 rounded-2xl bg-[#efeef9]/80 hover:bg-[#e7e5f5] active:scale-[0.99] transition-all text-left"
            >
              <div className="w-9 h-9 rounded-full bg-[#005db8] text-white flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[19px]">
                  {isAudioPlaying ? 'pause' : 'volume_up'}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-[#161a32] truncate">
                  {activeChapter.audioTitle}
                </p>
                <div className="flex items-end gap-1 h-4 mt-1">
                  {[0.4, 0.9, 0.6, 1, 0.5, 0.85, 0.45, 0.75, 0.55].map((h, i) => (
                    <span
                      key={i}
                      style={{ height: `${h * 100}%`, transformOrigin: 'bottom' }}
                      className={`w-1 rounded-full bg-[#005db8]/75 ${
                        isAudioPlaying ? `eq-bar-${(i % 5) + 1}` : ''
                      }`}
                    />
                  ))}
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#574140] tabular-nums shrink-0">
                {activeChapter.audioDuration}
              </span>
            </button>

            {/* Primary CTA buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onNavigate('chapter-book')}
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-xs font-bold shadow-md hover:opacity-95 active:scale-95 transition-all whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[17px]">auto_stories</span>
                Read Story
              </button>
              <button
                type="button"
                onClick={() => onNavigate('reels')}
                className="flex items-center justify-center gap-1.5 py-3 px-4 rounded-full bg-[#efeef9] text-[#161a32] text-xs font-bold hover:bg-[#e3e1f2] active:scale-95 transition-all whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[17px]">play_circle</span>
                Play Reel
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
