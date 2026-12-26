import React, { useEffect, useMemo, useState } from 'react';
import { LifeChapter, TransitionFx } from '../types';
import { SafeImage } from '../components/SafeImage';

interface ReelsScreenProps {
  chapters: LifeChapter[];
  selectedChapterId: string;
  onShowToast: (msg: string) => void;
}

const TRANSITION_OPTIONS: {
  id: TransitionFx;
  title: string;
  subtitle: string;
  icon: string;
  badge: string;
}[] = [
  { id: 'split', title: 'Multi-Stop Split Screen', subtitle: 'Dual camera arrival & departure', icon: 'splitscreen', badge: 'Live' },
  { id: 'flip', title: '3D Polaroid Flip', subtitle: 'Tactile keepsake card turn', icon: 'flip', badge: 'Classic' },
  { id: 'warp', title: 'Warp Zoom-Through', subtitle: 'Speed-lines hyperspace drop', icon: 'zoom_in', badge: 'FX' },
  { id: 'cloud', title: 'Clouds & Wind', subtitle: 'Soft aerial drift dissolve', icon: 'cloud', badge: 'Calm' },
  { id: 'film', title: 'Filmstrip Slide', subtitle: 'Analog 35mm sprocket pan', icon: 'theaters', badge: 'Retro' },
];

const CAMERA_MODES: { id: 'bird' | 'follow' | 'overview'; label: string; icon: string }[] = [
  { id: 'bird', label: '3D Bird', icon: 'flight' },
  { id: 'follow', label: 'Follow', icon: 'near_me' },
  { id: 'overview', label: 'Overview', icon: 'public' },
];

const REEL_STYLES = ['Warm Editorial', 'Kodak Gold', 'Cobalt Night', 'Minimal Map'];

