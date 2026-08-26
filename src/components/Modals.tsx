import { useState, useEffect } from 'react';
import { Play, RotateCcw, Home, ArrowRight, Award, Lightbulb, Lock, HeartHandshake, Sparkles } from 'lucide-react';
import { sound } from '../utils/audio';

// 1. PAUSE MODAL
interface PauseModalProps {
  onResume: () => void;
  onRetry: () => void;
  onMenu: () => void;
}

export function PauseModal({ onResume, onRetry, onMenu }: PauseModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-emerald-950/75 backdrop-blur-sm anim-pop">
      <div className="cartoon-card p-5 sm:p-6 w-full max-w-xs text-center shadow-2xl">
        <div className="w-14 h-14 bg-amber-300 text-emerald-950 rounded-2xl flex items-center justify-center mx-auto mb-2.5 text-2xl font-black border-3 border-amber-400 shadow-sm anim-float">
          ⏸️
        </div>
        <h2 className="text-xl font-black text-slate-800 mb-1">Permainan Dijeda</h2>
        <p className="text-xs text-slate-600 font-bold mb-4">Tarik napas sejenak, lalu lanjutkan aksimu!</p>

        <div className="flex flex-col gap-2.5">
          <button
            id="btn-pause-resume"
            onClick={() => { sound.playClick(); onResume(); }}
            className="w-full btn-cartoon-green py-2.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-black uppercase cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" /> Lanjutkan Main
          </button>
          <button
            id="btn-pause-retry"
            onClick={() => { sound.playClick(); onRetry(); }}
            className="w-full btn-cartoon-yellow py-2.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-black cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Ulangi Level Ini
          </button>
          <button
            id="btn-pause-menu"
            onClick={() => { sound.playClick(); onMenu(); }}
            className="w-full btn-cartoon-white py-2.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-black cursor-pointer"
          >
            <Home className="w-4 h-4 text-emerald-800" /> Menu Utama
          </button>
        </div>
      </div>
    </div>
  );
}

// 2. GAME OVER MODAL
interface GameOverModalProps {
  title: string;
  message: string;
  onRetry: () => void;
  onMenu: () => void;
}

export function GameOverModal({ title, message, onRetry, onMenu }: GameOverModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm anim-pop">
      <div className="bg-white rounded-3xl p-5 sm:p-6 shadow-2xl w-full max-w-xs border-4 border-rose-300 text-center">
        <div className="text-5xl mb-1 filter drop-shadow-md anim-float">
          😢
        </div>
        <h3 className="text-lg font-black text-rose-600 mb-1">{title}</h3>
        <p className="text-xs text-slate-700 font-bold mb-4 leading-relaxed bg-rose-50 p-2.5 rounded-2xl border border-rose-200">
          {message}
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            id="btn-gameover-retry"
            onClick={() => { sound.playClick(); onRetry(); }}
            className="w-full btn-cartoon-yellow py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-black uppercase cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Coba Lagi!
          </button>
          <button
            id="btn-gameover-menu"
            onClick={() => { sound.playClick(); onMenu(); }}
            className="w-full btn-cartoon-white py-2.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-black cursor-pointer"
          >
            <Home className="w-4 h-4 text-slate-700" /> Pilih Level
          </button>
        </div>
      </div>
    </div>
  );
}

// 3. LEVEL COMPLETE MODAL
interface LevelCompleteModalProps {
  score: number;
  stars: number;
  feedback: string;
  eduFact: string;
  hasNextLevel: boolean;
  onNext: () => void;
  onRetry: () => void;
  onMenu: () => void;
}

