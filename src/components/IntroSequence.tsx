import { useState, useEffect } from 'react';
import { CARTOON_ASSETS } from '../data/gameData';
import { sound } from '../utils/audio';
import { Sparkles, Recycle, ChevronRight, AlertTriangle, Users } from 'lucide-react';
import hidayatOriginalPhoto from '../assets/images/kelompok3_member3_maroon_1787665983441.jpg';

interface IntroSequenceProps {
  onComplete: () => void;
}

export default function IntroSequence({ onComplete }: IntroSequenceProps) {
  // Step 1: Title screen "Clean Planet Adventure" (3 detik)
  // Step 2: Black screen "Game ini masih di tahap awal" (Player klik Melanjutkan)
  // Step 3: Screen "Dipersembahkan Oleh" + Animasi Tirai Merah Terbuka + Screen "Kelompok 3" (3 Foto)
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [titleProgress, setTitleProgress] = useState(0);
  const [curtainsOpened, setCurtainsOpened] = useState(false);
  const [isFadingOut, setIsFadingOut] = useState(false);

  // Step 1: 3-Second Timer for "Clean Planet Adventure" screen
  useEffect(() => {
    if (step !== 1) return;

    const startTime = Date.now();
    const durationMs = 3000; // Tepat 3 detik

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / durationMs) * 100));
      setTitleProgress(pct);
    }, 40);

    const timer = setTimeout(() => {
      clearInterval(interval);
      setStep(2);
      sound.playPop();
    }, durationMs);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [step]);

  // Step 3: Trigger Red Curtain Opening & Automatic Fade Out to Game
  useEffect(() => {
    if (step !== 3) return;

    // 1. Buka tirai merah setelah 350ms
    const curtainTimer = setTimeout(() => {
      setCurtainsOpened(true);
      sound.playFanfare();
    }, 350);

    // 2. Mulai memudar perlahan pada detik ke-3.5
    const fadeTimer = setTimeout(() => {
      setIsFadingOut(true);
    }, 3500);

    // 3. Masuk ke game setelah 4.5 detik
    const completeTimer = setTimeout(() => {
      onComplete();
    }, 4500);

    return () => {
      clearTimeout(curtainTimer);
      clearTimeout(fadeTimer);
      clearTimeout(completeTimer);
    };
  }, [step, onComplete]);

  // Handle klik tombol "Melanjutkan" dari Step 2 menuju Step 3
  const handleProceedToKelompok3 = () => {
    sound.playClick();
    setStep(3);
  };

  // STEP 1: Game Title Screen (3 Detik)
  if (step === 1) {
    return (
      <div
        id="intro-screen-title"
        className="absolute inset-0 z-50 flex flex-col items-center justify-between p-6 bg-emerald-950 select-none text-center anim-pop overflow-hidden"
      >
        {/* Background Atmosphere */}
        <img
          src={CARTOON_ASSETS.menuBg}
          alt="Menu Background"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none filter brightness-30 blur-xs"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/90 via-emerald-900/80 to-slate-950/95 z-0" />

        {/* Ambient Decorative Emojis */}
        <div className="absolute top-10 left-8 text-2xl anim-twinkle pointer-events-none opacity-75">🌍</div>
        <div className="absolute top-16 right-10 text-3xl anim-float-fast pointer-events-none opacity-85">✨</div>
        <div className="absolute bottom-16 left-10 text-2xl anim-float pointer-events-none opacity-75">🌱</div>
        <div className="absolute bottom-20 right-8 text-2xl anim-twinkle pointer-events-none opacity-80">♻️</div>

        {/* Top badge */}
        <div className="w-full flex justify-end z-10 pt-2">
          <span className="text-[10px] font-black text-emerald-300/80 uppercase tracking-widest bg-emerald-900/60 px-3 py-1 rounded-full border border-emerald-500/30">
            Survival Game 🌿
          </span>
        </div>

        {/* Center Main Title Content */}
        <div className="relative z-10 w-full flex flex-col items-center my-auto">
          {/* Glowing Animated Earth Badge */}
          <div className="relative mb-5 anim-bounce-slow">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl border-4 border-emerald-300 shadow-[0_0_40px_rgba(16,185,129,0.7)] bg-gradient-to-br from-emerald-400 via-teal-500 to-emerald-700 flex flex-col items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 border-2 border-dashed border-emerald-200/40 rounded-3xl animate-spin duration-1000" />
              <div className="relative z-10 text-5xl sm:text-6xl anim-float filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.5)]">
                🌍
              </div>
            </div>

            <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 bg-amber-400 text-emerald-950 text-[10px] font-black px-3 py-0.5 rounded-full border-2 border-white shadow-md flex items-center gap-1 whitespace-nowrap">
              <Sparkles className="w-3 h-3 fill-current" />
              <span>OFFICIAL</span>
            </div>
          </div>

          {/* Exact Game Name: "Clean Planet Adventure" */}
          <h1 className="text-2xl sm:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-emerald-200 to-teal-200 drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] tracking-wide mb-2 px-2">
            Clean Planet Adventure
          </h1>

          <p className="text-xs sm:text-sm text-emerald-200 font-extrabold drop-shadow max-w-[280px] leading-relaxed">
            Misi Edukasi Lingkungan & Menjaga Kelestarian Bumi
          </p>
        </div>

        {/* Bottom 3-Second Progress Bar */}
        <div className="relative z-10 w-full max-w-xs flex flex-col items-center pb-4">
          <div className="w-full bg-emerald-950/90 rounded-full h-3.5 p-0.5 border-2 border-emerald-400/80 shadow-inner mb-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-300 rounded-full transition-all duration-75 shadow-md flex items-center justify-end pr-1"
              style={{ width: `${titleProgress}%` }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
            </div>
          </div>
          <span className="text-[11px] font-black text-emerald-300/90 flex items-center gap-1.5">
            <Recycle className="w-3.5 h-3.5 animate-spin" />
            <span>Memulai Permainan...</span>
          </span>
        </div>
      </div>
    );
  }

  // STEP 2: Black Screen with Text "Game ini masih di tahap awal pengembangan"
  if (step === 2) {
    return (
      <div
        id="intro-screen-early-stage"
        className="absolute inset-0 z-50 flex flex-col items-center justify-between p-6 bg-black select-none text-center anim-pop overflow-hidden transition-all"
      >
        {/* Top Notice Tag */}
        <div className="w-full flex justify-center pt-3 z-10">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-400/90 bg-neutral-900 border border-neutral-800 px-3.5 py-1.5 rounded-full shadow-inner">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>Pemberitahuan Game</span>
          </div>
        </div>

        {/* Center Black Screen Text */}
        <div className="w-full max-w-xs flex flex-col items-center my-auto z-10 px-2">
          {/* Subtle Construction Icon */}
          <div className="w-16 h-16 rounded-2xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-3xl mb-5 shadow-2xl anim-float">
            🚧
          </div>

          {/* Requested Text: "Game ini masih di tahap awal pengembangan" */}
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide mb-3 leading-snug">
            Game ini masih di tahap awal pengembangan
          </h2>

          <p className="text-xs text-neutral-400 font-semibold leading-relaxed mb-8">
            Beberapa fitur, level tantangan, dan visual sedang dalam tahap pengembangan serta penyempurnaan berkala.
          </p>

          {/* Tombol Melanjutkan */}
          <button
            id="btn-intro-melanjutkan"
            onClick={handleProceedToKelompok3}
            className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 border-2 border-emerald-300 shadow-[0_10px_25px_rgba(16,185,129,0.35)] transition-transform active:scale-95 cursor-pointer anim-pop"
          >
            <span>Melanjutkan</span>
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Bottom footer text */}
        <div className="w-full flex flex-col items-center pb-2 z-10">
          <span className="text-[10px] text-neutral-600 font-semibold">
            Klik tombol Melanjutkan untuk melihat tim pengembang
          </span>
        </div>
      </div>
    );
  }

  // STEP 3: "Dipersembahkan Oleh" + Animasi Tirai Merah Terbuka + Screen "Kelompok 3" (3 Foto)
  return (
    <div
      id="intro-screen-kelompok-3"
      className={`absolute inset-0 z-50 flex flex-col items-center justify-between p-4 sm:p-6 bg-gradient-to-b from-slate-950 via-indigo-950 to-slate-950 select-none text-center overflow-hidden transition-opacity duration-1000 ease-out ${
        isFadingOut ? 'opacity-0 scale-98 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Background Stage Lights & Ambient Atmosphere */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_35%,_rgba(120,53,15,0.35),_transparent_75%)] pointer-events-none" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_65%,_rgba(99,102,241,0.25),_transparent_70%)] pointer-events-none" />

      {/* =========================================================================
          RED THEATER CURTAIN ANIMATION
          Tirai Merah Terbelah Membuka ke Kiri & Kanan dengan Mewah
          ========================================================================= */}
      {/* Left Red Curtain */}
      <div
        className={`absolute inset-y-0 left-0 w-1/2 z-40 bg-gradient-to-r from-red-950 via-red-800 to-rose-900 border-r-4 border-amber-400 shadow-[20px_0_40px_rgba(0,0,0,0.9)] transition-transform duration-1200 ease-in-out flex flex-col justify-between py-6 overflow-hidden ${
          curtainsOpened ? '-translate-x-full' : 'translate-x-0'
        }`}
      >
        {/* Velvet Texture Folds */}
        <div className="absolute inset-0 opacity-30 bg-[repeating-linear-gradient(90deg,transparent,transparent_20px,rgba(0,0,0,0.4)_20px,rgba(0,0,0,0.4)_40px)]" />
        <div className="absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-amber-500 to-amber-700 border-b-2 border-amber-300 opacity-90 shadow-md" />
        <div className="absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-amber-600 to-amber-800 border-t-2 border-amber-300 opacity-90 shadow-md flex items-center justify-around">
          <span className="text-amber-200 text-xs">⚜️</span>
          <span className="text-amber-200 text-xs">⚜️</span>
          <span className="text-amber-200 text-xs">⚜️</span>
        </div>
      </div>

      {/* Right Red Curtain */}
      <div
        className={`absolute inset-y-0 right-0 w-1/2 z-40 bg-gradient-to-l from-red-950 via-red-800 to-rose-900 border-l-4 border-amber-400 shadow-[-20px_0_40px_rgba(0,0,0,0.9)] transition-transform duration-1200 ease-in-out flex flex-col justify-between py-6 overflow-hidden ${
          curtainsOpened ? 'translate-x-full' : 'translate-x-0'
        }`}
      >
        {/* Velvet Texture Folds */}
        <div className="absolute inset-0 opacity-30 bg-[repeating-linear-gradient(90deg,transparent,transparent_20px,rgba(0,0,0,0.4)_20px,rgba(0,0,0,0.4)_40px)]" />
        <div className="absolute top-0 inset-x-0 h-10 bg-gradient-to-b from-amber-500 to-amber-700 border-b-2 border-amber-300 opacity-90 shadow-md" />
        <div className="absolute bottom-0 inset-x-0 h-8 bg-gradient-to-t from-amber-600 to-amber-800 border-t-2 border-amber-300 opacity-90 shadow-md flex items-center justify-around">
          <span className="text-amber-200 text-xs">⚜️</span>
          <span className="text-amber-200 text-xs">⚜️</span>
          <span className="text-amber-200 text-xs">⚜️</span>
        </div>
      </div>

      {/* Top Header: "Dipersembahkan Oleh" */}
      <div className="w-full flex flex-col items-center pt-2 sm:pt-4 z-20 anim-pop">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 via-amber-400/30 to-amber-500/20 border border-amber-400/60 shadow-[0_0_20px_rgba(245,158,11,0.3)]">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300 anim-twinkle" />
          <span className="text-xs sm:text-sm font-black text-amber-200 uppercase tracking-widest drop-shadow">
            Dipersembahkan Oleh
          </span>
          <Sparkles className="w-3.5 h-3.5 text-amber-300 fill-amber-300 anim-twinkle" />
        </div>
      </div>

      {/* Center Stage Content: Single Photo of Kelompok 3 placed neatly above "Kelompok 3" */}
      <div className="w-full max-w-sm flex flex-col items-center my-auto z-20 px-2 anim-pop">
        {/* Single Developer Photo Frame */}
        <div className="flex flex-col items-center mb-4 sm:mb-5 group transform transition-transform hover:scale-105">
          <div className="relative w-36 h-44 sm:w-44 sm:h-52 rounded-3xl p-1.5 bg-gradient-to-tr from-amber-400 via-yellow-200 to-amber-500 border-3 sm:border-4 border-white/95 shadow-[0_12px_35px_rgba(0,0,0,0.8)] overflow-hidden flex items-center justify-center anim-glow">
            <img
              src={hidayatOriginalPhoto}
              alt="Foto Asli Kelompok 3 - Muh. Nurhidayat"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover rounded-2xl filter brightness-105 contrast-105 transition-transform duration-500 group-hover:scale-108"
            />

            {/* Glowing Accent Ring */}
            <div className="absolute inset-0 rounded-2xl border-2 border-amber-300/40 pointer-events-none" />

            {/* Shimmer light effect */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-75 pointer-events-none" />
          </div>
        </div>

        {/* Title: "Kelompok 3" (Extra Besar & Bercahaya Emas di Bawah Foto) */}
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-amber-400 tracking-wider mb-1 drop-shadow-[0_6px_25px_rgba(245,158,11,0.6)]">
          Kelompok 3
        </h1>

        <p className="text-[11px] sm:text-xs text-indigo-200 font-extrabold tracking-widest uppercase opacity-95 flex items-center gap-1.5">
          <span>🌟</span>
          <span>Clean Planet Adventure Creator Team</span>
          <span>🌟</span>
        </p>
      </div>

      {/* Bottom Footer Note */}
      <div className="w-full flex justify-center pb-2 z-20">
        <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1 bg-slate-900/60 px-3 py-1 rounded-full border border-slate-800">
          <Users className="w-3 h-3 text-indigo-400" />
          <span>Memulai Petualangan Menyelamatkan Bumi...</span>
        </span>
      </div>
    </div>
  );
}
