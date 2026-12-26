import React, { useState } from 'react';
import { AppScreen, CoTraveler } from '../types';
import { STITCH_ASSETS } from '../data/assets';
import { SafeImage } from '../components/SafeImage';
import { QrCodeView } from '../components/QrCodeView';
import { sanitizeSlug } from '../utils/urlSafety';

interface ShareScreenProps {
  slug: string;
  title: string;
  chaptersCount: number;
  coTravelers: CoTraveler[];
  isPublicViewerEnabled: boolean;
  allowGuestWishes: boolean;
  allowDownloads: boolean;
  onToggleSetting: (key: 'isPublicViewerEnabled' | 'allowGuestWishes' | 'allowDownloads') => void;
  onUpdateRole: (id: string, role: CoTraveler['role']) => void;
  onInviteCoTraveler: (nameOrEmail: string) => void;
  onNavigate: (screen: AppScreen) => void;
  onShowToast: (msg: string) => void;
}

export const ShareScreen: React.FC<ShareScreenProps> = ({
  slug,
  title,
  chaptersCount,
  coTravelers,
  isPublicViewerEnabled,
  allowGuestWishes,
  allowDownloads,
  onToggleSetting,
  onUpdateRole,
  onInviteCoTraveler,
  onNavigate,
  onShowToast,
}) => {
  const [inviteInput, setInviteInput] = useState('');
  const [copied, setCopied] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [showQrModal, setShowQrModal] = useState(false);
  const [showPostcardModal, setShowPostcardModal] = useState(false);
  const [postcardNote, setPostcardNote] = useState(
    'Wish you were here! Follow every stop, polaroid, and voice note along our journey.',
  );

  const safeSlug = sanitizeSlug(slug);
  const shareUrl = `lifepath.app/trail/${safeSlug}`;
  const fullShareUrl = `https://${shareUrl}`;
  const shareMessage = `Explore "${title}" on LifePath MemoryTrails: ${fullShareUrl}`;

  const handleCopy = () => {
    void navigator.clipboard?.writeText(fullShareUrl).catch(() => undefined);
    setCopied(true);
    onShowToast('Share URL copied to clipboard');
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) {
      onShowToast('QR code is still generating...');
      return;
    }
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${safeSlug}-qr.png`;
    a.click();
    onShowToast('Downloaded scannable QR PNG');
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text: shareMessage, url: fullShareUrl });
        return;
      } catch {
        // user cancelled or unsupported
      }
    }
    setShowQrModal(true);
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteInput.trim()) return;
    onInviteCoTraveler(inviteInput.trim());
    setInviteInput('');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-28 lg:pb-14 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#ae2f34]">
            Collaborative Journey Sharing
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#161a32] tracking-tight">
            Share Your Living Web Companion
          </h1>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('web-viewer')}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#161a32] text-white text-xs font-bold hover:bg-[#23284a] whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[17px]">open_in_new</span>
          Open Live Web Viewer
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left column: Hero + URL + Instant Share + Preview */}
        <div className="lg:col-span-7 space-y-5">
          {/* Hero journey card */}
          <div className="relative rounded-[2rem] overflow-hidden shadow-[0_18px_40px_rgba(22,26,50,0.12)] min-h-[200px] flex items-end p-6">
            <SafeImage
              src={STITCH_ASSETS.kyotoAutumnHero}
              alt={title}
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#161a32]/85 via-[#161a32]/30 to-transparent" />
            <div className="relative z-10 text-white w-full flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-[10px] font-bold uppercase tracking-wider">
                  {isPublicViewerEnabled ? 'Public Link Active' : 'Private Draft'}
                </span>
                <h2 className="text-2xl font-extrabold mt-1.5">{title}</h2>
                <p className="text-xs text-white/80 tabular-nums mt-0.5">
                  {chaptersCount} Chapters • Interactive Map Included
                </p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#fea52a] text-[#161a32] text-xs font-extrabold shadow-md whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]">
                  {copied ? 'check' : 'content_copy'}
                </span>
                {copied ? 'Copied!' : 'Copy Link'}
              </button>
            </div>
          </div>

          {/* Vanity URL & REAL Instant Share Buttons */}
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 p-2 pl-4 rounded-full bg-[#fbf8ff] border border-slate-200">
              <span className="material-symbols-outlined text-[18px] text-[#005db8]">link</span>
              <span className="flex-1 text-xs sm:text-sm font-bold text-[#161a32] truncate">
                {shareUrl}
              </span>
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2 rounded-full bg-[#161a32] text-white text-xs font-bold whitespace-nowrap"
              >
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center gap-1 py-3 px-2 rounded-2xl bg-[#e9fbf0] hover:bg-[#d7f5e2] text-[#126b36] text-[11px] font-bold transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">chat</span>
                WhatsApp
              </a>
              <a
                href={`sms:?body=${encodeURIComponent(shareMessage)}`}
                className="flex flex-col items-center gap-1 py-3 px-2 rounded-2xl bg-[#e6f1fb] hover:bg-[#d5e7f9] text-[#005db8] text-[11px] font-bold transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">sms</span>
                Messages
              </a>
              <a
                href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareMessage)}`}
                className="flex flex-col items-center gap-1 py-3 px-2 rounded-2xl bg-[#ffdad7]/70 hover:bg-[#ffcbc6] text-[#ae2f34] text-[11px] font-bold transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">mail</span>
                Mail
              </a>
              <button
                type="button"
                onClick={() => setShowPostcardModal(true)}
                className="flex flex-col items-center gap-1 py-3 px-2 rounded-2xl bg-[#ffeedd] hover:bg-[#ffe1c4] text-[#8d4c00] text-[11px] font-bold transition-colors"
              >
                <span className="material-symbols-outlined text-[20px]">mark_email_read</span>
                Postcard
              </button>
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="flex flex-col items-center gap-1 py-3 px-2 rounded-2xl bg-[#efeef9] hover:bg-[#e1dff2] text-[#161a32] text-[11px] font-bold transition-colors col-span-2 sm:col-span-1"
              >
                <span className="material-symbols-outlined text-[20px] text-[#ae2f34]">qr_code_2</span>
                QR Code
              </button>
            </div>
          </div>

          {/* Live Browser Frame Preview */}
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#161a32]">Live Recipient Web Preview</h3>
              <button
                type="button"
                onClick={() => void handleNativeShare()}
                className="text-[11px] font-bold text-[#005db8] hover:underline"
              >
                More share options
              </button>
            </div>
            <div className="rounded-2xl border border-slate-200 overflow-hidden bg-[#fbf8ff]">
              <div className="bg-[#efeef9] px-3 py-2 flex items-center gap-2 border-b border-slate-200/80">
                <span className="w-2.5 h-2.5 rounded-full bg-[#ff6b6b]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#fea52a]" />
                <span className="w-2.5 h-2.5 rounded-full bg-[#2ca58d]" />
                <span className="ml-2 text-[10px] font-semibold text-[#574140] truncate">{shareUrl}</span>
              </div>
              <div className="p-4 flex flex-col sm:flex-row items-center gap-4">
                <div className="w-full sm:w-44 aspect-[16/10] rounded-xl overflow-hidden shrink-0">
                  <SafeImage
                    src={STITCH_ASSETS.kyotoSakuraCanal}
                    alt="Recipient preview"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-2 text-center sm:text-left">
                  <p className="text-sm font-extrabold text-[#161a32]">{title}</p>
                  <p className="text-xs text-[#574140]">
                    Recipients can pan the animated map, flip polaroid keepsakes, listen to audio notes, and leave family wishes—no app required.
                  </p>
                  <button
                    type="button"
                    onClick={() => onNavigate('web-viewer')}
                    className="inline-flex items-center gap-1 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-xs font-bold"
                  >
                    Launch Full Preview
                    <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right column: Scannable QR card, Privacy toggles, Co-Travelers */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm flex items-center gap-4">
            <button
              type="button"
              onClick={() => setShowQrModal(true)}
              aria-label="Open full QR code share modal"
              className="rounded-2xl border border-slate-200 p-1.5 bg-white hover:border-[#ae2f34] transition-colors shrink-0"
            >
              <QrCodeView value={fullShareUrl} size={86} onDataUrlReady={setQrDataUrl} />
            </button>
            <div className="space-y-1.5">
              <p className="text-sm font-extrabold text-[#161a32]">Scan to Open Trail</p>
              <p className="text-xs text-[#574140]">Tap the QR to share across WhatsApp, X, Facebook, or print.</p>
              <div className="flex flex-wrap gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setShowQrModal(true)}
                  className="text-xs font-extrabold text-[#ae2f34] hover:underline"
                >
                  Expand & Share
                </button>
                <button
                  type="button"
                  onClick={handleDownloadQr}
                  className="text-xs font-extrabold text-[#005db8] hover:underline"
                >
                  Download PNG
                </button>
              </div>
            </div>
          </div>

          {/* Privacy & Permissions */}
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-[#161a32]">Privacy & Permissions</h3>
            {[
              {
                key: 'isPublicViewerEnabled' as const,
                title: 'Public Web Viewer',
                desc: 'Anyone with the link can explore the story map',
                value: isPublicViewerEnabled,
              },
              {
                key: 'allowGuestWishes' as const,
                title: 'Allow Guest Wishes',
                desc: 'Friends & family can post stamps and notes',
                value: allowGuestWishes,
              },
              {
                key: 'allowDownloads' as const,
                title: 'Allow Full-Res Downloads',
                desc: 'Let viewers save original keepsake photos',
                value: allowDownloads,
              },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-extrabold text-[#161a32]">{item.title}</p>
                  <p className="text-[11px] text-[#574140]">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={item.value}
                  onClick={() => onToggleSetting(item.key)}
                  className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 ${
                    item.value ? 'bg-[#ae2f34]' : 'bg-slate-200'
                  }`}
                >
                  <div
                    className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${
                      item.value ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            ))}
          </div>

          {/* Co-travelers list & invite */}
          <div className="bg-white rounded-[2rem] border border-slate-200/75 p-5 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-[#161a32]">Trail Co-Travelers</h3>
            <div className="space-y-3">
              {coTravelers.map((ct) => (
                <div key={ct.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full overflow-hidden bg-[#efeef9] text-[#161a32] font-extrabold text-xs flex items-center justify-center shrink-0">
                    {ct.avatarUrl ? (
                      <SafeImage src={ct.avatarUrl} alt={ct.name} className="w-full h-full object-cover" />
                    ) : (
                      ct.initials
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-extrabold text-[#161a32] truncate">{ct.name}</p>
                    <p className="text-[11px] text-[#574140] truncate">{ct.subtitle}</p>
                  </div>
                  {ct.role === 'Owner' ? (
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-[#ffdad7] text-[#ae2f34]">
                      Owner
                    </span>
                  ) : (
                    <select
                      value={ct.role}
                      onChange={(e) => onUpdateRole(ct.id, e.target.value as CoTraveler['role'])}
                      aria-label={`Role for ${ct.name}`}
                      className="px-2.5 py-1 rounded-full bg-[#fbf8ff] border border-slate-200 text-[11px] font-bold text-[#161a32]"
                    >
                      <option value="Editor">Editor</option>
                      <option value="Photos only">Photos only</option>
                      <option value="Viewer">Viewer</option>
                    </select>
                  )}
                </div>
              ))}
            </div>

            <form onSubmit={handleInviteSubmit} className="flex gap-2 pt-2">
              <input
                type="text"
                value={inviteInput}
                onChange={(e) => setInviteInput(e.target.value)}
                placeholder="Invite friend by name or email..."
                className="flex-1 px-3.5 py-2 rounded-full bg-[#fbf8ff] border border-slate-200 text-xs text-[#161a32] focus:outline-none focus:ring-2 focus:ring-[#ae2f34]/30"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-full bg-[#161a32] text-white text-xs font-bold whitespace-nowrap"
              >
                Invite
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Full QR Code & Social Share Modal */}
      {showQrModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowQrModal(false)}
          className="fixed inset-0 z-[130] bg-[#161a32]/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-[2.2rem] p-6 sm:p-7 shadow-2xl border border-slate-200/80 space-y-5 text-center screen-enter"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#161a32]">Share Trail QR Code</h2>
              <button
                type="button"
                onClick={() => setShowQrModal(false)}
                aria-label="Close QR modal"
                className="w-8 h-8 rounded-full bg-[#efeef9] text-[#161a32] flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="inline-block p-4 rounded-3xl bg-[#fbf8ff] border border-slate-200 shadow-inner">
              <QrCodeView value={fullShareUrl} size={210} onDataUrlReady={setQrDataUrl} />
            </div>

            <p className="text-xs font-bold text-[#574140] truncate">{fullShareUrl}</p>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="py-2.5 rounded-full bg-[#efeef9] text-[#161a32] text-xs font-bold"
              >
                {copied ? 'Link Copied!' : 'Copy Link'}
              </button>
              <button
                type="button"
                onClick={handleDownloadQr}
                className="py-2.5 rounded-full bg-[#161a32] text-white text-xs font-bold"
              >
                Download QR PNG
              </button>
            </div>

            <div className="space-y-2 pt-1 border-t border-slate-100">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#574140]">
                Share via Social Media
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-full bg-[#25D366] text-white text-xs font-bold"
                >
                  WhatsApp
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareMessage)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-full bg-[#161a32] text-white text-xs font-bold"
                >
                  X / Twitter
                </a>
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullShareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-full bg-[#1877F2] text-white text-xs font-bold"
                >
                  Facebook
                </a>
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(fullShareUrl)}&text=${encodeURIComponent(title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-full bg-[#229ED9] text-white text-xs font-bold"
                >
                  Telegram
                </a>
                <a
                  href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareMessage)}`}
                  className="px-3.5 py-2 rounded-full bg-[#ae2f34] text-white text-xs font-bold"
                >
                  Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Postcard Modal */}
      {showPostcardModal && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setShowPostcardModal(false)}
          className="fixed inset-0 z-[130] bg-[#161a32]/60 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl bg-white rounded-[2.2rem] p-6 shadow-2xl border border-slate-200/80 space-y-4 screen-enter"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#161a32]">Printable Trail Postcard</h2>
              <button
                type="button"
                onClick={() => setShowPostcardModal(false)}
                aria-label="Close postcard modal"
                className="w-8 h-8 rounded-full bg-[#efeef9] text-[#161a32] flex items-center justify-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="rounded-2xl border-2 border-[#f0dfc8] bg-[#fffaf3] overflow-hidden grid grid-cols-1 sm:grid-cols-2">
              <div className="relative min-h-[180px]">
                <SafeImage
                  src={STITCH_ASSETS.kyotoAutumnHero}
                  alt={title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 left-2 px-2.5 py-1 rounded-full bg-[#161a32]/75 text-white text-[10px] font-bold">
                  {title}
                </div>
              </div>
              <div className="p-4 flex flex-col justify-between gap-3">
                <div className="flex justify-between items-start gap-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#ae2f34]">
                    Air Mail
                  </span>
                  <QrCodeView value={fullShareUrl} size={60} />
                </div>
                <textarea
                  rows={3}
                  value={postcardNote}
                  onChange={(e) => setPostcardNote(e.target.value)}
                  className="w-full bg-white/80 rounded-xl border border-[#e7d6bd] p-2 text-xs font-serif italic text-[#161a32] focus:outline-none"
                />
                <p className="text-[10px] font-bold text-[#574140] truncate">{shareUrl}</p>
              </div>
            </div>

            <div className="flex flex-wrap justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(`${postcardNote}\n${fullShareUrl}`).catch(() => undefined);
                  onShowToast('Postcard message & link copied!');
                }}
                className="px-4 py-2 rounded-full bg-[#efeef9] text-[#161a32] text-xs font-bold"
              >
                Copy Message
              </button>
              <a
                href={`mailto:?subject=${encodeURIComponent(`Postcard: ${title}`)}&body=${encodeURIComponent(`${postcardNote}\n\nOpen trail: ${fullShareUrl}`)}`}
                className="px-4 py-2 rounded-full bg-[#005db8] text-white text-xs font-bold"
              >
                Send via Email
              </a>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-xs font-bold shadow-md"
              >
                Print Postcard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