export function LevelCompleteModal({
  score,
  stars,
  feedback,
  eduFact,
  hasNextLevel,
  onNext,
  onRetry,
  onMenu
}: LevelCompleteModalProps) {
  const [revealedStars, setRevealedStars] = useState(0);

  useEffect(() => {
    // Sequentially reveal stars with interactive chime sounds
    const timer1 = setTimeout(() => {
      if (stars >= 1) {
        setRevealedStars(1);
        sound.playStarReveal(1);
      }
    }, 250);

    const timer2 = setTimeout(() => {
      if (stars >= 2) {
        setRevealedStars(2);
        sound.playStarReveal(2);
      }
    }, 550);

    const timer3 = setTimeout(() => {
      if (stars >= 3) {
        setRevealedStars(3);
        sound.playStarReveal(3);
      }
    }, 850);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [stars]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-emerald-950/80 backdrop-blur-sm anim-pop">
      <div className="cartoon-card p-5 sm:p-6 w-full max-w-sm text-center shadow-2xl">
        <div className="text-5xl mb-1 filter drop-shadow-md anim-float select-none">
          🎉
        </div>
        <h3 className="text-xl sm:text-2xl font-black text-emerald-900 mb-1">Misi Berhasil!</h3>
        
        {/* Cartoon Star rating with interactive reveals */}
        <div className="flex justify-center gap-2 my-2 text-3xl">
          {[1, 2, 3].map((s) => (
            <span
              key={s}
              className={`transform transition-all duration-300 ${
                s <= revealedStars
                  ? 'scale-115 filter drop-shadow-md anim-pop'
                  : 'opacity-25 grayscale scale-90'
              }`}
            >
              ⭐
            </span>
          ))}
        </div>

        <div className="inline-flex items-center gap-1.5 bg-emerald-300 text-emerald-950 text-xs font-black px-4 py-1 rounded-full mb-2.5 border-2 border-emerald-400 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 fill-emerald-950 text-emerald-950" />
          <span>+0.5 Nyawa Pertahanan Bertambah! 💖</span>
        </div>

        {/* Level feedback */}
        <p className="text-xs text-emerald-900 font-extrabold mb-2.5 px-2 bg-emerald-100/90 p-2.5 rounded-2xl border-2 border-emerald-200">
          {feedback}
        </p>

        {/* Educational fact */}
        <div className="bg-cyan-50 border-2 border-cyan-200 rounded-2xl p-2.5 mb-4 text-left flex items-start gap-2 shadow-xs">
          <Lightbulb className="w-4 h-4 text-cyan-600 shrink-0 mt-0.5" />
          <p className="text-[11px] text-cyan-950 font-bold leading-relaxed">
            {eduFact}
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          {hasNextLevel ? (
            <button
              id="btn-level-next"
              onClick={() => { sound.playClick(); onNext(); }}
              className="w-full btn-cartoon-green py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-base font-black uppercase cursor-pointer"
            >
              <span>Misi Berikutnya</span>
              <ArrowRight className="w-5 h-5" />
            </button>
          ) : (
            <button
              id="btn-level-claim-trophy"
              onClick={() => { sound.playClick(); onNext(); }}
              className="w-full btn-cartoon-yellow py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-base font-black uppercase cursor-pointer anim-pop"
            >
              <Award className="w-5 h-5 text-amber-950" />
              <span>Klaim Gelar Pahlawan!</span>
            </button>
          )}
          
          <div className="grid grid-cols-2 gap-2">
            <button
              id="btn-complete-retry"
              onClick={() => { sound.playClick(); onRetry(); }}
              className="btn-cartoon-white py-2 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-700" /> Ulangi
            </button>
            <button
              id="btn-complete-menu"
              onClick={() => { sound.playClick(); onMenu(); }}
              className="btn-cartoon-white py-2 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Home className="w-3.5 h-3.5 text-emerald-800" /> Menu
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 4. ALL COMPLETE (VICTORY) MODAL
interface AllCompleteModalProps {
  totalScore: number;
  onOpenCertificate: () => void;
  onHome: () => void;
}

export function AllCompleteModal({ totalScore, onOpenCertificate, onHome }: AllCompleteModalProps) {
  useEffect(() => {
    sound.playFanfare();
  }, []);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-emerald-950/85 backdrop-blur-sm anim-pop">
      <div className="cartoon-card p-5 sm:p-6 w-full max-w-sm text-center shadow-2xl">
        <div className="text-6xl mb-1 filter drop-shadow-md anim-float select-none">
          🌍🏆✨
        </div>
        <h3 className="text-xl sm:text-2xl font-black text-emerald-900 mb-1">
          Selamat, Pahlawan Bumi!
        </h3>
        <p className="text-xs text-slate-700 font-bold mb-3">
          Kamu telah menuntaskan seluruh tantangan dan menyelamatkan Bumi kita!
        </p>

        <div className="bg-emerald-100/90 border-2 border-emerald-300 rounded-2xl p-3 mb-3 text-left shadow-xs">
          <div className="flex items-center gap-2 text-emerald-950 font-black text-xs mb-1">
            <HeartHandshake className="w-4 h-4 text-emerald-700" />
            <span>Pesan Duta Lingkungan:</span>
          </div>
          <p className="text-[11px] text-emerald-900 font-semibold leading-relaxed">
            🌱 <strong>Selalu ingat:</strong> Kurangi plastik sekali pakai • Pilah sampah sejak dari rumah • Buang sampah pada tempatnya • Rawat tanaman di sekitarmu!
          </p>
        </div>

        <div className="bg-amber-200 border-2 border-amber-300 rounded-2xl p-2.5 mb-4 text-xs font-black text-amber-950 flex items-center justify-between shadow-xs">
          <span>Total Skor Petualangan:</span>
          <span className="text-base text-amber-900">⭐ {totalScore} Poin</span>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            id="btn-open-certificate"
            onClick={() => { sound.playClick(); onOpenCertificate(); }}
            className="w-full btn-cartoon-yellow py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-black uppercase cursor-pointer"
          >
            <Award className="w-5 h-5 text-amber-950" /> Lihat Sertifikat Pahlawan 📜
          </button>
          <button
            id="btn-allcomplete-home"
            onClick={() => { sound.playClick(); onHome(); }}
            className="w-full btn-cartoon-white py-2.5 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs font-black cursor-pointer"
          >
            <Home className="w-4 h-4 text-emerald-800" /> Kembali ke Menu Utama
          </button>
        </div>
      </div>
    </div>
  );
}

// 5. LOCKED MODAL
interface LockedModalProps {
  message: string;
  onClose: () => void;
}

export function LockedModal({ message, onClose }: LockedModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs anim-pop">
      <div className="cartoon-card p-5 w-full max-w-xs text-center shadow-xl">
        <div className="w-12 h-12 bg-amber-200 text-amber-800 rounded-2xl flex items-center justify-center mx-auto mb-2 text-xl font-bold border-2 border-amber-300">
          <Lock className="w-5 h-5" />
        </div>
        <h4 className="text-base font-black text-slate-800 mb-1">Level Masih Terkunci</h4>
        <p className="text-xs text-slate-600 font-bold mb-4">{message}</p>
        <button
          onClick={() => { sound.playClick(); onClose(); }}
          className="btn-cartoon-green py-2 px-6 rounded-2xl text-xs font-black uppercase cursor-pointer"
        >
          Mengerti
        </button>
      </div>
    </div>
  );
}
