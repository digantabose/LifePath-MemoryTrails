import React, { useEffect, useRef, useState } from 'react';
import {
  ChapterCategory,
  ChapterExpense,
  ChapterPhoto,
  CoTraveler,
  CurrencyCode,
  LifeChapter,
  RouteLeg,
  TaggedTraveler,
  TrailStyle,
  TransitionFx,
} from '../types';
import { POSITANO_PRESET_PHOTOS } from '../data/seedData';
import { STITCH_ASSETS } from '../data/assets';
import { LocationMapPreview } from '../components/LocationMapPreview';
import { MediaPreview } from '../components/MediaPreview';
import { TravelerPicker } from '../components/TravelerPicker';
import { VoiceMemoRecorder } from '../components/VoiceMemoRecorder';
import { RouteAndBudgetSection } from '../components/RouteAndBudgetSection';
import {
  filterLocalPlaces,
  formatCoordinates,
  GeoPlace,
  latLonToMapXY,
  POPULAR_PLACES,
  searchLocationsLive,
} from '../utils/geocoding';
import { isValidHttpsUrl } from '../utils/urlSafety';

const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
const ALLOWED_VIDEO_TYPES = new Set(['video/mp4', 'video/webm', 'video/quicktime']);
const MAX_IMAGE_BYTES = 25 * 1024 * 1024;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
const MAX_MEDIA_ITEMS = 20;

interface AddChapterScreenProps {
  existingCount: number;
  ownerId: string;
  availableTravelers: CoTraveler[];
  editingChapter?: LifeChapter | null;
  onSaveChapter: (chapter: LifeChapter, isEdit: boolean) => Promise<void>;
  onInviteGlobal: (name: string) => void;
  onCancel: () => void;
  onShowToast: (msg: string) => void;
}

const QUICK_CHIPS = POPULAR_PLACES.slice(0, 5);

const THEMES: { id: ChapterCategory; label: string; icon: string }[] = [
  { id: 'vacation', label: 'Vacation', icon: 'beach_access' },
  { id: 'solo', label: 'Solo', icon: 'hiking' },
  { id: 'friends', label: 'Friends', icon: 'group' },
  { id: 'milestone', label: 'Milestone', icon: 'celebration' },
  { id: 'relocation', label: 'Relocation', icon: 'home' },
  { id: 'sabbatical', label: 'Sabbatical', icon: 'auto_stories' },
];

const TRAIL_STYLES: { id: TrailStyle; label: string; icon: string }[] = [
  { id: 'flight', label: 'Flight Path', icon: 'flight' },
  { id: 'road', label: 'Road Trip', icon: 'directions_car' },
  { id: 'train', label: 'Train Chug', icon: 'train' },
  { id: 'stardust', label: 'Stardust Trail', icon: 'auto_awesome' },
];

const TRANSITIONS: { id: TransitionFx; label: string }[] = [
  { id: 'split', label: 'Split Screen' },
  { id: 'flip', label: '3D Flip' },
  { id: 'warp', label: 'Warp Zoom' },
  { id: 'cloud', label: 'Clouds & Wind' },
  { id: 'film', label: 'Filmstrip' },
];

const EXTRA_GALLERY = [
  { url: STITCH_ASSETS.tokyoShibuya, caption: 'City dusk' },
  { url: STITCH_ASSETS.kyotoBamboo, caption: 'Morning grove' },
  { url: STITCH_ASSETS.bcnBeach, caption: 'Golden coastline' },
];

function parseCoordsString(coordStr: string): { lat: number; lon: number } | null {
  const m = coordStr.match(/([\d.]+)°?\s*([NS]),?\s*([\d.]+)°?\s*([EW])/i);
  if (!m) return null;
  const lat = Number(m[1]) * (m[2].toUpperCase() === 'S' ? -1 : 1);
  const lon = Number(m[3]) * (m[4].toUpperCase() === 'W' ? -1 : 1);
  if (Number.isNaN(lat) || Number.isNaN(lon)) return null;
  return { lat, lon };
}