export const ReelsScreen: React.FC<ReelsScreenProps> = ({
  chapters,
  selectedChapterId,
  onShowToast,
}) => {
  const ordered = useMemo(() => [...chapters].sort((a, b) => a.year - b.year), [chapters]);
  const initialIdx = Math.max(0, ordered.findIndex((c) => c.id === selectedChapterId));

  const [activeIdx, setActiveIdx] = useState(initialIdx);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [cameraMode, setCameraMode] = useState<'bird' | 'follow' | 'overview'>('bird');
  const [transitionFx, setTransitionFx] = useState<TransitionFx>('split');
  const [reelStyle, setReelStyle] = useState('Warm Editorial');
  const [segmentProgress, setSegmentProgress] = useState(0);
  const [fxPulseKey, setFxPulseKey] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  const currentChapter = ordered[activeIdx] ?? ordered[0];
  const nextChapter = ordered[(activeIdx + 1) % ordered.length] ?? ordered[0];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setSegmentProgress((prev) => {
        if (prev >= 100) {
          setActiveIdx((idx) => (idx + 1) % ordered.length);
          setFxPulseKey((k) => k + 1);
          return 0;
        }
        return prev + 2.2;
      });
    }, 120);
    return () => window.clearInterval(timer);
  }, [isPlaying, ordered.length]);

  const handleSelectFx = (fx: TransitionFx) => {
    setTransitionFx(fx);
    setFxPulseKey((k) => k + 1);
    if (fx === 'flip') {
      setIsFlipped((f) => !f);
    } else {
      setIsFlipped(false);
    }
    const label = TRANSITION_OPTIONS.find((t) => t.id === fx)?.title ?? fx;
    onShowToast(`Previewing ${label}`);
  };

  const panAnimClass =
    cameraMode === 'bird'
      ? 'animate-camera-bird'
      : cameraMode === 'follow'
        ? 'animate-camera-follow'
        : 'animate-camera-overview';

  const fxStageClass =
    transitionFx === 'warp'
      ? 'animate-warp-zoom'
      : transitionFx === 'cloud'
        ? 'animate-cloud-sweep'
        : transitionFx === 'film'
          ? 'animate-filmstrip'
          : '';

  const styleFilterClass =
    reelStyle === 'Kodak Gold'
      ? 'sepia-[0.22] saturate-125 contrast-105'
      : reelStyle === 'Cobalt Night'
        ? 'hue-rotate-[190deg] saturate-75 brightness-90'
        : reelStyle === 'Minimal Map'
          ? 'saturate-50 brightness-105'
          : '';

  if (!currentChapter) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#ae2f34] mb-1">
            <span className="material-symbols-outlined text-[15px]">movie_filter</span>
            Cinematic Story Reel Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#161a32] tracking-tight">
            Camera Panning & Stop Transitions
          </h1>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {REEL_STYLES.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => {
                setReelStyle(st);
                onShowToast(`Applied ${st} grade`);
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all whitespace-nowrap shrink-0 ${
                reelStyle === st
                  ? 'bg-[#161a32] text-white border-[#161a32]'
                  : 'bg-white text-[#574140] border-slate-200 hover:border-[#ae2f34]/40'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* 9:16 Vertical Cinematic Reel Player */}
        <div className="lg:col-span-5 flex justify-center">
          <div className="relative w-full max-w-[360px] aspect-[9/16] rounded-[2.4rem] bg-[#161a32] overflow-hidden shadow-[0_26px_60px_rgba(22,26,50,0.28)] border-[6px] border-[#161a32]">
            {/* Panning Background */}
            <div key={`${currentChapter.id}-${fxPulseKey}`} className={`absolute inset-0 ${panAnimClass} ${fxStageClass} ${styleFilterClass}`}>
              <SafeImage
                src={currentChapter.photos[0]?.url}
                alt={currentChapter.title}
                className="w-full h-full object-cover scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#161a32]/55 via-transparent to-[#161a32]/85" />
            </div>

            {/* Transition FX Overlay */}
            {transitionFx === 'warp' && (
              <div key={`warp-${fxPulseKey}`} className="absolute inset-0 pointer-events-none animate-flash-overlay bg-white/30" />
            )}
            {transitionFx === 'cloud' && (
              <div
                key={`cloud-${fxPulseKey}`}
                className="absolute inset-0 pointer-events-none bg-gradient-to-r from-white/50 via-transparent to-white/40 blur-xl"
              />
            )}

            {/* Floating emoji trail particles */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {['✈️', '🍁', '📸', '✨'].map((em, idx) => (
                <span
                  key={idx}
                  style={{
                    left: `${16 + idx * 21}%`,
                    bottom: `${22 + (idx % 2) * 14}%`,
                    animationDelay: `${idx * 0.7}s`,
                  }}
                  className="absolute text-xl drift-particle opacity-85"
                >
                  {em}
                </span>
              ))}
            </div>

            {/* Segmented top progress bars */}
            <div className="absolute top-3.5 left-4 right-4 z-20 flex gap-1.5">
              {ordered.map((ch, idx) => {
                const widthPct =
                  idx < activeIdx ? 100 : idx === activeIdx ? segmentProgress : 0;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    aria-label={`Jump to ${ch.shortLabel}`}
                    onClick={() => {
                      setActiveIdx(idx);
                      setSegmentProgress(0);
                      setFxPulseKey((k) => k + 1);
                    }}
                    className="flex-1 h-1 rounded-full bg-white/30 overflow-hidden cursor-pointer"
                  >
                    <div
                      className="h-full bg-white rounded-full transition-all duration-100"
                      style={{ width: `${widthPct}%` }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Stop Transition FX live banner */}
            <div className="absolute top-8 left-4 right-4 z-20 flex items-center justify-between gap-2">
              <div className="px-3 py-1 rounded-full bg-[#161a32]/70 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#fea52a] animate-pulse" />
                {TRANSITION_OPTIONS.find((t) => t.id === transitionFx)?.title}
              </div>
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? 'Unmute audio' : 'Mute audio'}
                className="w-8 h-8 rounded-full bg-[#161a32]/65 backdrop-blur-md text-white flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[17px]">
                  {isMuted ? 'volume_off' : 'volume_up'}
                </span>
              </button>
            </div>

            {/* Centerpiece interactive FX card */}
            <div className="absolute inset-x-4 top-24 z-20 flex justify-center">
              {transitionFx === 'split' ? (
                <div className="w-full grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-white/95 shadow-2xl border border-white/60">
                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden">
                    <SafeImage
                      src={currentChapter.photos[0]?.url}
                      alt={currentChapter.shortLabel}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#161a32]/80 text-white text-[9px] font-bold">
                      {currentChapter.shortLabel}
                    </span>
                  </div>
                  <div className="relative aspect-[3/4] rounded-xl overflow-hidden">
                    <SafeImage
                      src={nextChapter.photos[0]?.url}
                      alt={nextChapter.shortLabel}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-[#ae2f34] text-white text-[9px] font-bold">
                      Next: {nextChapter.shortLabel}
                    </span>
                  </div>
                </div>
              ) : transitionFx === 'flip' ? (
                <button
                  type="button"
                  onClick={() => setIsFlipped((f) => !f)}
                  className="w-52 bg-white p-2.5 pb-6 rounded-2xl shadow-2xl text-left transition-transform duration-500"
                  style={{ transform: isFlipped ? 'rotateY(180deg)' : 'rotate(-2deg)' }}
                >
                  <div className="aspect-[4/3] rounded-xl overflow-hidden">
                    <SafeImage
                      src={currentChapter.photos[isFlipped ? 1 : 0]?.url || currentChapter.photos[0]?.url}
                      alt={currentChapter.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <p className="text-[11px] font-extrabold text-[#161a32] mt-2 text-center">
                    {isFlipped ? 'Tap to flip front' : currentChapter.title}
                  </p>
                </button>
              ) : (
                <div className="px-4 py-2 rounded-2xl bg-[#161a32]/55 backdrop-blur-md border border-white/20 text-white text-center">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-[#fea52a]">
                    {cameraMode.toUpperCase()} CAMERA
                  </p>
                  <p className="text-xs font-extrabold">{currentChapter.location}</p>
                </div>
              )}
            </div>

            {/* Bottom caption & controls */}
            <div className="absolute bottom-4 left-4 right-4 z-20 space-y-3 text-white">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#ffd399]">
                  {currentChapter.dateLabel} • {currentChapter.categoryLabel}
                </p>
                <h2 className="text-lg font-extrabold leading-tight">{currentChapter.title}</h2>
                <p className="text-xs text-white/80 line-clamp-2 mt-0.5 italic font-serif">
                  "{currentChapter.journalQuote}"
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#161a32] text-xs font-extrabold shadow-md"
                >
                  <span className="material-symbols-outlined text-[18px]">
                    {isPlaying ? 'pause' : 'play_arrow'}
                  </span>
                  {isPlaying ? 'Pause' : 'Play'}
                </button>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveIdx(0);
                      setSegmentProgress(0);
                      setIsPlaying(true);
                      setFxPulseKey((k) => k + 1);
                      onShowToast('Replaying reel from Chapter 1');
                    }}
                    aria-label="Replay reel"
                    className="w-9 h-9 rounded-full bg-white/20 backdrop-blur-md text-white flex items-center justify-center"
                  >
                    <span className="material-symbols-outlined text-[19px]">replay</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onShowToast('Exporting 9:16 HD Story Reel preview...')}
                    aria-label="Export reel"
                    className="w-9 h-9 rounded-full bg-gradient-to-br from-[#ae2f34] to-[#ff6b6b] text-white flex items-center justify-center shadow-md"
                  >
                    <span className="material-symbols-outlined text-[19px]">download</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Studio controls panel */}
        <div className="lg:col-span-7 space-y-5">
          {/* Camera Panning Mode */}
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-extrabold text-[#161a32]">Camera Angle</h2>
                <p className="text-xs text-[#574140]">Control the automated drone motion between stops</p>
              </div>
              <span className="text-[11px] font-bold text-[#005db8] bg-[#e6f1fb] px-3 py-1 rounded-full">
                Smooth Ease
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {CAMERA_MODES.map((cam) => {
                const active = cameraMode === cam.id;
                return (
                  <button
                    key={cam.id}
                    type="button"
                    onClick={() => {
                      setCameraMode(cam.id);
                      onShowToast(`Camera set to ${cam.label}`);
                    }}
                    className={`flex flex-col items-center gap-1.5 py-3.5 px-2 rounded-2xl border transition-all ${
                      active
                        ? 'bg-[#161a32] text-white border-[#161a32] shadow-md'
                        : 'bg-[#fbf8ff] text-[#161a32] border-slate-200/80 hover:border-[#ae2f34]/40'
                    }`}
                  >
                    <span className="material-symbols-outlined text-[22px]">{cam.icon}</span>
                    <span className="text-xs font-bold whitespace-nowrap">{cam.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stop Transition FX Studio Cards */}
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 sm:p-6 shadow-sm space-y-4">
            <div>
              <h2 className="text-base font-extrabold text-[#161a32]">Stop-to-Stop Transition FX</h2>
              <p className="text-xs text-[#574140]">Pick how chapters blend together in your story reel</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {TRANSITION_OPTIONS.map((fx) => {
                const active = transitionFx === fx.id;
                return (
                  <button
                    key={fx.id}
                    type="button"
                    onClick={() => handleSelectFx(fx.id)}
                    className={`flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${
                      active
                        ? 'bg-[#ffdad7]/40 border-[#ae2f34] ring-1 ring-[#ae2f34]/20 shadow-sm'
                        : 'bg-[#fbf8ff] border-slate-200/75 hover:border-[#ff6b6b]/50'
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                        active ? 'bg-[#ae2f34] text-white' : 'bg-white text-[#161a32] shadow-sm'
                      }`}
                    >
                      <span className="material-symbols-outlined text-[20px]">{fx.icon}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-extrabold text-[#161a32] truncate">{fx.title}</p>
                      <p className="text-[11px] text-[#574140] truncate">{fx.subtitle}</p>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                        active ? 'bg-[#ae2f34] text-white' : 'bg-[#efeef9] text-[#574140]'
                      }`}
                    >
                      {fx.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Export row */}
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-[#161a32]">Ready to share this reel?</h3>
              <p className="text-xs text-[#574140]">Optimized for vertical Stories & 4K family playback</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onShowToast('Copied reel share link to clipboard')}
                className="px-4 py-2.5 rounded-full bg-[#efeef9] hover:bg-[#e1dff2] text-[#161a32] text-xs font-bold whitespace-nowrap"
              >
                Copy Link
              </button>
              <button
                type="button"
                onClick={() => onShowToast('Queued 1080p MP4 export for LifePath Reel')}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-xs font-bold shadow-md whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[17px]">ios_share</span>
                Export Reel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
