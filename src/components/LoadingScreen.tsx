import { useState, useEffect } from 'react';
import { CARTOON_ASSETS, MOTIVATIONAL_ECO_QUOTES } from '../data/gameData';
import { Sparkles, Heart, RefreshCw, Recycle, Leaf } from 'lucide-react';

interface LoadingScreenProps {
  onComplete: () => void;
  title?: string;
  subtitle?: string;
  durationMs?: number;
}

export default function LoadingScreen({
  onComplete,
  title = 'Menyiapkan Petualangan Bersih...',
  subtitle = 'Ayo Peduli & Jaga Kebersihan Lingkungan!',
  durationMs = 1800
}: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  // Pick random quote initially
  const [quoteIndex, setQuoteIndex] = useState(() => Math.floor(Math.random() * MOTIVATIONAL_ECO_QUOTES.length));

  // Cycle quote if duration is long enough or randomly flip
  useEffect(() => {
    const quoteInterval = setInterval(() => {
      setQuoteIndex(prev => (prev + 1) % MOTIVATIONAL_ECO_QUOTES.length);
    }, 2500);

    return () => clearInterval(quoteInterval);
  }, []);

  // Smooth progress bar animation
  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / durationMs) * 100));
      setProgress(pct);

      if (elapsed >= durationMs) {
        clearInterval(interval);
        setTimeout(() => {
          onComplete();
        }, 120);
      }
    }, 30);

    return () => clearInterval(interval);
  }, [durationMs, onComplete]);

  const currentQuote = MOTIVATIONAL_ECO_QUOTES[quoteIndex];

  return (
    <div
      id="screen-loading"
      className="absolute inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-6 bg-emerald-950/90 backdrop-blur-md select-none text-center anim-pop"
    >
      {/* Cartoon Background Overlay */}
      <img
        src={CARTOON_ASSETS.menuBg}
        alt="Cartoon Loading Background"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none filter brightness-40 blur-xs"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/80 via-emerald-900/85 to-slate-950/95 z-0" />

      {/* Floating Sparkles & Emojis */}
      <div className="absolute top-8 left-8 text-2xl anim-twinkle pointer-events-none opacity-80">🌱</div>
      <div className="absolute top-12 right-10 text-3xl anim-float-fast pointer-events-none opacity-85">✨</div>
      <div className="absolute bottom-10 left-10 text-2xl anim-float pointer-events-none opacity-75">🍃</div>
      <div className="absolute bottom-12 right-8 text-2xl anim-twinkle pointer-events-none opacity-80">♻️</div>

      <div className="relative z-10 w-full max-w-md flex flex-col items-center">
        {/* Animated Cartoon Recycle Logo Badge */}
        <div className="relative mb-4 anim-bounce-slow">
          <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-4 border-emerald-300 shadow-[0_0_35px_rgba(16,185,129,0.6)] bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-700 flex flex-col items-center justify-center relative overflow-hidden">
            {/* Spinning decorative ring */}
            <div className="absolute inset-0 border-2 border-dashed border-emerald-200/40 rounded-3xl animate-spin duration-1000" />
            
            {/* Rotating 3D Cartoon Recycle Icon */}
            <div className="relative z-10 anim-float">
              <Recycle className="w-12 h-12 sm:w-14 sm:h-14 text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)] stroke-[2.5]" />
            </div>

            {/* Glowing Leaf overlay */}
            <div className="absolute top-1.5 right-1.5 bg-amber-400 text-emerald-950 p-1 rounded-full border border-white shadow-xs">
              <Leaf className="w-3 h-3 fill-emerald-950" />
            </div>
          </div>

          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-amber-400 text-emerald-950 text-[10px] sm:text-xs font-black px-3 py-0.5 rounded-full border-2 border-white shadow-md flex items-center gap-1 whitespace-nowrap">
            <Sparkles className="w-3.5 h-3.5 fill-current" />
            <span>RECYCLE • PEDULI</span>
          </div>
        </div>

        {/* Title */}
        <h2 className="text-xl sm:text-2xl font-black text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] tracking-wide mb-1 mt-1">
          {title}
        </h2>
        <p className="text-xs text-emerald-200 font-bold mb-4 drop-shadow">
          {subtitle}
        </p>

        {/* Cartoon Progress Bar */}
        <div className="w-full bg-emerald-950/90 rounded-full h-4 p-0.5 border-2 border-emerald-300/80 shadow-inner mb-2 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-300 rounded-full transition-all duration-75 shadow-md flex items-center justify-end pr-1"
            style={{ width: `${progress}%` }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
          </div>
        </div>
        <div className="w-full flex justify-between text-[11px] font-black text-emerald-200 px-1 mb-4">
          <span>Memuat aset permainan...</span>
          <span className="text-amber-300 font-extrabold">{progress}%</span>
        </div>

        {/* Varied Motivational Quote Card */}
        <div className="w-full cartoon-card p-3.5 sm:p-4 text-left shadow-2xl border-3 border-emerald-300 bg-white/95 anim-pop transition-all">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5 text-xs font-black text-emerald-900">
              <span className="text-sm">💡</span>
              <span>MOTIVASI PEDULI SAMPAH</span>
            </div>
            <button
              onClick={() => setQuoteIndex(prev => (prev + 1) % MOTIVATIONAL_ECO_QUOTES.length)}
              className="text-[10px] text-emerald-700 hover:text-emerald-950 font-black flex items-center gap-0.5 cursor-pointer bg-emerald-100 px-2 py-0.5 rounded-full"
              title="Ganti Kata Motivasi"
            >
              <RefreshCw className="w-3 h-3" /> Ganti
            </button>
          </div>

          <p className="text-xs sm:text-[13px] font-extrabold text-emerald-950 leading-relaxed italic bg-emerald-50/90 p-2.5 rounded-2xl border border-emerald-200">
            "{currentQuote}"
          </p>

          <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-emerald-100 text-[10px] text-emerald-700 font-black">
            <span className="flex items-center gap-1">
              <Heart className="w-3 h-3 text-rose-500 fill-rose-500" /> Jaga Kebersihan
            </span>
            <span>Bumi Sehat, Kita Bahagia 🌿</span>
          </div>
        </div>
      </div>
    </div>
  );
}
