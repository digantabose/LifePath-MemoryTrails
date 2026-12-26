import React, { useState } from 'react';

interface LocationMapPreviewProps {
  label: string;
  lat: number;
  lon: number;
  formattedCoords: string;
  isSearching?: boolean;
}

export const LocationMapPreview: React.FC<LocationMapPreviewProps> = ({
  label,
  lat,
  lon,
  formattedCoords,
  isSearching = false,
}) => {
  const [zoomSpan, setZoomSpan] = useState<number>(0.18);

  const safeLat = Number.isFinite(lat) ? lat : 40.6281;
  const safeLon = Number.isFinite(lon) ? lon : 14.485;
  const clampedLat = Math.max(-85, Math.min(85, safeLat));
  const clampedLon = Math.max(-180, Math.min(180, safeLon));

  const minLon = (clampedLon - zoomSpan * 1.4).toFixed(5);
  const maxLon = (clampedLon + zoomSpan * 1.4).toFixed(5);
  const minLat = (clampedLat - zoomSpan).toFixed(5);
  const maxLat = (clampedLat + zoomSpan).toFixed(5);

  const osmUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${minLon}%2C${minLat}%2C${maxLon}%2C${maxLat}&layer=mapnik&marker=${clampedLat.toFixed(5)}%2C${clampedLon.toFixed(5)}`;

  const handleZoomIn = () => setZoomSpan((s) => Math.max(0.015, s * 0.5));
  const handleZoomOut = () => setZoomSpan((s) => Math.min(12, s * 1.9));

  return (
    <div className="relative rounded-2xl border border-slate-200/80 overflow-hidden bg-[#e8f0f6] min-h-[260px] flex flex-col shadow-inner">
      <iframe
        key={`${clampedLat.toFixed(3)}-${clampedLon.toFixed(3)}-${zoomSpan.toFixed(3)}`}
        title={`Map preview for ${label}`}
        src={osmUrl}
        loading="lazy"
        sandbox="allow-scripts allow-same-origin"
        className="w-full flex-1 min-h-[260px] border-0"
        referrerPolicy="no-referrer"
      />

      {/* Top-right zoom controls */}
      <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in map"
          className="w-8 h-8 rounded-full bg-white/95 text-[#161a32] shadow-md border border-slate-200/80 flex items-center justify-center hover:bg-[#fbf8ff] active:scale-95 transition-all font-bold"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out map"
          className="w-8 h-8 rounded-full bg-white/95 text-[#161a32] shadow-md border border-slate-200/80 flex items-center justify-center hover:bg-[#fbf8ff] active:scale-95 transition-all font-bold"
        >
          <span className="material-symbols-outlined text-[18px]">remove</span>
        </button>
      </div>

      {/* Bottom floating pin readout */}
      <div className="absolute bottom-3 left-3 right-3 z-10 bg-white/95 backdrop-blur-md rounded-2xl px-3.5 py-2.5 shadow-lg border border-slate-200/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-8 h-8 rounded-full bg-[#ffdad7] text-[#ae2f34] flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px] filled animate-milestone-float">
              location_on
            </span>
          </span>
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-[#161a32] truncate">
              {label || 'Select destination'}
            </p>
            <p className="text-[11px] font-semibold text-[#574140] tabular-nums truncate">
              {isSearching ? 'Finding coordinates...' : formattedCoords}
            </p>
          </div>
        </div>
        <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#e6f1fb] text-[#005db8] tabular-nums whitespace-nowrap shrink-0">
          {clampedLat.toFixed(4)}, {clampedLon.toFixed(4)}
        </span>
      </div>
    </div>
  );
};
