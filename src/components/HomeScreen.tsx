import { useState } from 'react';
import { Play, History, Trophy, Crown, MessageCircleQuestion, ShieldCheck, RotateCcw, User, Zap, Lock, Brain, Sparkles } from 'lucide-react';
import { CARTOON_ASSETS, getRandomMotivationalQuote } from '../data/gameData';
import { sound } from '../utils/audio';
import MenuTrashCollectorBg from './MenuTrashCollectorBg';
import BouncingEarthCompanion from './BouncingEarthCompanion';

interface HomeScreenProps {
  onStartAdventure: () => void;
  onStartQuiz: () => void;
  onOpenQuizHistory: () => void;
  onStartInfinite?: () => void;
  onOpenInfiniteHistory?: () => void;
  onOpenHistory: () => void;
  onOpenAchievements: () => void;
  onOpenRecycleMascot: () => void;
  onOpenDevelopers?: () => void;
  onOpenSelfHealing?: () => void;
  onOpenResetAll?: () => void;
  onReplayGrandCompletion?: () => void;
  bestLevel: number;
  totalRuns: number;
  unlockedAchievementsCount: number;
  isInfiniteUnlocked: boolean;
  isQuizUnlocked: boolean;
  isGame100PercentCompleted: boolean;
  lives: number;
}

