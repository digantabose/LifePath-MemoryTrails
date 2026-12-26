import React, { useMemo, useState } from 'react';
import { CoTraveler, TaggedTraveler } from '../types';
import { SafeImage } from './SafeImage';

interface TravelerPickerProps {
  availableTravelers: CoTraveler[];
  selectedTravelers: TaggedTraveler[];
  chapterTitle: string;
  onChange: (travelers: TaggedTraveler[]) => void;
  onInviteGlobal?: (name: string) => void;
  onShowToast: (msg: string) => void;
}

export const TravelerPicker: React.FC<TravelerPickerProps> = ({
  availableTravelers,
  selectedTravelers,
  chapterTitle,
  onChange,
  onInviteGlobal,
  onShowToast,
}) => {
  const [query, setQuery] = useState('');

  const trimmed = query.trim();

  const matches = useMemo(() => {
    const q = trimmed.toLowerCase();
    return availableTravelers.filter((ct) => {
      const alreadyAdded = selectedTravelers.some((s) => s.id === ct.id || s.name.toLowerCase() === ct.name.toLowerCase());
      if (alreadyAdded) return false;
      if (!q) return true;
      return ct.name.toLowerCase().includes(q) || ct.subtitle.toLowerCase().includes(q);
    });
  }, [availableTravelers, selectedTravelers, trimmed]);

  const exactMatchExists = useMemo(() => {
    if (!trimmed) return true;
    const q = trimmed.toLowerCase();
    return availableTravelers.some((ct) => ct.name.toLowerCase() === q);
  }, [availableTravelers, trimmed]);

  const inviteUrl = `https://lifepath.app/join?chapter=${encodeURIComponent(chapterTitle || 'our-trip')}&name=${encodeURIComponent(trimmed || 'friend')}`;
  const inviteText = `Hey ${trimmed || 'there'}! Join me on LifePath MemoryTrails for "${chapterTitle || 'our trip'}": ${inviteUrl}`;

  const handleAddExisting = (ct: CoTraveler) => {
    onChange([
      ...selectedTravelers,
      {
        id: ct.id,
        name: ct.name,
        initials: ct.initials,
        avatarUrl: ct.avatarUrl,
        status: 'member',
      },
    ]);
    setQuery('');
    onShowToast(`Added ${ct.name} to this chapter`);
  };

  const handleRecordInvite = (platform: string) => {
    if (!trimmed) return;
    const initials = trimmed
      .split(/[\s.@]+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');
    if (!selectedTravelers.some((s) => s.name.toLowerCase() === trimmed.toLowerCase())) {
      onChange([
        ...selectedTravelers,
        {
          id: `inv-${Date.now()}`,
          name: trimmed,
          initials: initials || 'TR',
          status: 'invited',
        },
      ]);
      onInviteGlobal?.(trimmed);
    }
    onShowToast(`Invite for ${trimmed} ready via ${platform}`);
  };

  const handleCopyInvite = () => {
    void navigator.clipboard?.writeText(inviteText).catch(() => undefined);
    handleRecordInvite('Invite Link');
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-extrabold text-[#161a32]">Add Travelers</p>
          <p className="text-[11px] text-[#574140]">
            Search friends in LifePath or invite anyone via WhatsApp & social apps
          </p>
        </div>
      </div>

      {/* Selected travelers chips */}
      {selectedTravelers.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {selectedTravelers.map((t) => (
            <span
              key={t.id}
              className={`inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-full text-xs font-bold border ${
                t.status === 'invited'
                  ? 'bg-[#ffeedd] text-[#8d4c00] border-[#fea52a]/40'
                  : 'bg-[#e6f1fb] text-[#005db8] border-[#005db8]/20'
              }`}
            >
              <span className="w-6 h-6 rounded-full overflow-hidden bg-white flex items-center justify-center text-[10px] font-extrabold shrink-0">
                {t.avatarUrl ? (
                  <SafeImage src={t.avatarUrl} alt={t.name} className="w-full h-full object-cover" />
                ) : (
                  t.initials
                )}
              </span>
              {t.name}
              {t.status === 'invited' && (
                <span className="text-[9px] uppercase tracking-wider opacity-80">Invited</span>
              )}
              <button
                type="button"
                onClick={() => onChange(selectedTravelers.filter((s) => s.id !== t.id))}
                aria-label={`Remove ${t.name}`}
                className="ml-0.5 hover:text-[#ae2f34]"
              >
                <span className="material-symbols-outlined text-[14px]">close</span>
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Search input */}
      <div className="relative">
        <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-[19px] text-[#574140]">
          person_search
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Type traveler name (e.g. Maya Chen or a new friend)..."
          className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-[#fbf8ff] border border-slate-200 text-xs sm:text-sm text-[#161a32] focus:outline-none focus:ring-2 focus:ring-[#ae2f34]/25"
        />
      </div>

      {/* Existing app users matching */}
      {matches.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {matches.map((ct) => (
            <button
              key={ct.id}
              type="button"
              onClick={() => handleAddExisting(ct)}
              className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-[#005db8] text-xs font-bold text-[#161a32] transition-all active:scale-95"
            >
              <span className="w-6 h-6 rounded-full overflow-hidden bg-[#efeef9] flex items-center justify-center text-[10px] font-extrabold">
                {ct.avatarUrl ? (
                  <SafeImage src={ct.avatarUrl} alt={ct.name} className="w-full h-full object-cover" />
                ) : (
                  ct.initials
                )}
              </span>
              {ct.name}
              <span className="material-symbols-outlined text-[15px] text-[#005db8]">add</span>
            </button>
          ))}
        </div>
      )}

      {/* Not found in app -> Invite via WhatsApp & Social */}
      {trimmed.length > 1 && matches.length === 0 && !exactMatchExists && (
        <div className="rounded-2xl bg-[#fffaf3] border border-[#f0dfc8] p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <span className="material-symbols-outlined text-[20px] text-[#8d4c00] mt-0.5">
              person_add
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#161a32]">
                “{trimmed}” isn’t on LifePath yet
              </p>
              <p className="text-[11px] text-[#574140]">
                Send an instant invitation so they can view & add memories to this chapter:
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(inviteText)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleRecordInvite('WhatsApp')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#25D366] text-white text-xs font-bold shadow-sm hover:opacity-95 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">chat</span>
              WhatsApp
            </a>
            <a
              href={`sms:?body=${encodeURIComponent(inviteText)}`}
              onClick={() => handleRecordInvite('Messages')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#005db8] text-white text-xs font-bold shadow-sm hover:opacity-95 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">sms</span>
              SMS
            </a>
            <a
              href={`mailto:?subject=${encodeURIComponent(`Join "${chapterTitle}" on LifePath`)}&body=${encodeURIComponent(inviteText)}`}
              onClick={() => handleRecordInvite('Email')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#ae2f34] text-white text-xs font-bold shadow-sm hover:opacity-95 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">mail</span>
              Email
            </a>
            <a
              href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(inviteText)}`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => handleRecordInvite('X / Social')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#161a32] text-white text-xs font-bold shadow-sm hover:opacity-95 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">share</span>
              X / Social
            </a>
            <button
              type="button"
              onClick={handleCopyInvite}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-slate-200 text-[#161a32] text-xs font-bold hover:bg-[#efeef9] whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[16px]">content_copy</span>
              Copy Link
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
