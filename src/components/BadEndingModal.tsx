import { useState, useEffect } from 'react';
import { sound } from '../utils/audio';
import { RotateCcw, History, Home, Skull, AlertOctagon } from 'lucide-react';

interface BadEndingModalProps {
  reachedLevel: number;
  totalTrashCleaned: number;
  onRestartAdventure: () => void;
  onOpenHistory: () => void;
  onGoHome: () => void;
}

export default function BadEndingModal({
  reachedLevel,
  totalTrashCleaned,
  onRestartAdventure,
  onOpenHistory,
  onGoHome
}: BadEndingModalProps) {
  const [trashCoverPercent, setTrashCoverPercent] = useState(0); // 0 to 100% full screen coverage
  const [showContent, setShowContent] = useState(false);

  // Generate 85 dense falling trash items across full width for screen takeover
  const [fallingTrash] = useState(() => {
    const emojis = [
      '🥤', '📦', '🧴', '🛍️', '🥫', '🍌', '🔋', '🗑️', '🛢️', '🧪', '🚬', '💊', '🍟', '📰', '🐟💀', '🥡', '🍕', '🍾', '🍂', '🧃'
    ];
    return Array.from({ length: 80 }).map((_, i) => ({
      id: i,
      emoji: emojis[Math.floor(Math.random() * emojis.length)],
      x: Math.floor(Math.random() * 96),
      delay: Math.random() * 0.8,
      duration: Math.random() * 0.5 + 0.5,
      size: Math.floor(Math.random() * 32) + 24 // 24px - 56px
    }));
  });

  useEffect(() => {
    sound.playSiren();
    sound.playTrashRainingClatter();

    // Secondary clatter wave as items stream down
    const clatterTimer = setTimeout(() => {
      sound.playTrashRainingClatter();
    }, 280);

    // Pile rising animation step 1: 40%
    const pileTimer1 = setTimeout(() => {
      sound.playTrashImpact();
      setTrashCoverPercent(40);
    }, 400);

    // Pile rising animation step 2: 100% full screen landfill impact!
    const pileTimer2 = setTimeout(() => {
      sound.playDumpsterCrash();
      setTrashCoverPercent(100); // 100% screen buried in garbage!
    }, 850);

    const contentTimer = setTimeout(() => {
      sound.playGameOver();
      setShowContent(true);
    }, 1500);

    return () => {
      clearTimeout(clatterTimer);
      clearTimeout(pileTimer1);
      clearTimeout(pileTimer2);
      clearTimeout(contentTimer);
    };
  }, []);

  return (
    <div id="bad-ending-modal" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/95 overflow-hidden select-none">
      {/* Falling Avalanche of Trash from Sky Across Full Viewport */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
        {fallingTrash.map((trash) => (
          <div
            key={trash.id}
            style={{
              left: `${trash.x}%`,
              top: '-10%',
              fontSize: `${trash.size}px`,
              animation: `trashDropFull ${trash.duration}s cubic-bezier(0.25, 0.46, 0.45, 0.94) ${trash.delay}s forwards`
            }}
            className="absolute filter drop-shadow-xl select-none"
          >
            {trash.emoji}
          </div>
        ))}
      </div>

      {/* Massive Rising Pile of Garbage Covering Screen */}
      <div
        style={{ height: `${trashCoverPercent}%` }}
        className="absolute inset-x-0 bottom-0 bg-stone-950 transition-all duration-700 ease-out flex flex-col justify-start items-center overflow-hidden z-20 pointer-events-none border-t-8 border-stone-800 shadow-[0_-20px_60px_rgba(0,0,0,1)]"
      >
        {/* Smog Pollution Mist */}
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/90 to-stone-950/80" />

        {/* Dense visual garbage layers */}
        <div className="w-full flex flex-wrap items-center justify-center gap-2 p-3 opacity-80 text-3xl sm:text-5xl leading-none">
          <span>🗑️</span><span>🛢️</span><span>📦</span><span>🧴</span><span>🥤</span><span>🛍️</span><span>🥫</span><span>🍌</span><span>🔋</span><span>🧪</span>
          <span>📦</span><span>🧴</span><span>🥤</span><span>🛍️</span><span>🥫</span><span>🚬</span><span>🍟</span><span>📰</span><span>🐟💀</span><span>🥡</span>
          <span>🛢️</span><span>🥤</span><span>🛍️</span><span>🥫</span><span>🍌</span><span>📦</span><span>🧴</span><span>🗑️</span><span>🧪</span><span>🔋</span>
          <span>🍕</span><span>🍾</span><span>🍂</span><span>🧃</span><span>🗑️</span><span>🛢️</span><span>📦</span><span>🧴</span><span>🥤</span><span>🛍️</span>
          <span>🥫</span><span>🍌</span><span>🔋</span><span>🧪</span><span>📦</span><span>🧴</span><span>🥤</span><span>🛍️</span><span>🥫</span><span>🚬</span>
        </div>

        {trashCoverPercent === 100 && (
          <div className="w-full text-center text-rose-500 font-black text-xs uppercase tracking-widest bg-rose-950/80 py-1 border-y border-rose-800 animate-pulse">
            ⚠️ 100% DARURAT SAMPAH GLOBAL ⚠️
          </div>
        )}
      </div>

      {/* Dark Pollution Vignette */}
      <div className="absolute inset-0 bg-stone-950/70 backdrop-blur-xs z-25 pointer-events-none" />

      {/* Main Bad Ending Modal Card (Pops in on Top of Trash) */}
      {showContent && (
        <div className="relative z-30 bg-slate-900/95 backdrop-blur-md rounded-3xl p-5 sm:p-7 shadow-[0_0_80px_rgba(225,29,72,0.8)] w-full max-w-sm sm:max-w-md border-4 border-rose-600 text-center anim-pop">
          {/* Danger Warning Header */}
          <div className="w-14 h-14 sm:w-16 sm:h-16 bg-rose-600/30 text-rose-500 rounded-3xl flex items-center justify-center mx-auto mb-2 border-3 border-rose-500 shadow-lg anim-float-fast">
            <Skull className="w-7 h-7 sm:w-8 sm:h-8 text-rose-400" />
          </div>

          <div className="inline-block bg-rose-600 text-white text-[10px] sm:text-xs font-black tracking-widest uppercase px-3 py-1 rounded-full mb-1 border border-rose-400">
            ⚠️ GAME OVER - BAD ENDING ⚠️
          </div>

          <h2 className="text-xl sm:text-2xl font-black text-white tracking-wide mb-1">
            Bumi Tertimbun Sampah!
          </h2>

          <p className="text-xs text-rose-200 font-bold mb-3.5 leading-relaxed bg-rose-950/80 p-2.5 sm:p-3 rounded-2xl border border-rose-800/80 text-left">
            Nyawa pertahananmu telah habis (0 ❤️). Tanpa aksi pemilahan yang konsisten, sampah menumpuk dan menenggelamkan seluruh bumi...
          </p>

          {/* Survival Run Statistics */}
          <div className="bg-slate-800/90 rounded-2xl p-3 mb-3.5 border border-slate-700 text-xs font-bold text-left space-y-1.5 shadow-inner">
            <div className="flex justify-between items-center text-slate-300">
              <span>🏁 Bertahan Sampai:</span>
              <span className="font-black text-amber-400 text-sm">Level {reachedLevel}</span>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span>🧹 Sampah Dibersihkan:</span>
              <span className="font-black text-emerald-400 text-sm">{totalTrashCleaned} Sampah</span>
            </div>
            <div className="flex justify-between items-center text-slate-300">
              <span>💔 Status Pertahanan:</span>
              <span className="font-black text-rose-400">0 / 5.0 (Kritis)</span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col gap-2">
            <button
              id="btn-restart-adventure"
              onClick={() => {
                sound.playClick();
                onRestartAdventure();
              }}
              className="w-full btn-cartoon-yellow py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-black uppercase cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 text-amber-950" />
              <span>Mulai Petualangan Baru (5 Nyawa)</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                id="btn-open-history-from-loss"
                onClick={() => {
                  sound.playClick();
                  onOpenHistory();
                }}
                className="btn-cartoon-white py-2 px-3 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer"
              >
                <History className="w-3.5 h-3.5 text-slate-700" />
                <span>Riwayat</span>
              </button>

              <button
                id="btn-home-from-loss"
                onClick={() => {
                  sound.playClick();
                  onGoHome();
                }}
                className="btn-cartoon-white py-2 px-3 rounded-2xl flex items-center justify-center gap-1.5 text-xs font-black cursor-pointer"
              >
                <Home className="w-3.5 h-3.5 text-emerald-800" />
                <span>Menu</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Styles for dropping trash animation */}
      <style>{`
        @keyframes trashDropFull {
          0% { transform: translateY(-120px) rotate(0deg); opacity: 0; }
          15% { opacity: 1; }
          80% { transform: translateY(75vh) rotate(360deg); }
          100% { transform: translateY(92vh) rotate(390deg); opacity: 0.95; }
        }
      `}</style>
    </div>
  );
}

