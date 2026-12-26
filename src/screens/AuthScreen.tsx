import React, { useState } from 'react';
import { AppScreen } from '../types';
import { useAuth } from '../context/AuthContext';
import { STITCH_ASSETS } from '../data/assets';
import { SafeImage } from '../components/SafeImage';

interface AuthScreenProps {
  mode: 'sign-in' | 'sign-up';
  onSwitchMode: (mode: 'sign-in' | 'sign-up') => void;
  onSuccess: () => void;
  onNavigate: (screen: AppScreen) => void;
  onShowToast: (msg: string) => void;
}

const INTEREST_TAGS = ['Solo Travel', 'Road Trips', 'Food Trails', 'Photography', 'Family Milestones'];

export const AuthScreen: React.FC<AuthScreenProps> = ({
  mode,
  onSwitchMode,
  onSuccess,
  onNavigate,
  onShowToast,
}) => {
  const { signInWithGoogle, isSigningIn, authError, clearAuthError } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(['Solo Travel', 'Road Trips']);

  const strength = Math.min(4, (password.length >= 6 ? 1 : 0) + (password.length >= 10 ? 1 : 0) + (/[A-Z]/.test(password) ? 1 : 0) + (/[0-9]/.test(password) ? 1 : 0));

  const handleGoogleSignIn = async () => {
    clearAuthError();
    const ok = await signInWithGoogle();
    if (ok) {
      onShowToast('Welcome to LifePath MemoryTrails!');
      onSuccess();
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onShowToast('Please continue with Google Sign-In for secure cloud sync.');
  };

  const toggleInterest = (tag: string) => {
    setSelectedInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 pb-28 lg:pb-12">
      <div className="w-full max-w-4xl bg-white rounded-[2.4rem] border border-slate-200/80 shadow-[0_24px_60px_rgba(22,26,50,0.1)] overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Visual Editorial Side */}
        <div className="hidden md:flex md:col-span-5 relative flex-col justify-between p-8 text-white overflow-hidden">
          <SafeImage
            src={mode === 'sign-in' ? STITCH_ASSETS.kyotoSakuraCanal : STITCH_ASSETS.positanoCliff}
            alt="Travel keepsake backdrop"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161a32]/90 via-[#161a32]/45 to-[#ae2f34]/35" />

          <div className="relative z-10 flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
              <span className="material-symbols-outlined text-white text-[20px]">explore</span>
            </div>
            <span className="font-extrabold text-base tracking-tight">LifePath</span>
          </div>

          <div className="relative z-10 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#ffd399]">
              {mode === 'sign-in' ? 'Welcome Back' : 'Begin Your Journey'}
            </p>
            <h2 className="text-2xl font-extrabold leading-tight">
              {mode === 'sign-in'
                ? 'Your living scrapbook is right where you left it.'
                : 'Turn every trip into a cinematic story map.'}
            </h2>
            <p className="text-xs text-white/80 leading-relaxed">
              Sync chapters, voice memories, and collaborative wishes privately across all your devices.
            </p>
          </div>
        </div>

        {/* Auth Form Side */}
        <div className="md:col-span-7 p-6 sm:p-9 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-[#161a32]">
                {mode === 'sign-in' ? 'Sign In' : 'Create Account'}
              </h1>
              <p className="text-xs text-[#574140] mt-0.5">
                {mode === 'sign-in'
                  ? 'Continue to your LifePath Memory Vault'
                  : 'Set up your personal travel archive'}
              </p>
            </div>
            <div className="flex bg-[#efeef9] p-1 rounded-full shrink-0">
              <button
                type="button"
                onClick={() => onSwitchMode('sign-in')}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
                  mode === 'sign-in' ? 'bg-white text-[#161a32] shadow-sm' : 'text-[#574140]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => onSwitchMode('sign-up')}
                className={`px-3 py-1.5 rounded-full text-[11px] font-bold whitespace-nowrap ${
                  mode === 'sign-up' ? 'bg-white text-[#161a32] shadow-sm' : 'text-[#574140]'
                }`}
              >
                Join
              </button>
            </div>
          </div>

          {/* Primary Google Sign-In */}
          <button
            type="button"
            onClick={() => void handleGoogleSignIn()}
            disabled={isSigningIn}
            className="w-full py-3.5 px-4 rounded-full bg-[#161a32] hover:bg-[#23284a] text-white text-sm font-bold flex items-center justify-center gap-2.5 shadow-md transition-colors disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
              />
              <path
                fill="#FBBC05"
                d="M5.3 14.8c-.2-.8-.4-1.8-.4-2.8s.1-2 .4-2.8L1.6 6.4C.6 8.1 0 10 0 12s.6 3.9 1.6 5.6l3.7-2.8z"
              />
              <path
                fill="#34A853"
                d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5L1.6 16.1C3.5 20.4 7.4 23 12 23z"
              />
            </svg>
            {isSigningIn ? 'Connecting with Google...' : 'Continue with Google'}
          </button>

          {authError && (
            <div className="p-3 rounded-2xl bg-[#ffdad7] text-[#ae2f34] text-xs font-semibold">
              {authError}
            </div>
          )}

          <div className="flex items-center gap-3 text-[11px] font-bold text-slate-400">
            <span className="flex-1 h-px bg-slate-200" />
            PREVIEW ONLY · USE GOOGLE ABOVE
            <span className="flex-1 h-px bg-slate-200" />
          </div>

          <form onSubmit={handleFormSubmit} autoComplete="off" className="space-y-3">
            {mode === 'sign-up' && (
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full name"
                autoComplete="off"
                className="w-full px-4 py-2.5 rounded-2xl bg-[#fbf8ff] border border-slate-200 text-sm text-[#161a32] focus:outline-none focus:ring-2 focus:ring-[#ae2f34]/25"
              />
            )}

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              autoComplete="off"
              className="w-full px-4 py-2.5 rounded-2xl bg-[#fbf8ff] border border-slate-200 text-sm text-[#161a32] focus:outline-none focus:ring-2 focus:ring-[#ae2f34]/25"
            />

            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                autoComplete="off"
                className="w-full px-4 py-2.5 pr-11 rounded-2xl bg-[#fbf8ff] border border-slate-200 text-sm text-[#161a32] focus:outline-none focus:ring-2 focus:ring-[#ae2f34]/25"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#574140]"
              >
                <span className="material-symbols-outlined text-[19px]">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>

            {mode === 'sign-up' && (
              <>
                <div className="flex gap-1.5 pt-0.5">
                  {[1, 2, 3, 4].map((lvl) => (
                    <div
                      key={lvl}
                      className={`h-1.5 flex-1 rounded-full ${
                        strength >= lvl
                          ? strength >= 3
                            ? 'bg-emerald-500'
                            : 'bg-[#fea52a]'
                          : 'bg-slate-200'
                      }`}
                    />
                  ))}
                </div>
                <div className="pt-1">
                  <p className="text-[11px] font-bold text-[#574140] mb-1.5">First trail interests</p>
                  <div className="flex flex-wrap gap-1.5">
                    {INTEREST_TAGS.map((tag) => (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => toggleInterest(tag)}
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border ${
                          selectedInterests.includes(tag)
                            ? 'bg-[#ffdad7] text-[#ae2f34] border-[#ae2f34]/30'
                            : 'bg-[#fbf8ff] text-[#574140] border-slate-200'
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              className="w-full py-3 rounded-full bg-gradient-to-r from-[#ae2f34] to-[#ff6b6b] text-white text-sm font-bold shadow-sm hover:opacity-95"
            >
              {mode === 'sign-in' ? 'Sign In with Google Instead' : 'Begin Journey with Google'}
            </button>
          </form>

          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="w-full text-center text-xs font-bold text-[#005db8] hover:underline pt-1"
          >
            Continue exploring guest preview
          </button>
        </div>
      </div>
    </div>
  );
};
