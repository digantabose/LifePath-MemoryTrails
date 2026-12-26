import React, { useEffect, useRef, useState } from 'react';
import { sanitizeMediaUrl } from '../utils/urlSafety';

interface VoiceMemoRecorderProps {
  audioTitle: string;
  audioDuration: string;
  audioUrl?: string;
  onChange: (patch: { audioTitle?: string; audioDuration?: string; audioUrl?: string }) => void;
  onShowToast: (msg: string) => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const VoiceMemoRecorder: React.FC<VoiceMemoRecorderProps> = ({
  audioTitle,
  audioDuration,
  audioUrl,
  onChange,
  onShowToast,
}) => {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      streamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const handleStart = async () => {
    setMicError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        const url = URL.createObjectURL(blob);
        onChange({
          audioUrl: url,
          audioDuration: formatTimer(Math.max(1, elapsedRef.current)),
        });
        stream.getTracks().forEach((t) => t.stop());
        onShowToast('Voice memo captured!');
      };

      elapsedRef.current = 0;
      setElapsed(0);
      setIsRecording(true);
      recorder.start();

      timerRef.current = window.setInterval(() => {
        elapsedRef.current += 1;
        setElapsed(elapsedRef.current);
      }, 1000);
    } catch {
      setMicError('Microphone access was blocked. Please allow microphone permission to record.');
    }
  };

  const elapsedRef = useRef(0);

  const handleStop = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setIsRecording(false);
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const handleClear = () => {
    if (audioUrl && audioUrl.startsWith('blob:')) {
      URL.revokeObjectURL(audioUrl);
    }
    onChange({ audioUrl: '', audioDuration: '0:00' });
    setElapsed(0);
    onShowToast('Removed voice recording');
  };

  return (
    <div className="rounded-2xl bg-[#f4f7fc] border border-[#005db8]/15 p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-full bg-[#005db8] text-white flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-[18px]">mic</span>
          </span>
          <div>
            <p className="text-xs font-extrabold text-[#161a32]">Voice Memo Recording</p>
            <p className="text-[11px] text-[#574140]">Record a live memory note with your microphone</p>
          </div>
        </div>
        <span className="text-xs font-extrabold text-[#005db8] tabular-nums">
          {isRecording ? `REC ${formatTimer(elapsed)}` : audioUrl ? audioDuration : 'Ready'}
        </span>
      </div>

      <input
        type="text"
        value={audioTitle}
        onChange={(e) => onChange({ audioTitle: e.target.value })}
        placeholder="Voice memo title..."
        className="w-full px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-bold text-[#161a32] focus:outline-none focus:ring-2 focus:ring-[#005db8]/25"
      />

      {/* Live Waveform while recording */}
      {isRecording && (
        <div className="flex items-center justify-center gap-1.5 h-10 bg-white/80 rounded-xl px-4">
          {[0.4, 0.9, 0.6, 1, 0.5, 0.85, 0.45, 0.95, 0.55, 0.8, 0.5, 0.7].map((h, i) => (
            <span
              key={i}
              style={{ height: `${h * 100}%`, transformOrigin: 'bottom' }}
              className={`w-1.5 rounded-full bg-[#ae2f34] eq-bar-${(i % 5) + 1}`}
            />
          ))}
        </div>
      )}

      {/* Playback if recorded */}
      {!isRecording && sanitizeMediaUrl(audioUrl, true) && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-white rounded-xl p-2.5 border border-slate-200/80">
          <audio controls src={sanitizeMediaUrl(audioUrl, true)} className="w-full h-9" />
          <button
            type="button"
            onClick={handleClear}
            className="px-3 py-1.5 rounded-full bg-[#ffdad7] text-[#ae2f34] text-[11px] font-bold shrink-0 whitespace-nowrap"
          >
            Delete
          </button>
        </div>
      )}

      {micError && (
        <p className="text-xs font-semibold text-[#ae2f34] bg-[#ffdad7]/60 rounded-xl px-3 py-2">
          {micError}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2">
        {!isRecording ? (
          <button
            type="button"
            onClick={() => void handleStart()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#005db8] text-white text-xs font-bold hover:opacity-95 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[16px]">fiber_manual_record</span>
            {audioUrl ? 'Re-record Memo' : 'Start Recording'}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleStop}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#ae2f34] text-white text-xs font-bold animate-pulse active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined text-[16px]">stop_circle</span>
            Stop Recording
          </button>
        )}
      </div>
    </div>
  );
};
