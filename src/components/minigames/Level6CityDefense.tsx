import React, { useState, useEffect, useRef } from 'react';
import { FALLING_TRASH_ITEMS, GOLDEN_TRASH_ITEMS } from '../../data/gameData';
import { sound } from '../../utils/audio';
import { ShieldAlert, Droplets, CheckCircle2, Sparkles, Building2 } from 'lucide-react';
import Trash3D from '../Trash3D';

interface PipeSlot {
  id: number;
  isClogged: boolean;
  itemEmoji: string;
  itemName: string;
  isGolden?: boolean;
  clogTime: number;
}

interface Level6CityDefenseProps {
  onScore: (pts: number) => void;
  onProgress: (current: number) => void;
  onComplete: () => void;
  onLoseLife: () => void;
  onGoldenTrashCatch: () => void;
  isPaused: boolean;
  targetCount: number;
}

export default function Level6CityDefense({
  onScore,
  onProgress,
  onComplete,
  onLoseLife,
  onGoldenTrashCatch,
  isPaused,
  targetCount
}: Level6CityDefenseProps) {
  const [pipes, setPipes] = useState<PipeSlot[]>([
    { id: 1, isClogged: false, itemEmoji: '', itemName: '', clogTime: 0 },
    { id: 2, isClogged: false, itemEmoji: '', itemName: '', clogTime: 0 },
    { id: 3, isClogged: false, itemEmoji: '', itemName: '', clogTime: 0 },
    { id: 4, isClogged: false, itemEmoji: '', itemName: '', clogTime: 0 },
    { id: 5, isClogged: false, itemEmoji: '', itemName: '', clogTime: 0 },
    { id: 6, isClogged: false, itemEmoji: '', itemName: '', clogTime: 0 },
    { id: 7, isClogged: false, itemEmoji: '', itemName: '', clogTime: 0 },
    { id: 8, isClogged: false, itemEmoji: '', itemName: '', clogTime: 0 }
  ]);

  const [floodLevel, setFloodLevel] = useState(10); // percentage 0-100%
  const [clearedClogs, setClearedClogs] = useState(0);

  const clearedRef = useRef(0);
  clearedRef.current = clearedClogs;

  // Clogging interval
  useEffect(() => {
    if (isPaused) return;

    const clogInterval = setInterval(() => {
      if (clearedRef.current >= targetCount) return;

      setPipes(prev => {
        const unclogged = prev.filter(p => !p.isClogged);
        if (unclogged.length === 0) return prev;

        const target = unclogged[Math.floor(Math.random() * unclogged.length)];
        const isGolden = Math.random() < 0.005; // ultra-rare 0.5% spawn

        let emoji = '🛍️';
        let name = 'Kresek Sumbat';

        if (isGolden) {
          const g = GOLDEN_TRASH_ITEMS[Math.floor(Math.random() * GOLDEN_TRASH_ITEMS.length)];
          emoji = g.emoji;
          name = g.name;
        } else {
          const t = FALLING_TRASH_ITEMS[Math.floor(Math.random() * FALLING_TRASH_ITEMS.length)];
          emoji = t.emoji;
          name = t.name;
        }

        return prev.map(p =>
          p.id === target.id
            ? { ...p, isClogged: true, itemEmoji: emoji, itemName: name, isGolden, clogTime: Date.now() }
            : p
        );
      });
    }, 900);

    return () => clearInterval(clogInterval);
  }, [isPaused, targetCount]);

  // Flood rising mechanic
  useEffect(() => {
    if (isPaused) return;

    const floodInterval = setInterval(() => {
      const cloggedCount = pipes.filter(p => p.isClogged).length;
      if (cloggedCount >= 3) {
        setFloodLevel(prev => {
          const next = prev + 5;
          if (next >= 100) {
            // Flood penalty!
            setTimeout(() => {
              sound.playWrong();
              onLoseLife();
            }, 0);
            return 30; // reset flood meter after penalty
          }
          return next;
        });
      } else {
        setFloodLevel(prev => Math.max(5, prev - 2));
      }
    }, 700);

    return () => clearInterval(floodInterval);
  }, [pipes, isPaused, onLoseLife]);

  const handleClearPipe = (pipe: PipeSlot) => {
    if (isPaused || !pipe.isClogged || clearedClogs >= targetCount) return;

    if (pipe.isGolden) {
      sound.playGoldenSparkle();
      onGoldenTrashCatch();
      onScore(50);
      setPipes(prev => prev.map(p => (p.id === pipe.id ? { ...p, isClogged: false, isGolden: false } : p)));
      return;
    }

    sound.playSuctionUnclog(clearedClogs);
    const newCleared = clearedClogs + 1;
    setClearedClogs(newCleared);
    onProgress(newCleared);
    onScore(15);
    setFloodLevel(prev => Math.max(0, prev - 10));

    setPipes(prev =>
      prev.map(p => (p.id === pipe.id ? { ...p, isClogged: false, isGolden: false } : p))
    );

    if (newCleared >= targetCount) {
      setTimeout(() => {
        onComplete();
      }, 400);
    }
  };

  return (
    <div id="level6-city-container" className="relative w-full h-full flex flex-col justify-between select-none max-w-4xl mx-auto min-h-0">
      {/* Top Banner & Flood Meter */}
      <div className="cartoon-hud rounded-xl sm:rounded-2xl p-1.5 sm:p-2 text-center text-slate-800 shadow-xs mb-1 sm:mb-2 shrink-0">
        <div className="flex items-center justify-between text-[10px] sm:text-xs px-1 font-black mb-1">
          <span className="flex items-center gap-1 text-purple-900 truncate">
            <Building2 className="w-3.5 h-3.5 text-purple-700 shrink-0" />
            <span className="truncate">Kuras Sumbatan Saluran Air!</span>
          </span>
          <span className="text-emerald-800 bg-emerald-100 font-extrabold px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] border border-emerald-200 shrink-0 ml-1">
            Bersih: {clearedClogs} / {targetCount}
          </span>
        </div>

        {/* Flood Risk Bar */}
        <div className="w-full bg-slate-200 rounded-full h-2 sm:h-3 border border-slate-400 overflow-hidden relative">
          <div
            style={{ width: `${floodLevel}%` }}
            className={`h-full transition-all duration-300 rounded-full ${
              floodLevel > 70 ? 'bg-rose-500 anim-glow' : floodLevel > 40 ? 'bg-amber-400' : 'bg-cyan-500'
            }`}
          />
        </div>
        <div className="flex justify-between text-[8px] sm:text-[9px] font-bold text-slate-600 px-1 mt-0.5">
          <span>💧 Debit Normal</span>
          <span className={floodLevel > 70 ? 'text-rose-600 font-black anim-float' : ''}>
            ⚠️ Bahaya Banjir: {floodLevel}%
          </span>
        </div>
      </div>

      {/* City Pipes Drainage Grid Arena */}
      <div className="relative flex-1 w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-950 border-3 sm:border-4 border-purple-500/80 shadow-2xl p-2 sm:p-4 grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-3.5 items-center justify-center min-h-0">
        {/* City Skyline Silhouette Backdrop */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#8b5cf6_1px,transparent_1px)] [background-size:18px_18px] pointer-events-none" />

        {/* Pipe Drainage Grates */}
        {pipes.map((pipe) => (
          <button
            key={pipe.id}
            id={`pipe-drain-${pipe.id}`}
            onClick={() => handleClearPipe(pipe)}
            className={`relative h-20 sm:h-24 rounded-2xl border-3 flex flex-col items-center justify-center p-1.5 transition-all cursor-pointer select-none active:scale-90 ${
              pipe.isGolden
                ? 'bg-amber-300 border-amber-100 shadow-[0_0_20px_rgba(251,191,36,0.9)] ring-4 ring-yellow-400'
                : pipe.isClogged
                ? 'bg-rose-950/80 border-rose-500 shadow-lg anim-float-fast'
                : 'bg-slate-900/90 border-slate-700 hover:border-emerald-500/50'
            }`}
          >
            {/* Grate Bars overlay */}
            <div className="absolute inset-0 opacity-15 bg-[repeating-linear-gradient(90deg,transparent,transparent_8px,#fff_8px,#fff_10px)] pointer-events-none rounded-2xl" />

            {pipe.isClogged ? (
              <div className="flex flex-col items-center justify-center z-10 p-1">
                {/* White Card Box with 360 Continuous Rotation */}
                <div className="relative bg-white/95 backdrop-blur-xs rounded-xl p-1.5 border-2 border-slate-200 shadow-md flex flex-col items-center justify-center anim-spin-360">
                  <div className="relative flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]">
                    <Trash3D
                      emoji={pipe.itemEmoji}
                      name={pipe.itemName}
                      size="sm"
                      isGolden={pipe.isGolden}
                      className="select-none"
                      showShadow={false}
                      animate={pipe.isGolden ? 'spin' : 'none'}
                    />
                  </div>
                </div>

                {pipe.isGolden ? (
                  <span className="text-[8px] font-black px-1.5 py-0.2 rounded-full mt-1 whitespace-nowrap bg-amber-500 text-white border border-white shadow-xs anim-twinkle">
                    ✨ EMAS 1%
                  </span>
                ) : (
                  <span className="text-[8px] font-black px-2 py-0.5 rounded-full mt-1 whitespace-nowrap bg-rose-600 text-white shadow-md border border-rose-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                    {pipe.itemName}
                  </span>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center text-slate-500 opacity-70">
                <Droplets className="w-6 h-6 text-cyan-400 animate-pulse drop-shadow-sm" />
                <span className="text-[9px] font-black mt-1 text-cyan-300">Lancar 💧</span>
              </div>
            )}
          </button>
        ))}

        {/* City Sewer & Skyline Atmosphere */}
        <div className="absolute top-2 left-3 text-xs opacity-35 pointer-events-none anim-float flex items-center gap-1 text-purple-300">
          <span>🏙️</span>
          <span>🌧️</span>
        </div>
        <div className="absolute bottom-2 right-3 text-xs opacity-35 pointer-events-none anim-float flex items-center gap-1 text-cyan-300">
          <span>🚰</span>
          <span>🌊</span>
        </div>
      </div>
    </div>
  );
}