export const AddChapterScreen: React.FC<AddChapterScreenProps> = ({
  existingCount,
  ownerId,
  availableTravelers,
  editingChapter = null,
  onSaveChapter,
  onInviteGlobal,
  onCancel,
  onShowToast,
}) => {
  const parsedEditCoords = editingChapter?.coordinates
    ? parseCoordsString(editingChapter.coordinates)
    : null;

  const [title, setTitle] = useState(
    editingChapter?.title ?? 'Summer along the Amalfi Coast',
  );
  const [location, setLocation] = useState(editingChapter?.location ?? 'Positano, Italy');
  const [lat, setLat] = useState(
    parsedEditCoords ? Number(parsedEditCoords.lat.toFixed(4)) : 40.6281,
  );
  const [lon, setLon] = useState(
    parsedEditCoords ? Number(parsedEditCoords.lon.toFixed(4)) : 14.485,
  );
  const [suggestions, setSuggestions] = useState<GeoPlace[]>(QUICK_CHIPS);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const [dateMode, setDateMode] = useState<'range' | 'duration' | 'year'>('range');
  const [month, setMonth] = useState(
    editingChapter?.dateLabel.split(' ')[0] &&
      ['January', 'March', 'May', 'July', 'September', 'October', 'November', 'June', 'April'].includes(
        editingChapter.dateLabel.split(' ')[0],
      )
      ? editingChapter.dateLabel.split(' ')[0]
      : 'July',
  );
  const [year, setYear] = useState(editingChapter?.year ?? 2025);
  const [durationDays, setDurationDays] = useState(8);
  const [category, setCategory] = useState<ChapterCategory>(editingChapter?.category ?? 'vacation');
  const [story, setStory] = useState(
    editingChapter?.summary ??
      'Scooter rides along pastel cliffside roads, lemon sorbet by the harbor, and sunset pasta overlooking the Tyrrhenian Sea.',
  );
  const [trailStyle, setTrailStyle] = useState<TrailStyle>(editingChapter?.trailStyle ?? 'road');
  const [transitionEffect, setTransitionEffect] = useState<TransitionFx>(
    editingChapter?.transitionEffect ?? 'split',
  );
  const [photos, setPhotos] = useState<ChapterPhoto[]>(
    editingChapter?.photos ??
      POSITANO_PRESET_PHOTOS.map((p) => ({
        id: p.id,
        url: p.url,
        caption: p.caption,
        mediaType: 'image',
      })),
  );
  const [travelers, setTravelers] = useState<TaggedTraveler[]>(
    editingChapter?.travelers ?? [],
  );
  const [audioTitle, setAudioTitle] = useState(
    editingChapter?.audioTitle ?? 'Positano Ambient Postcard',
  );
  const [audioDuration, setAudioDuration] = useState(editingChapter?.audioDuration ?? '0:00');
  const [audioUrl, setAudioUrl] = useState(editingChapter?.audioUrl ?? '');
  const [routeLegs, setRouteLegs] = useState<RouteLeg[]>(
    editingChapter?.routeLegs ?? [
      { id: 'rl-init-1', day: 1, from: 'Naples', to: 'Sorrento', mode: 'train', distanceKm: 52 },
      { id: 'rl-init-2', day: 2, from: 'Sorrento', to: 'Positano', mode: 'road', distanceKm: 18 },
    ],
  );
  const [expenses, setExpenses] = useState<ChapterExpense[]>(
    editingChapter?.expenses ?? [
      { id: 'ex-init-1', label: 'Cliffside villa stay', amount: 420, currency: 'EUR', category: 'Stay' },
      { id: 'ex-init-2', label: 'Coastal train & ferry', amount: 65, currency: 'EUR', category: 'Transport' },
    ],
  );
  const [budget, setBudget] = useState(editingChapter?.budget ?? 1200);
  const [baseCurrency, setBaseCurrency] = useState<CurrencyCode>(
    editingChapter?.baseCurrency ?? 'USD',
  );

  const [isDragging, setIsDragging] = useState(false);
  const [mediaUrlInput, setMediaUrlInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const locationBoxRef = useRef<HTMLDivElement | null>(null);
  const didUserTypeRef = useRef(false);

  const formattedCoords = formatCoordinates(lat, lon);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (locationBoxRef.current && !locationBoxRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  useEffect(() => {
    if (!didUserTypeRef.current) return;
    const trimmed = location.trim();
    if (!trimmed) {
      setSuggestions(QUICK_CHIPS);
      return;
    }

    setSuggestions(filterLocalPlaces(trimmed));
    const controller = new AbortController();
    setIsSearching(true);
    const timer = window.setTimeout(async () => {
      const results = await searchLocationsLive(trimmed, controller.signal);
      if (!controller.signal.aborted) {
        setSuggestions(results);
        setIsSearching(false);
      }
    }, 320);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
      setIsSearching(false);
    };
  }, [location]);

  const handleSelectPlace = (place: GeoPlace) => {
    const roundedLat = Number(place.lat.toFixed(4));
    const roundedLon = Number(place.lon.toFixed(4));
    didUserTypeRef.current = false;
    setLocation(place.label);
    setLat(roundedLat);
    setLon(roundedLon);
    setShowSuggestions(false);
    onShowToast(`Pinned ${place.label} (${formatCoordinates(roundedLat, roundedLon)})`);
  };

  const handleFindNow = async () => {
    const q = location.trim();
    if (!q) return;
    setIsSearching(true);
    setShowSuggestions(true);
    const results = await searchLocationsLive(q);
    setSuggestions(results);
    setIsSearching(false);
    if (results.length > 0) {
      handleSelectPlace(results[0]);
    } else {
      onShowToast('No matching place found — try a nearby city.');
    }
  };

  const processFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    let addedCount = 0;
    let skippedCount = 0;
    const remainingSlots = Math.max(0, MAX_MEDIA_ITEMS - photos.length);

    for (const file of files) {
      if (addedCount >= remainingSlots) {
        skippedCount += 1;
        continue;
      }
      const isVideo = ALLOWED_VIDEO_TYPES.has(file.type);
      const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
      if (!isVideo && !isImage) {
        skippedCount += 1;
        continue;
      }
      const maxBytes = isVideo ? MAX_VIDEO_BYTES : MAX_IMAGE_BYTES;
      if (file.size > maxBytes) {
        skippedCount += 1;
        continue;
      }

      const objectUrl = URL.createObjectURL(file);
      const baseCaption = file.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').slice(0, 48);

      setPhotos((prev) => [
        {
          id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: objectUrl,
          caption: baseCaption || (isVideo ? 'Travel clip' : 'Travel snapshot'),
          mediaType: isVideo ? 'video' : 'image',
        },
        ...prev,
      ]);
      addedCount += 1;
    }

    if (addedCount > 0) {
      onShowToast(
        skippedCount > 0
          ? `Added ${addedCount} ${addedCount === 1 ? 'file' : 'files'} (${skippedCount} skipped for type, size, or limit)`
          : `Added ${addedCount} ${addedCount === 1 ? 'file' : 'files'} to this chapter`,
      );
    } else {
      onShowToast('Choose JPG, PNG, WebP, GIF, MP4, WebM, or MOV files within size limits.');
    }
  };

  const handleAddMediaUrl = () => {
    const raw = mediaUrlInput.trim();
    if (!isValidHttpsUrl(raw)) {
      onShowToast('Enter a valid https:// image or video URL.');
      return;
    }
    if (photos.length >= MAX_MEDIA_ITEMS) {
      onShowToast(`Maximum ${MAX_MEDIA_ITEMS} media items per chapter.`);
      return;
    }
    const isVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(raw);
    setPhotos((prev) => [
      {
        id: `url-${Date.now()}`,
        url: raw,
        caption: isVideo ? 'Video clip' : 'Linked photo',
        mediaType: isVideo ? 'video' : 'image',
      },
      ...prev,
    ]);
    setMediaUrlInput('');
    onShowToast(isVideo ? 'Video URL added!' : 'Photo URL added!');
  };

  const handleAddSamplePhoto = () => {
    const next = EXTRA_GALLERY[photos.length % EXTRA_GALLERY.length];
    setPhotos((prev) => [
      ...prev,
      { id: `p-${Date.now()}`, url: next.url, caption: next.caption, mediaType: 'image' },
    ]);
    onShowToast(`Added "${next.caption}" snapshot`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !location.trim()) {
      onShowToast('Please enter a chapter title and location.');
      return;
    }
    setIsSaving(true);
    try {
      const themeLabel = THEMES.find((t) => t.id === category)?.label ?? 'Travel';
      const { mapX, mapY } = latLonToMapXY(lat, lon);
      const companionsText =
        travelers.length > 0
          ? travelers.map((t) => t.name).join(', ')
          : editingChapter?.companions ?? 'Solo';

      const chapterPayload: LifeChapter = {
        id: editingChapter?.id ?? `ch-${Date.now()}`,
        ownerId: editingChapter?.ownerId ?? ownerId,
        title: title.trim(),
        location: location.trim(),
        shortLabel: `${location.split(',')[0].slice(0, 10)} '${String(year).slice(-2)}`,
        coordinates: formattedCoords,
        mapX,
        mapY,
        year,
        dateLabel: dateMode === 'year' ? `${year}` : `${month} ${year}`,
        durationLabel: `${durationDays} Days`,
        seasonLabel: `${month} Escape`,
        category,
        categoryLabel: themeLabel,
        trailStyle,
        transitionEffect,
        summary: story.trim(),
        journalQuote: story.trim().slice(0, 120),
        journalBody: story.trim(),
        weatherLabel: editingChapter?.weatherLabel ?? '24°C Clear',
        companions: companionsText,
        stepsCount: editingChapter?.stepsCount ?? 12800,
        audioTitle: audioTitle.trim() || `${location.split(',')[0]} Ambient Postcard`,
        audioDuration: audioDuration || '0:36',
        audioTranscript: editingChapter?.audioTranscript ?? 'Captured live along the evening breeze...',
        audioUrl: audioUrl || undefined,
        travelers,
        routeLegs,
        expenses,
        budget,
        baseCurrency,
        moodTags: editingChapter?.moodTags ?? [themeLabel, 'New Memory'],
        photos: photos.length > 0 ? photos : POSITANO_PRESET_PHOTOS,
        isFavorite: editingChapter?.isFavorite ?? true,
        isPublic: editingChapter?.isPublic ?? true,
        orderIndex: editingChapter?.orderIndex ?? existingCount + 1,
        photoCountLabel: `${photos.length} media`,
      };
      await onSaveChapter(chapterPayload, Boolean(editingChapter));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pb-14 space-y-6 screen-enter"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#ae2f34]">
            {editingChapter ? 'Edit Life Chapter' : 'Add Life Chapter'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#161a32] tracking-tight">
            {editingChapter ? `Editing "${editingChapter.title}"` : 'Pin a New Memory & Transition FX'}
          </h1>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-full bg-[#efeef9] text-[#161a32] text-xs font-bold hover:bg-[#e1dff2] active:scale-95 transition-all"
        >
          Cancel
        </button>
      </div>

      {/* Location & Real Map Preview */}
      <section className="bg-white rounded-[2rem] border border-slate-200/75 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
          <div className="space-y-3.5">
            <label className="block">
              <span className="text-xs font-bold text-[#161a32]">Chapter Title</span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="mt-1.5 w-full px-4 py-2.5 rounded-2xl bg-[#fbf8ff] border border-slate-200 text-sm text-[#161a32] focus:outline-none focus:ring-2 focus:ring-[#ae2f34]/30"
              />
            </label>

            <div ref={locationBoxRef} className="relative">
              <span className="block text-xs font-bold text-[#161a32]">
                Location <span className="font-normal text-[#574140]">(type to search places)</span>
              </span>
              <div className="relative mt-1.5 flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-[#ae2f34]">
                    search
                  </span>
                  <input
                    type="text"
                    value={location}
                    onFocus={() => setShowSuggestions(true)}
                    onChange={(e) => {
                      didUserTypeRef.current = true;
                      setLocation(e.target.value);
                      setShowSuggestions(true);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && showSuggestions && suggestions.length > 0) {
                        e.preventDefault();
                        handleSelectPlace(suggestions[0]);
                      }
                    }}
                    placeholder="Search Paris, Tokyo, Banff, Dhaka..."
                    required
                    className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-[#fbf8ff] border border-slate-200 text-sm text-[#161a32] focus:outline-none focus:ring-2 focus:ring-[#ae2f34]/30"
                  />
                  {isSearching && (
                    <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[18px] text-[#005db8] animate-spin">
                      progress_activity
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void handleFindNow()}
                  className="px-3.5 py-2.5 rounded-2xl bg-[#161a32] text-white text-xs font-bold hover:bg-[#242a4d] active:scale-95 transition-all whitespace-nowrap shrink-0"
                >
                  Find
                </button>
              </div>

              {showSuggestions && suggestions.length > 0 && (
                <ul
                  role="listbox"
                  aria-label="Location suggestions"
                  className="absolute left-0 right-0 mt-2 z-30 bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden max-h-60 overflow-y-auto"
                >
                  {suggestions.map((place, idx) => (
                    <li key={`${place.label}-${idx}`}>
                      <button
                        type="button"
                        onClick={() => handleSelectPlace(place)}
                        className="w-full px-3.5 py-2.5 flex items-start gap-2.5 hover:bg-[#fbf8ff] text-left border-b last:border-b-0 border-slate-100"
                      >
                        <span className="material-symbols-outlined text-[18px] text-[#ae2f34] mt-0.5 shrink-0">
                          location_on
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-extrabold text-[#161a32] truncate">
                            {place.label}
                          </p>
                          <p className="text-[11px] text-[#574140] truncate">{place.region}</p>
                        </div>
                        <span className="text-[10px] font-bold text-[#005db8] tabular-nums whitespace-nowrap shrink-0 mt-0.5">
                          {place.lat.toFixed(2)}, {place.lon.toFixed(2)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {QUICK_CHIPS.map((loc) => (
                <button
                  key={loc.label}
                  type="button"
                  onClick={() => handleSelectPlace(loc)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold border transition-all whitespace-nowrap active:scale-95 ${
                    location === loc.label
                      ? 'bg-[#161a32] text-white border-[#161a32]'
                      : 'bg-[#fbf8ff] text-[#574140] border-slate-200 hover:border-[#ae2f34]/40'
                  }`}
                >
                  {loc.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <label className="block">
                <span className="text-[11px] font-bold text-[#574140]">Latitude</span>
                <input
                  type="number"
                  step="any"
                  min={-85}
                  max={85}
                  value={lat}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) setLat(val);
                  }}
                  className="mt-1 w-full min-w-0 px-3 py-2 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs font-bold text-[#161a32] tabular-nums"
                />
              </label>
              <label className="block">
                <span className="text-[11px] font-bold text-[#574140]">Longitude</span>
                <input
                  type="number"
                  step="any"
                  min={-180}
                  max={180}
                  value={lon}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) setLon(val);
                  }}
                  className="mt-1 w-full min-w-0 px-3 py-2 rounded-xl bg-[#fbf8ff] border border-slate-200 text-xs font-bold text-[#161a32] tabular-nums"
                />
              </label>
            </div>
          </div>

          <LocationMapPreview
            label={location}
            lat={lat}
            lon={lon}
            formattedCoords={formattedCoords}
            isSearching={isSearching}
          />
        </div>
      </section>

      {/* Date, Theme & Travelers Picker (with WhatsApp/Social Invites) */}
      <section className="bg-white rounded-[2rem] border border-slate-200/75 p-5 sm:p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-full bg-[#efeef9]">
            {(['range', 'duration', 'year'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setDateMode(mode)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold capitalize transition-all ${
                  dateMode === mode ? 'bg-white text-[#161a32] shadow-sm' : 'text-[#574140]'
                }`}
              >
                {mode === 'range' ? 'Date Range' : mode === 'duration' ? 'Duration' : 'Exact Year'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="px-3 py-1.5 rounded-full bg-[#fbf8ff] border border-slate-200 text-xs font-bold text-[#161a32]"
            >
              {['January', 'March', 'April', 'May', 'June', 'July', 'September', 'October', 'November'].map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-1 bg-[#fbf8ff] border border-slate-200 rounded-full px-2 py-1">
              <button
                type="button"
                onClick={() => setYear((y) => Math.max(1990, y - 1))}
                className="w-6 h-6 rounded-full hover:bg-[#efeef9] font-bold text-[#161a32]"
              >
                -
              </button>
              <span className="text-xs font-extrabold tabular-nums px-1.5">{year}</span>
              <button
                type="button"
                onClick={() => setYear((y) => Math.min(2030, y + 1))}
                className="w-6 h-6 rounded-full hover:bg-[#efeef9] font-bold text-[#161a32]"
              >
                +
              </button>
            </div>
            <div className="flex items-center gap-1 bg-[#fbf8ff] border border-slate-200 rounded-full px-2 py-1">
              <button
                type="button"
                onClick={() => setDurationDays((d) => Math.max(1, d - 1))}
                className="w-6 h-6 rounded-full hover:bg-[#efeef9] font-bold text-[#161a32]"
              >
                -
              </button>
              <span className="text-xs font-extrabold tabular-nums px-1">{durationDays}d</span>
              <button
                type="button"
                onClick={() => setDurationDays((d) => Math.min(365, d + 1))}
                className="w-6 h-6 rounded-full hover:bg-[#efeef9] font-bold text-[#161a32]"
              >
                +
              </button>
            </div>
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-[#161a32] mb-2">Chapter Theme</p>
          <div className="flex flex-wrap gap-2">
            {THEMES.map((t) => {
              const active = category === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setCategory(t.id)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-all whitespace-nowrap active:scale-95 ${
                    active
                      ? 'bg-[#ae2f34] text-white border-[#ae2f34] shadow-sm'
                      : 'bg-[#fbf8ff] text-[#574140] border-slate-200 hover:border-[#ae2f34]/40'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">{t.icon}</span>
                  {t.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="pt-3 border-t border-slate-100">
          <TravelerPicker
            availableTravelers={availableTravelers}
            selectedTravelers={travelers}
            chapterTitle={title}
            onChange={setTravelers}
            onInviteGlobal={onInviteGlobal}
            onShowToast={onShowToast}
          />
        </div>
      </section>

      {/* Photos, Videos & Voice Memo Recording */}
      <section className="bg-white rounded-[2rem] border border-slate-200/75 p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold text-[#161a32]">Photos, Videos & Voice Note</h2>
            <p className="text-xs text-[#574140]">Upload from your device, paste a link, or record a memo</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-xs font-bold shadow-sm hover:opacity-95 active:scale-95 transition-all whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">upload_file</span>
              Upload Media
            </button>
            <button
              type="button"
              onClick={handleAddSamplePhoto}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-[#efeef9] hover:bg-[#e2e0f3] text-[#161a32] text-xs font-bold active:scale-95 transition-all whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">add_a_photo</span>
              Sample
            </button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={(e) => {
            processFiles(e.target.files);
            e.target.value = '';
          }}
        />

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            processFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') fileInputRef.current?.click();
          }}
          className={`rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-[#ae2f34] bg-[#ffdad7]/35 scale-[1.01]'
              : 'border-slate-300/80 bg-[#fbf8ff] hover:border-[#ae2f34]/50 hover:bg-[#f4f1fc]'
          }`}
        >
          <span className="material-symbols-outlined text-3xl text-[#ae2f34]">cloud_upload</span>
          <p className="text-xs font-extrabold text-[#161a32] mt-1">
            Click to choose photos or videos, or drop files here
          </p>
          <p className="text-[11px] text-[#574140] mt-0.5">Supports JPG, PNG, WebP, MP4, MOV, WebM</p>
        </div>

        <div className="flex gap-2">
          <input
            type="url"
            value={mediaUrlInput}
            onChange={(e) => setMediaUrlInput(e.target.value)}
            placeholder="Or paste an https:// image or video URL..."
            className="flex-1 px-4 py-2 rounded-full bg-[#fbf8ff] border border-slate-200 text-xs text-[#161a32]"
          />
          <button
            type="button"
            onClick={handleAddMediaUrl}
            className="px-4 py-2 rounded-full bg-[#161a32] text-white text-xs font-bold whitespace-nowrap"
          >
            Add URL
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="relative bg-[#fbf8ff] p-2 rounded-2xl border border-slate-200/80 space-y-2 shadow-sm"
            >
              <button
                type="button"
                onClick={() => setPhotos((prev) => prev.filter((p) => p.id !== photo.id))}
                aria-label="Remove media"
                className="absolute top-3 right-3 z-10 w-7 h-7 rounded-full bg-[#161a32]/80 text-white flex items-center justify-center hover:bg-[#ae2f34]"
              >
                <span className="material-symbols-outlined text-[15px]">close</span>
              </button>
              {photo.mediaType === 'video' && (
                <span className="absolute top-3 left-3 z-10 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#161a32]/80 text-white text-[10px] font-bold">
                  <span className="material-symbols-outlined text-[12px]">videocam</span>
                  Video
                </span>
              )}
              <div className="aspect-[4/3] rounded-xl overflow-hidden bg-slate-900/5">
                <MediaPreview
                  media={photo}
                  alt={photo.caption}
                  controls={photo.mediaType === 'video'}
                  muted
                  loop
                  className="w-full h-full object-cover"
                />
              </div>
              <input
                type="text"
                value={photo.caption}
                onChange={(e) =>
                  setPhotos((prev) =>
                    prev.map((p) => (p.id === photo.id ? { ...p, caption: e.target.value } : p)),
                  )
                }
                aria-label="Media caption"
                className="w-full px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#161a32]"
              />
            </div>
          ))}
        </div>

        {/* Live Voice Memo Recorder */}
        <VoiceMemoRecorder
          audioTitle={audioTitle}
          audioDuration={audioDuration}
          audioUrl={audioUrl}
          onChange={(patch) => {
            if (patch.audioTitle !== undefined) setAudioTitle(patch.audioTitle);
            if (patch.audioDuration !== undefined) setAudioDuration(patch.audioDuration);
            if (patch.audioUrl !== undefined) setAudioUrl(patch.audioUrl);
          }}
          onShowToast={onShowToast}
        />

        <label className="block pt-1">
          <span className="text-xs font-bold text-[#161a32]">Memory Story</span>
          <textarea
            rows={3}
            value={story}
            onChange={(e) => setStory(e.target.value)}
            className="mt-1.5 w-full px-4 py-3 rounded-2xl bg-[#fbf8ff] border border-slate-200 text-sm text-[#161a32] focus:outline-none focus:ring-2 focus:ring-[#ae2f34]/30"
          />
        </label>
      </section>

      {/* Multi-Day Route Legs & Expense/Budget Tracker */}
      <RouteAndBudgetSection
        routeLegs={routeLegs}
        expenses={expenses}
        budget={budget}
        baseCurrency={baseCurrency}
        editable
        onUpdateRouteLegs={setRouteLegs}
        onUpdateExpenses={setExpenses}
        onUpdateBudget={setBudget}
        onUpdateBaseCurrency={setBaseCurrency}
      />

      {/* Trail Style & Stop-to-Stop Transition FX */}
      <section className="bg-white rounded-[2rem] border border-slate-200/75 p-5 sm:p-6 shadow-sm space-y-5">
        <div>
          <p className="text-xs font-bold text-[#161a32] mb-2">Map Journey Style</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {TRAIL_STYLES.map((st) => {
              const active = trailStyle === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setTrailStyle(st.id)}
                  className={`flex items-center justify-center gap-1.5 py-3 px-3 rounded-2xl border text-xs font-bold transition-all whitespace-nowrap active:scale-95 ${
                    active
                      ? 'bg-[#005db8] text-white border-[#005db8] shadow-sm'
                      : 'bg-[#fbf8ff] text-[#161a32] border-slate-200'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]">{st.icon}</span>
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <p className="text-xs font-bold text-[#161a32] mb-2">Stop-to-Stop Transition Effect</p>
          <div className="flex flex-wrap gap-2">
            {TRANSITIONS.map((fx) => (
              <button
                key={fx.id}
                type="button"
                onClick={() => setTransitionEffect(fx.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold border transition-all whitespace-nowrap active:scale-95 ${
                  transitionEffect === fx.id
                    ? 'bg-[#161a32] text-white border-[#161a32]'
                    : 'bg-[#fbf8ff] text-[#574140] border-slate-200'
                }`}
              >
                {fx.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <div className="flex justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 rounded-full bg-[#efeef9] text-[#161a32] text-sm font-bold active:scale-95 transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-sm font-bold shadow-lg shadow-[#ae2f34]/25 hover:opacity-95 active:scale-95 transition-all disabled:opacity-60"
        >
          <span className="material-symbols-outlined text-[20px]">check_circle</span>
          {isSaving ? 'Saving...' : editingChapter ? 'Save Changes' : 'Save Life Chapter'}
        </button>
      </div>
    </form>
  );
};