export default function HomeScreen({
  onStartAdventure,
  onStartQuiz,
  onOpenQuizHistory,
  onStartInfinite,
  onOpenInfiniteHistory,
  onOpenHistory,
  onOpenAchievements,
  onOpenRecycleMascot,
  onOpenDevelopers,
  onOpenSelfHealing,
  onOpenResetAll,
  onReplayGrandCompletion,
  bestLevel,
  totalRuns,
  unlockedAchievementsCount,
  isInfiniteUnlocked,
  isQuizUnlocked,
  isGame100PercentCompleted,
  lives
}: HomeScreenProps) {
  const quote = getRandomMotivationalQuote();
  const [lockedToast, setLockedToast] = useState<string | null>(null);

  const handleQuizClick = () => {
    if (!isQuizUnlocked) {
      sound.playWrong();
      setLockedToast('🔒 Selesaikan seluruh Level Petualangan Utama (Level 1-6) terlebih dahulu untuk membuka Mode Kuis!');
      setTimeout(() => setLockedToast(null), 4000);
      return;
    }
    sound.playClick();
    onStartQuiz();
  };

  const handleInfiniteClick = () => {
    if (!isInfiniteUnlocked) {
      sound.playWrong();
      setLockedToast('🔒 Selesaikan Level 1-6 Petualangan Utama dulu untuk membuka Mode Tak Terbatas!');
      setTimeout(() => setLockedToast(null), 3500);
      return;
    }

    if (onStartInfinite) {
      sound.playClick();
      onStartInfinite();
    }
  };

  return (
    <div id="home-screen-survival" className="relative w-full h-full flex flex-col items-center justify-between p-2 sm:p-3 md:p-4 select-none overflow-hidden">
      {/* Background Atmosphere */}
      <div className="absolute inset-0 bg-cover bg-center opacity-30 pointer-events-none" style={{ backgroundImage: `url(${CARTOON_ASSETS.menuBg})` }} />
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/70 via-emerald-900/60 to-emerald-950/90 pointer-events-none" />

      {/* Dynamic Animated Background: Falling Trash & Auto-Emptying Trash Bins */}
      <MenuTrashCollectorBg />

      {/* Top Floating Bar with Developer Profile Round Button at Top-Right */}
      <div className="relative z-10 w-full flex justify-end items-center max-w-md md:max-w-xl lg:max-w-2xl shrink-0">
        {onOpenDevelopers && (
          <button
            id="btn-home-dev-profile-round"
            onClick={() => {
              sound.playClick();
              onOpenDevelopers();
            }}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-indigo-600 via-indigo-700 to-purple-700 hover:from-indigo-500 hover:to-purple-600 text-white flex items-center justify-center border-2 border-indigo-300/80 shadow-md transition-transform active:scale-90 cursor-pointer anim-pop shrink-0"
            title="Profil Tim Pengembang (Kelompok 3)"
          >
            <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-indigo-100" />
          </button>
        )}
      </div>

      {/* Main Responsive Body: 1 Column on Mobile, 2 Columns on Laptop/Desktop */}
      <div className="relative z-10 flex-1 w-full max-w-md md:max-w-xl lg:max-w-2xl flex flex-col md:flex-row items-center justify-center md:justify-between gap-2 sm:gap-3 md:gap-5 my-auto overflow-hidden py-1">
        {/* Left Column (Desktop) / Top Section (Mobile): Earth Hero & Title */}
        <div className="flex flex-col items-center text-center max-w-xs md:max-w-xs shrink-0">
          {/* Animated Rotating Earth with Aura */}
          <div className="relative mb-1">
            <div className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full bg-emerald-500/30 filter blur-lg absolute inset-0 anim-glow" />
            <div className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 rounded-full bg-gradient-to-tr from-emerald-600 via-teal-400 to-cyan-400 border-2 sm:border-3 border-white/90 shadow-lg flex items-center justify-center anim-glow">
              <span className="text-2xl sm:text-3xl md:text-4xl anim-spin-earth select-none">🌍</span>
            </div>
            {/* Golden Sparkle Icon */}
            <span className="absolute -top-1 -right-1 text-lg sm:text-xl anim-twinkle">✨</span>
          </div>

          {/* Title */}
          <h1 className="text-lg sm:text-xl md:text-2xl font-black text-white tracking-wide leading-tight drop-shadow-[0_3px_8px_rgba(0,0,0,0.8)]">
            Clean Planet <span className="text-amber-300">Adventure</span>
          </h1>
          <p className="text-[10px] sm:text-xs font-extrabold text-emerald-200 mt-0.5 max-w-xs drop-shadow-sm">
            Bertahan Hidup Membersihkan Sampah
          </p>

          {/* Interactive Recycle Logo Mascot Button (Tanya Si Recycle) */}
          <button
            id="btn-recycle-mascot-qa"
            onClick={() => {
              sound.playClick();
              onOpenRecycleMascot();
            }}
            className="my-1.5 md:my-2 bg-emerald-800/90 hover:bg-emerald-700/95 border-2 border-emerald-400/90 rounded-2xl px-2.5 py-1 sm:px-3 sm:py-1.5 flex items-center gap-2 shadow-md transition-all transform hover:scale-105 active:scale-95 cursor-pointer max-w-[240px] anim-glow"
          >
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-500 border border-emerald-300 flex items-center justify-center text-sm sm:text-base shadow-xs shrink-0 anim-jelly">
              ♻️
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1">
                <span className="text-[10px] sm:text-xs font-black text-amber-300">Tanya Si Recycle 🤖</span>
                <MessageCircleQuestion className="w-3 h-3 text-amber-300" />
              </div>
              <span className="text-[8px] sm:text-[9px] text-emerald-200 font-bold block leading-tight">
                Tanya seputar sampah & daur ulang!
              </span>
            </div>
          </button>

          {/* Dynamic Eco Quote & Auto-Repair Status */}
          <div className="flex flex-col items-center gap-0.5">
            <p className="text-[8px] sm:text-[9px] text-emerald-300/90 font-bold italic px-2 max-w-[230px] line-clamp-2">
              "{quote}"
            </p>

            {onOpenSelfHealing && (
              <button
                onClick={() => {
                  sound.playClick();
                  onOpenSelfHealing();
                }}
                className="text-[8px] text-emerald-300 hover:text-emerald-100 bg-emerald-950/70 hover:bg-emerald-900 border border-emerald-500/50 px-2 py-0.5 rounded-full flex items-center gap-1 font-extrabold cursor-pointer transition-all active:scale-95 shadow-xs mt-0.5"
                title="Periksa status perbaikan otomatis"
              >
                <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
                <span>Sistem Bebas Bug 🛡️</span>
              </button>
            )}
          </div>
        </div>

        {/* Right Column (Desktop) / Bottom Section (Mobile): Action Buttons Hub */}
        <div className="w-full max-w-[260px] sm:max-w-xs md:max-w-[260px] flex flex-col gap-1.5 sm:gap-2 shrink-0">
          {/* Main Start Adventure Button */}
          <button
            id="btn-start-survival-adventure"
            onClick={() => {
              sound.playClick();
              onStartAdventure();
            }}
            className="w-full btn-cartoon-yellow py-2 sm:py-2.5 md:py-3 px-3 sm:px-4 rounded-xl sm:rounded-2xl flex items-center justify-center gap-2 text-xs sm:text-sm md:text-base font-black uppercase tracking-wider cursor-pointer shadow-lg transition-all transform active:scale-95 anim-pop"
          >
            <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-current text-amber-950" />
            <span>Mulai Petualangan</span>
          </button>

          {/* Terima Kasih Telah Bermain - Special 100% Completion Tribute Banner */}
          {isGame100PercentCompleted && (
            <div
              id="banner-game-100-complete-thanks"
              onClick={() => {
                if (onReplayGrandCompletion) {
                  sound.playFanfare();
                  onReplayGrandCompletion();
                }
              }}
              className="w-full bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 border-2 border-white rounded-xl sm:rounded-2xl p-2 sm:p-2.5 shadow-xl text-center anim-glow my-0.5 cursor-pointer hover:brightness-105 active:scale-98 transition-transform"
              title="Ketuk untuk melihat kembali layar perayaan Terima Kasih Sudah Bermain!"
            >
              <div className="flex items-center justify-center gap-1.5 text-amber-950 font-black text-[11px] sm:text-xs md:text-sm tracking-wide">
                <span>✨</span>
                <span>TERIMA KASIH TELAH BERMAIN</span>
                <span>✨</span>
              </div>
              <p className="text-[8px] sm:text-[9px] text-amber-900 font-extrabold mt-0.5 leading-tight">
                🌟 Selamat! Seluruh Pencapaian & Kuis telah tuntas sempurna! (Ketuk di sini) 🌍
              </p>
            </div>
          )}

          {/* Locked feedback toast */}
          {lockedToast && (
            <div className="p-2 bg-amber-500 text-amber-950 font-black text-[10px] rounded-xl text-center shadow-lg border border-white anim-pop">
              {lockedToast}
            </div>
          )}

          {/* Mode Quiz Button (Unlocked only after completing Main Levels 1-6) */}
          <button
            id="btn-start-quiz-mode"
            onClick={handleQuizClick}
            className={`w-full py-2 sm:py-2.5 px-3 rounded-xl sm:rounded-2xl flex items-center justify-center gap-2 text-xs sm:text-sm font-black uppercase tracking-wider cursor-pointer shadow-md border-2 transition-all transform active:scale-95 ${
              isQuizUnlocked
                ? 'bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-teal-950 border-white anim-glow'
                : 'bg-slate-800/90 hover:bg-slate-750 text-slate-300 border-slate-600/80 opacity-80'
            }`}
            title={isQuizUnlocked ? 'Buka Mode Kuis Edukasi 15 Soal' : 'Selesaikan Petualangan Level 1-6 untuk membuka kuis'}
          >
            {isQuizUnlocked ? (
              <>
                <Brain className="w-4 h-4 text-teal-950 shrink-0" />
                <span>Mode Quiz (15 Soal) 🧠</span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Mode Quiz 🔒 (Terkunci)</span>
              </>
            )}
          </button>

          {/* Sub Navigation Hub: Achievements, Adventure History & Quiz History */}
          <div className="grid grid-cols-3 gap-1 sm:gap-1.5 w-full">
            {/* Achievements Button */}
            <button
              id="btn-open-achievements-menu"
              onClick={() => {
                sound.playClick();
                onOpenAchievements();
              }}
              className="btn-cartoon-white py-1.5 sm:py-2 px-1 rounded-xl flex items-center justify-center gap-1 text-[9px] sm:text-[11px] font-black cursor-pointer shadow-sm transition-transform active:scale-95"
              title="Daftar Piala & Pencapaian"
            >
              <Trophy className="w-3 h-3 text-amber-600 fill-amber-400 shrink-0" />
              <span className="truncate">Piala ({unlockedAchievementsCount})</span>
            </button>

            {/* Adventure History */}
            <button
              id="btn-open-history-menu"
              onClick={() => {
                sound.playClick();
                onOpenHistory();
              }}
              className="btn-cartoon-white py-1.5 sm:py-2 px-1 rounded-xl flex items-center justify-center gap-1 text-[9px] sm:text-[11px] font-black cursor-pointer shadow-sm transition-transform active:scale-95"
              title="Riwayat Petualangan Utama"
            >
              <History className="w-3 h-3 text-emerald-800 shrink-0" />
              <span className="truncate">Riwayat ({totalRuns})</span>
            </button>

            {/* Quiz History Button */}
            <button
              id="btn-open-quiz-history-menu"
              onClick={() => {
                sound.playClick();
                onOpenQuizHistory();
              }}
              className="bg-gradient-to-r from-teal-500 to-cyan-500 hover:from-teal-400 hover:to-cyan-400 text-teal-950 border border-white/80 py-1.5 sm:py-2 px-1 rounded-xl flex items-center justify-center gap-1 text-[9px] sm:text-[11px] font-black cursor-pointer shadow-sm transition-transform active:scale-95"
              title="Riwayat & High Score Mode Quiz"
            >
              <Brain className="w-3 h-3 text-teal-950 shrink-0" />
              <span className="truncate">Skor Kuis</span>
            </button>
          </div>

          {/* Reset All Game Button */}
          {onOpenResetAll && (
            <button
              id="btn-home-reset-all"
              onClick={() => {
                sound.playClick();
                onOpenResetAll();
              }}
              className="text-[8px] sm:text-[9px] text-emerald-400/80 hover:text-rose-300 flex items-center justify-center gap-1 font-bold pt-0.5 cursor-pointer transition-colors active:scale-95 mx-auto"
              title="Mulai permainan dari awal seperti baru"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              <span>Reset Total Game</span>
            </button>
          )}
        </div>
      </div>

      {/* Interactive Bouncing Earth Companion in Menu upon 100% Completion */}
      {isGame100PercentCompleted && (
        <BouncingEarthCompanion onReplayGrandScreen={onReplayGrandCompletion} />
      )}
    </div>
  );
}


