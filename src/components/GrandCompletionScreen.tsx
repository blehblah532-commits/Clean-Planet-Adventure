import { useEffect, useState } from 'react';
import { Sparkles, Heart, Trophy, Crown, ArrowRight } from 'lucide-react';
import { sound } from '../utils/audio';

interface GrandCompletionScreenProps {
  onDismiss: () => void;
}

export default function GrandCompletionScreen({ onDismiss }: GrandCompletionScreenProps) {
  const [opacity, setOpacity] = useState<number>(1);
  const [isFading, setIsFading] = useState<boolean>(false);

  useEffect(() => {
    // Play celebratory victory fanfare sound
    sound.playFanfare();
    sound.playLevelComplete();

    // Start slow fade out after 3.2 seconds, fading completely over 1.8 seconds (total 5.0s)
    const fadeTimer = setTimeout(() => {
      setIsFading(true);
      setOpacity(0);
    }, 3500);

    const completeTimer = setTimeout(() => {
      onDismiss();
    }, 5200);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(completeTimer);
    };
  }, [onDismiss]);

  const handleManualSkip = () => {
    sound.playClick();
    setIsFading(true);
    setOpacity(0);
    setTimeout(() => {
      onDismiss();
    }, 300);
  };

  return (
    <div
      id="screen-grand-completion-thanks"
      onClick={handleManualSkip}
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center p-4 sm:p-6 bg-slate-950/95 backdrop-blur-md select-none cursor-pointer transition-opacity duration-1000 ease-out ${
        isFading ? 'pointer-events-none' : ''
      }`}
      style={{ opacity }}
    >
      {/* Background Starry Aura & Radiance */}
      <div className="absolute inset-0 bg-[radial-gradient(#10b981_2px,transparent_2px)] [background-size:24px_24px] opacity-40 pointer-events-none" />
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-emerald-500/20 filter blur-3xl anim-glow pointer-events-none" />
      <div className="absolute w-60 h-60 rounded-full bg-amber-400/20 filter blur-2xl anim-twinkle pointer-events-none" />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-lg cartoon-card p-6 sm:p-8 bg-gradient-to-b from-white via-emerald-50 to-teal-50 border-4 border-amber-300 shadow-[0_20px_50px_rgba(0,0,0,0.6)] text-center anim-pop flex flex-col items-center">
        {/* Crown & Earth Visual */}
        <div className="relative mb-3 flex items-center justify-center">
          <div className="absolute -top-6 text-3xl sm:text-4xl text-amber-500 anim-float">
            👑
          </div>
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-400 border-4 border-amber-300 shadow-2xl flex items-center justify-center text-4xl sm:text-5xl anim-glow">
            🌍
          </div>
          {/* Sparkles around Earth */}
          <span className="absolute -top-2 -left-2 text-2xl anim-twinkle">✨</span>
          <span className="absolute -bottom-1 -right-2 text-2xl anim-twinkle" style={{ animationDelay: '0.7s' }}>🌟</span>
          <span className="absolute top-1/2 -right-6 text-xl text-rose-500 anim-bounce-slow">💖</span>
        </div>

        {/* Primary Screen Text Requested by User: "TERIMA KASIH SUDAH BERMAIN" */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-amber-100 border border-amber-300 rounded-full text-amber-900 text-xs font-black mb-2 shadow-xs">
          <Crown className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
          <span>100% KELENGKAPAN PERMAINAN PARIPURNA</span>
        </div>

        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black text-emerald-950 tracking-tight leading-tight uppercase drop-shadow-sm mb-1">
          Terima Kasih <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-500 via-yellow-400 to-emerald-600">
            Sudah Bermain
          </span>
        </h1>

        <p className="text-xs sm:text-sm font-extrabold text-emerald-900 mt-2 max-w-sm leading-relaxed">
          Kamu telah menyelesaikan seluruh <span className="text-emerald-700 font-black">Level Petualangan</span>, <span className="text-teal-700 font-black">Kuis Edukasi</span>, dan <span className="text-amber-700 font-black">Semua Pencapaian</span>!
        </p>

        {/* Reward Companion Notice */}
        <div className="my-3.5 p-3 sm:p-4 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 text-white rounded-2xl border-2 border-emerald-300 shadow-md w-full text-left flex items-center gap-3 anim-jelly">
          <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/40 flex items-center justify-center text-2xl shrink-0 anim-earth-hop">
            🌍
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-1 text-amber-300 text-xs font-black">
              <Sparkles className="w-3.5 h-3.5 fill-amber-300" />
              <span>Hadiah Teman Spesial Terbuka!</span>
            </div>
            <p className="text-[11px] sm:text-xs text-emerald-100 font-bold leading-tight mt-0.5">
              Simbol Bumi kini menjadi teman setiamu yang terpantul-pantul di Menu Utama. Ketuk dia untuk mendengar suaranya!
            </p>
          </div>
        </div>

        {/* Gentle skip/tap prompt & Fade indicator */}
        <div className="flex items-center justify-center gap-2 text-[10px] sm:text-xs text-slate-500 font-black mt-1">
          <span className="animate-pulse">✨ Layar perlahan menghilang... (Ketuk di mana saja untuk lanjut)</span>
          <ArrowRight className="w-3 h-3 text-emerald-600" />
        </div>
      </div>
    </div>
  );
}
