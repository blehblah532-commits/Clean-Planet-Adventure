import { useState } from 'react';
import { SORTING_ITEMS, GOLDEN_TRASH_ITEMS } from '../../data/gameData';
import { WasteCategory, WasteItem } from '../../types';
import { sound } from '../../utils/audio';
import { Trash3D } from '../Trash3D';
import { Leaf, RefreshCw, Skull, HelpCircle, CheckCircle, XCircle } from 'lucide-react';

interface Level2SortProps {
  onScore: (pts: number) => void;
  onProgress: (current: number) => void;
  onComplete: () => void;
  onLoseLife: () => void;
  onGoldenTrashCatch: () => void;
  isPaused: boolean;
  targetCount: number;
}

export default function Level2Sort({
  onScore,
  onProgress,
  onComplete,
  onLoseLife,
  onGoldenTrashCatch,
  isPaused,
  targetCount
}: Level2SortProps) {
  // Shuffle items initially with 1% chance to insert golden item
  const [items] = useState<WasteItem[]>(() => {
    const list = [...SORTING_ITEMS];
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    const sliced = list.slice(0, targetCount);
    // Super rare golden item insertion (0.6% chance)
    if (Math.random() < 0.006) {
      const g = GOLDEN_TRASH_ITEMS[Math.floor(Math.random() * GOLDEN_TRASH_ITEMS.length)];
      sliced[Math.floor(Math.random() * sliced.length)] = {
        id: 'gold_sort',
        emoji: g.emoji,
        name: g.name,
        category: 'anorganik',
        isGolden: true,
        decomposeTime: 'Abadi (Emas)',
        tips: 'Sampah Emas Super Langka! Klik tong mana saja untuk mendaur ulang emas!'
      };
    }
    return sliced;
  });

  const [currentIndex, setCurrentIndex] = useState(0);
  const [shakingBin, setShakingBin] = useState<WasteCategory | null>(null);
  const [feedback, setFeedback] = useState<{ isCorrect: boolean; text: string } | null>(null);

  const currentItem = items[currentIndex];

  const handleSort = (chosenCategory: WasteCategory) => {
    if (isPaused || currentIndex >= targetCount || !currentItem) return;

    if (currentItem.isGolden) {
      sound.playGoldenSparkle();
      onGoldenTrashCatch();
      onScore(50);
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      onProgress(nextIdx);
      setFeedback({
        isCorrect: true,
        text: `✨ SAMPAH EMAS DIDAPATKAN! ✨`
      });
      setTimeout(() => setFeedback(null), 1200);

      if (nextIdx >= targetCount) {
        setTimeout(() => {
          onComplete();
        }, 400);
      }
      return;
    }

    if (currentItem.category === chosenCategory) {
      // Correct!
      sound.playPickupTrash({ category: chosenCategory, combo: currentIndex });
      sound.playSortSuccess();
      const nextIdx = currentIndex + 1;
      setCurrentIndex(nextIdx);
      onProgress(nextIdx);
      onScore(15);

      setFeedback({
        isCorrect: true,
        text: `Benar! ${currentItem.name} tergolong ${chosenCategory.toUpperCase()} 🎉`
      });

      setTimeout(() => setFeedback(null), 1200);

      if (nextIdx >= targetCount) {
        setTimeout(() => {
          onComplete();
        }, 400);
      }
    } else {
      // Wrong!
      sound.playWrong();
      setShakingBin(chosenCategory);
      onLoseLife();

      setFeedback({
        isCorrect: false,
        text: `Ups! ${currentItem.name} tergolong ${currentItem.category.toUpperCase()}!`
      });

      setTimeout(() => {
        setShakingBin(null);
      }, 450);
      setTimeout(() => setFeedback(null), 1500);
    }
  };

  const bins: {
    id: WasteCategory;
    label: string;
    icon: typeof Leaf;
    themeClass: string;
    desc: string;
    emoji: string;
  }[] = [
    {
      id: 'organik',
      label: 'Organik',
      icon: Leaf,
      themeClass: 'bg-emerald-500 hover:bg-emerald-400 border-b-3 sm:border-b-4 border-emerald-700 text-white shadow-emerald-700/30',
      desc: 'Sisa makanan & daun',
      emoji: '🍃'
    },
    {
      id: 'anorganik',
      label: 'Anorganik',
      icon: RefreshCw,
      themeClass: 'bg-blue-500 hover:bg-blue-400 border-b-3 sm:border-b-4 border-blue-700 text-white shadow-blue-700/30',
      desc: 'Plastik, kertas, kaleng',
      emoji: '♻️'
    },
    {
      id: 'b3',
      label: 'B3 Beracun',
      icon: Skull,
      themeClass: 'bg-rose-500 hover:bg-rose-400 border-b-3 sm:border-b-4 border-rose-700 text-white shadow-rose-700/30',
      desc: 'Baterai & zat kimia',
      emoji: '☠️'
    }
  ];

  return (
    <div id="level2-sort-container" className="relative w-full h-full flex flex-col justify-between select-none max-w-2xl mx-auto overflow-hidden">
      {/* Cartoon Tip Header */}
      <div className="cartoon-hud rounded-2xl py-1 px-2.5 text-center text-slate-800 shadow-xs shrink-0 mb-1">
        <p className="text-[11px] sm:text-xs font-black text-emerald-900 flex items-center justify-center gap-1.5">
          <HelpCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          Pilah sampah ke tombol kategori yang tepat!
        </p>
      </div>

      {/* Center 3D Trash Item to Sort (Inside Stable Glossy White Card) */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center my-auto py-0.5">
        {currentItem ? (
          <div className="relative w-full max-w-sm flex flex-col items-center justify-center">
            {/* White Card Box (Stationary for clear sorting) */}
            <div className="relative my-1 sm:my-2 bg-white/95 backdrop-blur-xs rounded-2xl sm:rounded-3xl p-2 sm:p-4 border-2 sm:border-3 border-slate-200 shadow-[0_6px_16px_rgba(0,0,0,0.2),0_2px_0_#cbd5e1] flex flex-col items-center justify-center anim-float group">
              <div className="relative flex items-center justify-center filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.15)]">
                <Trash3D
                  type={currentItem.id}
                  emoji={currentItem.emoji}
                  name={currentItem.name}
                  category={currentItem.category}
                  isGolden={currentItem.isGolden}
                  size="md"
                  animate={currentItem.isGolden ? 'spin' : 'none'}
                  showShadow={false}
                />
              </div>

              {currentItem.isGolden && (
                <span className="absolute -top-2 -right-1.5 text-[9px] sm:text-xs bg-amber-500 text-white font-black px-2 py-0.5 rounded-full shadow-md border border-white anim-twinkle">
                  ✨ EMAS 1%
                </span>
              )}
            </div>

            {/* Red Label for Sampah & Item Name */}
            <span className="text-[9px] sm:text-xs font-black text-rose-300 bg-rose-950/90 px-2.5 py-0.5 rounded-full border border-rose-500/60 shadow-md mt-0.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-nowrap">
              Sampah • {currentItem.name}
            </span>

            {/* Realistic Eco Clues (Subtle floating badge) */}
            <div className="w-full flex flex-col items-center gap-0.5 mt-1">
              {currentItem.decomposeTime && (
                <div className="flex items-center gap-1 text-[9px] sm:text-xs font-black text-amber-950 bg-amber-300/95 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-amber-400 shadow-xs">
                  <span>⏳ Waktu Urai: {currentItem.decomposeTime}</span>
                </div>
              )}
              
              {currentItem.tips && (
                <p className="text-[9px] sm:text-xs text-emerald-100 font-bold italic text-center px-2.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] line-clamp-1 max-w-xs bg-slate-950/60 rounded-xl py-0.5 mt-0.5 border border-emerald-500/40">
                  💡 {currentItem.tips}
                </p>
              )}
            </div>

            {/* In-game feedback toast popup */}
            {feedback && (
              <div className={`absolute -bottom-4 left-2 right-2 py-1 px-2.5 rounded-xl text-center text-[10px] sm:text-xs font-black shadow-2xl flex items-center justify-center gap-1 z-30 border-2 border-white anim-pop ${
                feedback.isCorrect ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
              }`}>
                {feedback.isCorrect ? <CheckCircle className="w-3.5 h-3.5 shrink-0" /> : <XCircle className="w-3.5 h-3.5 shrink-0" />}
                <span className="truncate">{feedback.text}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-white font-black text-xs">Memuat...</div>
        )}
      </div>

      {/* Bottom 3 3D Tactile Cartoon Sorting Bins */}
      <div className="grid grid-cols-3 gap-1.5 sm:gap-3.5 w-full max-w-xl mx-auto pt-1 pb-1 shrink-0">
        {bins.map((bin) => {
          const isShaking = shakingBin === bin.id;
          return (
            <button
              key={bin.id}
              id={`bin-${bin.id}`}
              onClick={() => handleSort(bin.id)}
              className={`relative ${bin.themeClass} rounded-xl sm:rounded-2xl py-1.5 sm:py-3 px-1 sm:px-2 flex flex-col items-center justify-center transition-all active:translate-y-0.5 active:border-b-2 hover:-translate-y-0.5 cursor-pointer select-none border-t border-l border-r border-white/40 shadow-md ${
                isShaking ? 'anim-shake ring-4 ring-rose-400' : ''
              }`}
            >
              <div className="text-2xl sm:text-3xl mb-0.5 filter drop-shadow-md anim-jelly">
                {bin.emoji}
              </div>
              <span className="text-[11px] sm:text-sm font-black tracking-wide leading-tight drop-shadow-xs whitespace-nowrap">
                {bin.label}
              </span>
              <span className="text-[8px] sm:text-[9px] text-white/95 font-bold hidden sm:block text-center line-clamp-1 mt-0.5">
                {bin.desc}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
