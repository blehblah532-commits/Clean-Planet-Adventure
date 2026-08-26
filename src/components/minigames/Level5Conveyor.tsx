import { useState, useEffect, useRef } from 'react';
import { SORTING_ITEMS, GOLDEN_TRASH_ITEMS } from '../../data/gameData';
import { WasteItem } from '../../types';
import { sound } from '../../utils/audio';
import { Factory, Sparkles, AlertTriangle, ArrowDown } from 'lucide-react';
import Trash3D from '../Trash3D';

interface Level5ConveyorProps {
  onScore: (pts: number) => void;
  onProgress: (current: number) => void;
  onComplete: () => void;
  onLoseLife: () => void;
  onGoldenTrashCatch: () => void;
  isPaused: boolean;
  targetCount: number;
}

export default function Level5Conveyor({
  onScore,
  onProgress,
  onComplete,
  onLoseLife,
  onGoldenTrashCatch,
  isPaused,
  targetCount
}: Level5ConveyorProps) {
  const [conveyorQueue, setConveyorQueue] = useState<(WasteItem & { queueId: number; pos: number })[]>([]);
  const [processedCount, setProcessedCount] = useState(0);
  const [feedbackEffect, setFeedbackEffect] = useState<{ text: string; isCorrect: boolean } | null>(null);

  const queueIdCounter = useRef(1);
  const processedRef = useRef(0);
  processedRef.current = processedCount;

  // Spawn items onto conveyor
  useEffect(() => {
    if (isPaused) return;

    const spawnInterval = setInterval(() => {
      if (processedRef.current >= targetCount) return;

      const isGolden = Math.random() < 0.005; // Ultra-rare 0.5% golden spawn
      let itemToSpawn: WasteItem;

      if (isGolden) {
        const g = GOLDEN_TRASH_ITEMS[Math.floor(Math.random() * GOLDEN_TRASH_ITEMS.length)];
        itemToSpawn = {
          id: `gold_${Date.now()}`,
          emoji: g.emoji,
          name: g.name,
          category: 'anorganik',
          isGolden: true
        };
      } else {
        const base = SORTING_ITEMS[Math.floor(Math.random() * SORTING_ITEMS.length)];
        itemToSpawn = { ...base };
      }

      setConveyorQueue(prev => {
        if (prev.length >= 4) return prev; // max 4 on conveyor
        return [...prev, { ...itemToSpawn, queueId: queueIdCounter.current++, pos: 0 }];
      });
    }, 1800);

    return () => clearInterval(spawnInterval);
  }, [isPaused, targetCount]);

  // Conveyor belt movement tick
  useEffect(() => {
    if (isPaused) return;

    const moveInterval = setInterval(() => {
      setConveyorQueue(prev => {
        const updated: (WasteItem & { queueId: number; pos: number })[] = [];
        const dropped: WasteItem[] = [];

        for (const item of prev) {
          const newPos = item.pos + 3; // speed
          if (newPos >= 100) {
            dropped.push(item);
          } else {
            updated.push({ ...item, pos: newPos });
          }
        }

        if (dropped.length > 0) {
          setTimeout(() => {
            sound.playWrong();
            onLoseLife();
            setFeedbackEffect({ text: `⚠️ ${dropped[0].name} terbuang ke TPA!`, isCorrect: false });
            setTimeout(() => setFeedbackEffect(null), 1200);
          }, 0);
        }

        return updated;
      });
    }, 100);

    return () => clearInterval(moveInterval);
  }, [isPaused, onLoseLife]);

  const activeItem = conveyorQueue[0]; // the front-most item on the belt

  const handleRoute = (selectedCat: string) => {
    if (isPaused || !activeItem || processedCount >= targetCount) return;

    if (activeItem.isGolden) {
      sound.playGoldenSparkle();
      onGoldenTrashCatch();
      onScore(50);
      setFeedbackEffect({ text: `✨ 1% SAMPAH EMAS DIDAPATKAN! ✨`, isCorrect: true });
      setTimeout(() => setFeedbackEffect(null), 1500);
      setConveyorQueue(prev => prev.slice(1));
      return;
    }

    let isMatch = false;
    if (selectedCat === 'organik' && activeItem.category === 'organik') isMatch = true;
    if (selectedCat === 'plastik' && activeItem.category === 'anorganik' && ['w5', 'w7', 'w8'].includes(activeItem.id)) isMatch = true;
    if (selectedCat === 'logam_kertas' && activeItem.category === 'anorganik' && ['w6', 'w9'].includes(activeItem.id)) isMatch = true;
    if (selectedCat === 'b3' && activeItem.category === 'b3') isMatch = true;
    // fallback for any general anorganik
    if (selectedCat === 'plastik' && activeItem.category === 'anorganik' && !['w6', 'w9'].includes(activeItem.id)) isMatch = true;

    if (isMatch) {
      sound.playPickupTrash({ category: activeItem.category, combo: processedCount });
      sound.playSortSuccess();
      const newCount = processedCount + 1;
      setProcessedCount(newCount);
      onProgress(newCount);
      onScore(15);
      setFeedbackEffect({ text: `✅ Tepat! ${activeItem.name} Didaur Ulang!`, isCorrect: true });
      setTimeout(() => setFeedbackEffect(null), 1000);
      setConveyorQueue(prev => prev.slice(1));

      if (newCount >= targetCount) {
        setTimeout(() => {
          onComplete();
        }, 400);
      }
    } else {
      sound.playWrong();
      onLoseLife();
      setFeedbackEffect({ text: `❌ Salah Mesin! ${activeItem.name} Bukan di sini!`, isCorrect: false });
      setTimeout(() => setFeedbackEffect(null), 1200);
      setConveyorQueue(prev => prev.slice(1));
    }
  };

  return (
    <div id="level5-conveyor-container" className="relative w-full h-full flex flex-col justify-between select-none max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="cartoon-hud rounded-2xl p-2 sm:p-2.5 text-center text-slate-800 shadow-md mb-2 shrink-0">
        <div className="flex items-center justify-between text-xs px-2 font-black">
          <span className="flex items-center gap-1.5 text-amber-900">
            <Factory className="w-4 h-4 text-amber-700" />
            Arahkan Sampah Ban Berjalan ke Mesin Daur Ulang yang Cocok!
          </span>
          <span className="text-emerald-800 bg-emerald-100 font-extrabold px-2.5 py-0.5 rounded-full text-[10px] border border-emerald-200">
            Daur Ulang: {processedCount} / {targetCount}
          </span>
        </div>
      </div>

      {/* Main Factory Conveyor Belt Arena */}
      <div className="relative flex-1 w-full overflow-hidden rounded-3xl bg-slate-900 border-4 border-amber-500/80 shadow-2xl flex flex-col items-center justify-between p-3 sm:p-4 min-h-0">
        {/* Conveyor Background Grid */}
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#f59e0b_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />

        {/* Feedback Alert */}
        {feedbackEffect && (
          <div className={`absolute top-2 left-4 right-4 z-40 text-white font-black text-xs sm:text-sm py-2 px-4 rounded-2xl shadow-xl text-center border-2 border-white anim-pop ${
            feedbackEffect.isCorrect ? 'bg-emerald-500' : 'bg-rose-500'
          }`}>
            {feedbackEffect.text}
          </div>
        )}

        {/* Conveyor Belt Track */}
        <div className="w-full flex-1 flex flex-col items-center justify-center relative my-0.5 sm:my-1 min-h-0">
          {/* Belt Graphical Housing */}
          <div className="w-full max-w-lg h-20 sm:h-28 bg-slate-800 rounded-2xl sm:rounded-3xl border-3 sm:border-4 border-slate-700 flex items-center relative overflow-hidden shadow-inner px-2 sm:px-4">
            {/* Belt Roller Stripes */}
            <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(45deg,#000,#000_15px,#fbbf24_15px,#fbbf24_30px)] pointer-events-none" />

            {/* Moving 3D Items on Conveyor (Inside Glossy White Card with 360 Continuous Rotation) */}
            {conveyorQueue.map((item) => (
              <div
                key={item.queueId}
                style={{ left: `${item.pos}%` }}
                className={`absolute top-1/2 -translate-y-1/2 -translate-x-1/2 flex flex-col items-center justify-center transition-all duration-100 ${
                  item.isGolden ? 'scale-110 sm:scale-125 anim-glow z-20' : 'z-10'
                }`}
              >
                {/* White Card Box with 360 Continuous Rotation */}
                <div className="relative bg-white/95 backdrop-blur-xs rounded-xl sm:rounded-2xl p-1.5 sm:p-2.5 border-2 border-slate-200 shadow-md flex flex-col items-center justify-center anim-spin-360">
                  <div className="relative flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]">
                    <Trash3D
                      emoji={item.emoji}
                      name={item.name}
                      size="sm"
                      isGolden={item.isGolden}
                      className="select-none"
                      showShadow={false}
                      animate={item.isGolden ? 'spin' : 'none'}
                    />
                  </div>

                  {item.isGolden && (
                    <span className="absolute -top-2 -right-2 text-[8px] sm:text-[9px] bg-amber-500 text-white font-black px-1.5 py-0.2 rounded-full border border-white shadow-xs anim-twinkle">
                      ✨ EMAS
                    </span>
                  )}
                </div>

                {/* Red Label for Sampah */}
                <span className="text-[8px] sm:text-[9px] font-black text-rose-300 bg-rose-950/90 px-1.5 sm:px-2 py-0.2 rounded-full border border-rose-500/60 shadow-md mt-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-nowrap">
                  {item.name}
                </span>
              </div>
            ))}

            {/* Empty state prompt */}
            {conveyorQueue.length === 0 && (
              <div className="w-full text-center text-slate-400 font-bold text-[10px] sm:text-xs">
                Sampah berikutnya segera meluncur...
              </div>
            )}
          </div>

          {/* Active indicator arrow */}
          {activeItem && (
            <div className="flex items-center gap-1 text-amber-300 font-black text-[10px] sm:text-xs mt-1 anim-float bg-slate-900/80 px-2.5 sm:px-3.5 py-0.5 sm:py-1 rounded-full border border-amber-400/50 shadow-xs">
              <ArrowDown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">Arahkan sampah ke mesin daur ulang yang tepat!</span>
            </div>
          )}
        </div>

        {/* 4 Recycling Machine Chute Buttons */}
        <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 shrink-0 z-30 pt-1">
          <button
            id="btn-conveyor-organic"
            onClick={() => handleRoute('organik')}
            className="btn-cartoon-green py-1.5 sm:py-2.5 px-1.5 rounded-xl sm:rounded-2xl flex flex-col items-center justify-center gap-0.5 text-center active:scale-95 transition-transform cursor-pointer"
          >
            <span className="text-lg sm:text-2xl">🍃</span>
            <span className="font-black text-[11px] sm:text-xs leading-tight">Organik</span>
            <span className="text-[8px] sm:text-[9px] opacity-80 hidden xs:inline">Sisa Makanan & Daun</span>
          </button>

          <button
            id="btn-conveyor-plastic"
            onClick={() => handleRoute('plastik')}
            className="btn-cartoon-yellow py-1.5 sm:py-2.5 px-1.5 rounded-xl sm:rounded-2xl flex flex-col items-center justify-center gap-0.5 text-center active:scale-95 transition-transform cursor-pointer"
          >
            <span className="text-lg sm:text-2xl">🧴</span>
            <span className="font-black text-[11px] sm:text-xs leading-tight">Plastik</span>
            <span className="text-[8px] sm:text-[9px] opacity-80 hidden xs:inline">Botol & Kresek</span>
          </button>

          <button
            id="btn-conveyor-metal"
            onClick={() => handleRoute('logam_kertas')}
            className="btn-cartoon-white py-1.5 sm:py-2.5 px-1.5 rounded-xl sm:rounded-2xl flex flex-col items-center justify-center gap-0.5 text-center active:scale-95 transition-transform cursor-pointer"
          >
            <span className="text-lg sm:text-2xl">🥫</span>
            <span className="font-black text-[11px] sm:text-xs leading-tight">Logam & Kertas</span>
            <span className="text-[8px] sm:text-[9px] text-slate-600 hidden xs:inline">Kaleng, Koran, Dus</span>
          </button>

          <button
            id="btn-conveyor-b3"
            onClick={() => handleRoute('b3')}
            className="bg-rose-500 hover:bg-rose-600 text-white border-2 border-rose-300 py-1.5 sm:py-2.5 px-1.5 rounded-xl sm:rounded-2xl flex flex-col items-center justify-center gap-0.5 text-center active:scale-95 transition-transform cursor-pointer shadow-md"
          >
            <span className="text-lg sm:text-2xl">☠️</span>
            <span className="font-black text-[11px] sm:text-xs leading-tight">Limbah B3</span>
            <span className="text-[8px] sm:text-[9px] opacity-80 hidden xs:inline">Baterai & Kimia</span>
          </button>
        </div>
      </div>
    </div>
  );
}
