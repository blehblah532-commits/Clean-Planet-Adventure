import { Volume2, VolumeX, History, Trophy, Home, ShieldCheck, Users } from 'lucide-react';
import { sound } from '../utils/audio';

interface NavbarProps {
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenHistory: () => void;
  onOpenAchievements: () => void;
  onOpenQuizHistory?: () => void;
  onOpenInfiniteHistory?: () => void;
  onOpenSelfHealing: () => void;
  onOpenDevelopers?: () => void;
  onGoHome: () => void;
  lives: number;
  currentLevel: number;
  unlockedAchievementsCount: number;
  isHome: boolean;
}

export default function Navbar({
  isMuted,
  onToggleMute,
  onOpenHistory,
  onOpenAchievements,
  onOpenQuizHistory,
  onOpenInfiniteHistory,
  onOpenSelfHealing,
  onOpenDevelopers,
  onGoHome,
  lives,
  currentLevel,
  unlockedAchievementsCount,
  isHome
}: NavbarProps) {
  // Render visual hearts for 5.0 lives
  const renderHearts = () => {
    const hearts = [];
    for (let i = 1; i <= 5; i++) {
      if (lives >= i) {
        hearts.push(<span key={i} className="text-rose-400 drop-shadow-xs">❤️</span>);
      } else if (lives >= i - 0.5) {
        hearts.push(<span key={i} className="text-pink-300 drop-shadow-xs">💖</span>);
      } else {
        hearts.push(<span key={i} className="text-slate-500 opacity-40">🖤</span>);
      }
    }
    return hearts;
  };

  return (
    <header className="relative z-30 w-full bg-emerald-900/95 backdrop-blur-md border-b-2 border-emerald-600/50 px-2 sm:px-3 py-1.5 sm:py-2 flex items-center justify-between text-white select-none shrink-0">
      {/* Brand, Versi 1.0 & Auto-Rotating Earth */}
      <div className="flex items-center gap-1.5 min-w-0">
        {/* Versi 1.0 Badge di ujung kiri atas */}
        <div className="bg-emerald-950/90 text-amber-300 text-[9px] sm:text-[10px] font-black px-1.5 sm:px-2 py-0.5 rounded-lg border border-emerald-500/80 shadow-xs shrink-0 flex items-center gap-1 select-none">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span>Versi 1.0</span>
        </div>

        <button
          onClick={() => {
            sound.playClick();
            onGoHome();
          }}
          className="flex items-center gap-1.5 text-left cursor-pointer hover:opacity-90 transition-opacity"
          title="Kembali ke Menu Utama"
        >
          <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-emerald-500 border border-emerald-300 flex items-center justify-center text-sm sm:text-base shadow-sm shrink-0">
            <span className="anim-spin-earth">🌍</span>
          </div>
          <div className="flex flex-col leading-tight min-w-0">
            <span className="font-black text-[11px] sm:text-xs tracking-wide text-white flex items-center gap-1">
              Clean Planet
            </span>
            <span className="text-[8px] sm:text-[9px] text-amber-300 font-extrabold">
              Eco Adventure 🌿
            </span>
          </div>
        </button>
      </div>

      {/* Action Badges & Lives Bar */}
      <div className="flex items-center gap-1 shrink-0">
        {/* Lives Display: Only shown on larger screens during gameplay since in-game HUD already displays it */}
        {!isHome && (
          <div className="hidden md:flex cartoon-badge bg-emerald-950 text-rose-300 font-black text-xs px-2 py-0.5 rounded-full border border-emerald-500/70 items-center gap-0.5 shadow-inner">
            <div className="flex text-xs">{renderHearts()}</div>
            <span className="ml-1 text-white font-extrabold text-[10px]">{lives.toFixed(1)}</span>
          </div>
        )}

        {/* Back to Home Button (Visible when inside gameplay) */}
        {!isHome && (
          <button
            id="btn-nav-home"
            onClick={() => {
              sound.playClick();
              onGoHome();
            }}
            className="w-6.5 h-6.5 sm:w-7 sm:h-7 rounded-lg sm:rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center border border-emerald-300 shadow-sm transition-transform active:scale-90 cursor-pointer anim-pop"
            title="Kembali ke Menu Utama"
          >
            <Home className="w-3.5 h-3.5" />
          </button>
        )}

        {/* Quiz Mode History Button */}
        {(onOpenQuizHistory || onOpenInfiniteHistory) && (
          <button
            id="btn-nav-quiz-history"
            onClick={() => {
              sound.playClick();
              if (onOpenQuizHistory) onOpenQuizHistory();
              else if (onOpenInfiniteHistory) onOpenInfiniteHistory();
            }}
            className="w-7 h-7 rounded-xl bg-teal-800 hover:bg-teal-700 text-teal-100 flex items-center justify-center border border-teal-500 shadow-xs transition-transform active:scale-90 cursor-pointer"
            title="Histori Skor Kuis & High Score 🧠"
          >
            <span className="text-xs">🧠</span>
          </button>
        )}

        {/* History Petualangan Button */}
        <button
          id="btn-nav-history"
          onClick={() => {
            sound.playClick();
            onOpenHistory();
          }}
          className="w-7 h-7 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-emerald-100 flex items-center justify-center border border-emerald-600 shadow-xs transition-transform active:scale-90 cursor-pointer"
          title="Riwayat Petualangan"
        >
          <History className="w-3.5 h-3.5 text-emerald-200" />
        </button>

        {/* Achievements Button */}
        <button
          id="btn-nav-achievements"
          onClick={() => {
            sound.playClick();
            onOpenAchievements();
          }}
          className="w-7 h-7 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-emerald-100 flex items-center justify-center border border-emerald-600 shadow-xs transition-transform active:scale-90 cursor-pointer"
          title="Daftar Pencapaian & Trofi"
        >
          <span className="text-xs">🏆</span>
        </button>

        {/* Auto-Fix Self-Healing Status Button */}
        <button
          id="btn-nav-self-healing"
          onClick={() => {
            sound.playClick();
            onOpenSelfHealing();
          }}
          className="relative w-7 h-7 rounded-xl bg-emerald-950/90 hover:bg-emerald-800 text-emerald-300 flex items-center justify-center border border-emerald-400/80 shadow-xs transition-transform active:scale-90 cursor-pointer"
          title="Sistem Perbaikan Diri Otomatis (Self-Healing AI Active)"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping" />
          <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-emerald-400 rounded-full border border-emerald-950" />
        </button>

        {/* Tim Pengembang Button */}
        {onOpenDevelopers && (
          <button
            id="btn-nav-developers"
            onClick={() => {
              sound.playClick();
              onOpenDevelopers();
            }}
            className="w-7 h-7 rounded-xl bg-indigo-800 hover:bg-indigo-700 text-indigo-100 flex items-center justify-center border border-indigo-500 shadow-xs transition-transform active:scale-90 cursor-pointer"
            title="Profil Tim Pengembang Game 👥"
          >
            <Users className="w-3.5 h-3.5 text-indigo-200" />
          </button>
        )}

        {/* Audio Mute Button */}
        <button
          id="btn-nav-mute"
          onClick={() => {
            onToggleMute();
          }}
          className="w-7 h-7 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-emerald-100 flex items-center justify-center border border-emerald-600 shadow-xs transition-transform active:scale-90 cursor-pointer"
          title={isMuted ? 'Nyalakan Suara' : 'Matikan Suara'}
        >
          {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-300" />}
        </button>
      </div>
    </header>
  );
}

