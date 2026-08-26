import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';

interface FallingItem {
  id: number;
  emoji: string;
  name: string;
  startX: number; // percentage (e.g. 10% - 90%)
  targetX: number; // target bin center percentage
  progress: number; // 0 (top) to 1 (entered bin)
  speed: number;
  rotation: number;
  rotSpeed: number;
  scale: number;
  binIndex: number; // which bin it targets (0 or 1)
}

interface PlopEffect {
  id: number;
  x: number; // percentage
  y: number; // percentage
  emoji: string;
}

interface TrashBinState {
  id: number;
  category: 'organik' | 'anorganik' | 'b3';
  name: string;
  colorClass: string;
  bgGrad: string;
  borderClass: string;
  textClass: string;
  icon: string;
  posX: number; // percentage (e.g. 15% to 85%)
  collectedCount: number;
  maxCapacity: number;
  isFull: boolean;
  isExiting: boolean; // sliding down
  isEntering: boolean; // sliding up
  collectedEmojis: string[];
}

const TRASH_EMOJIS = [
  { emoji: '🥤', name: 'Gelas Plastik', cat: 'anorganik' },
  { emoji: '🍌', name: 'Kulit Pisang', cat: 'organik' },
  { emoji: '🛍️', name: 'Kantong Plastik', cat: 'anorganik' },
  { emoji: '🧴', name: 'Botol Plastik', cat: 'anorganik' },
  { emoji: '🥫', name: 'Kaleng Minuman', cat: 'anorganik' },
  { emoji: '🍂', name: 'Daun Kering', cat: 'organik' },
  { emoji: '🧃', name: 'Kotak Minuman', cat: 'anorganik' },
  { emoji: '🍎', name: 'Apel Busuk', cat: 'organik' },
  { emoji: '🔋', name: 'Baterai Bekas', cat: 'b3' },
  { emoji: '📦', name: 'Kardus Bekas', cat: 'anorganik' },
  { emoji: '🍟', name: 'Bungkus Makanan', cat: 'anorganik' },
  { emoji: '🥕', name: 'Sisa Sayur', cat: 'organik' }
];

const BIN_PRESETS = [
  {
    category: 'organik' as const,
    name: 'Organik',
    colorClass: 'bg-emerald-500',
    bgGrad: 'from-emerald-600 via-emerald-500 to-green-600',
    borderClass: 'border-emerald-300',
    textClass: 'text-emerald-950',
    icon: '🍃'
  },
  {
    category: 'anorganik' as const,
    name: 'Anorganik',
    colorClass: 'bg-cyan-500',
    bgGrad: 'from-cyan-600 via-cyan-500 to-blue-600',
    borderClass: 'border-cyan-300',
    textClass: 'text-cyan-950',
    icon: '♻️'
  },
  {
    category: 'b3' as const,
    name: 'Daur Ulang',
    colorClass: 'bg-amber-500',
    bgGrad: 'from-amber-500 via-yellow-400 to-orange-500',
    borderClass: 'border-yellow-200',
    textClass: 'text-amber-950',
    icon: '✨'
  }
];

// Helper to pick a random X coordinate (12% to 88%) separated from the other bin
const getRandomBinPosition = (otherPosX?: number): number => {
  const candidateZones = [14, 30, 50, 70, 86];
  const shuffled = [...candidateZones].sort(() => Math.random() - 0.5);

  if (otherPosX === undefined) {
    return shuffled[0] + (Math.random() * 6 - 3);
  }

  // Find a candidate zone with at least 26% distance from the other bin
  for (const pos of shuffled) {
    const jittered = Math.max(12, Math.min(88, pos + (Math.random() * 8 - 4)));
    if (Math.abs(jittered - otherPosX) >= 26) {
      return jittered;
    }
  }

  // Fallback opposite side
  return otherPosX < 50 ? 78 : 22;
};

export default function MenuTrashCollectorBg() {
  const [bins, setBins] = useState<TrashBinState[]>(() => {
    const pos1 = getRandomBinPosition();
    const pos2 = getRandomBinPosition(pos1);
    return [
      {
        id: 1,
        ...BIN_PRESETS[0],
        posX: pos1,
        collectedCount: 0,
        maxCapacity: 5,
        isFull: false,
        isExiting: false,
        isEntering: false,
        collectedEmojis: []
      },
      {
        id: 2,
        ...BIN_PRESETS[1],
        posX: pos2,
        collectedCount: 0,
        maxCapacity: 6,
        isFull: false,
        isExiting: false,
        isEntering: false,
        collectedEmojis: []
      }
    ];
  });

  const [fallingItems, setFallingItems] = useState<FallingItem[]>([]);
  const [plops, setPlops] = useState<PlopEffect[]>([]);
  const idCounter = useRef(1);
  const plopCounter = useRef(1);
  const presetIndexRef = useRef(2); // for cycling bin themes
  const binsRef = useRef(bins);
  binsRef.current = bins;

  // Spawn falling trash items continuously targeting whatever position the bins are currently at
  useEffect(() => {
    const spawnInterval = setInterval(() => {
      const activeBins = binsRef.current.filter(b => !b.isExiting && !b.isFull);
      if (activeBins.length === 0) return;

      const chosenBin = activeBins[Math.floor(Math.random() * activeBins.length)];
      const targetBinIdx = binsRef.current.findIndex(b => b.id === chosenBin.id);
      if (targetBinIdx === -1) return;

      const randomTrash = TRASH_EMOJIS[Math.floor(Math.random() * TRASH_EMOJIS.length)];
      const targetX = chosenBin.posX;
      // Start X slightly scattered above or drifting towards the target bin
      const startX = Math.max(8, Math.min(92, targetX + (Math.random() * 28 - 14)));

      const newItem: FallingItem = {
        id: idCounter.current++,
        emoji: randomTrash.emoji,
        name: randomTrash.name,
        startX,
        targetX,
        progress: 0,
        speed: 0.007 + Math.random() * 0.006, // smooth fall speed
        rotation: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 4,
        scale: 0.8 + Math.random() * 0.4,
        binIndex: targetBinIdx
      };

      setFallingItems(prev => [...prev.slice(-16), newItem]);
    }, 600);

    return () => clearInterval(spawnInterval);
  }, []);

  // Animation frame loop to update positions of falling items
  useEffect(() => {
    let animId: number;

    const updateLoop = () => {
      setFallingItems(prev => {
        const nextItems: FallingItem[] = [];

        for (const item of prev) {
          const nextProgress = item.progress + item.speed;

          if (nextProgress >= 0.95) {
            // Item reached the trash bin mouth!
            handleItemEnterBin(item);
          } else {
            nextItems.push({
              ...item,
              progress: nextProgress,
              rotation: item.rotation + item.rotSpeed
            });
          }
        }

        return nextItems;
      });

      animId = requestAnimationFrame(updateLoop);
    };

    animId = requestAnimationFrame(updateLoop);
    return () => cancelAnimationFrame(animId);
  }, []);

  // Handle an item falling into a bin
  const handleItemEnterBin = (item: FallingItem) => {
    const binIdx = item.binIndex;
    const currentBin = binsRef.current[binIdx];

    if (!currentBin || currentBin.isExiting) return;

    // Trigger cute plop sparkle at the current bin's posX
    const newPlop: PlopEffect = {
      id: plopCounter.current++,
      x: currentBin.posX,
      y: 82, // near bin mouth
      emoji: '✨'
    };
    setPlops(p => [...p.slice(-8), newPlop]);
    setTimeout(() => {
      setPlops(p => p.filter(x => x.id !== newPlop.id));
    }, 600);

    setBins(prevBins => {
      return prevBins.map((bin, idx) => {
        if (idx !== binIdx || bin.isExiting) return bin;

        const newCount = bin.collectedCount + 1;
        const newCollected = [...bin.collectedEmojis.slice(-5), item.emoji];
        const isFullNow = newCount >= bin.maxCapacity;

        if (isFullNow && !bin.isFull) {
          // Bin is full! Schedule slide down & replace with empty bin at a NEW random position!
          scheduleBinCycle(binIdx);
          return {
            ...bin,
            collectedCount: newCount,
            collectedEmojis: newCollected,
            isFull: true
          };
        }

        return {
          ...bin,
          collectedCount: newCount,
          collectedEmojis: newCollected
        };
      });
    });
  };

  // When bin is full: celebrate -> slide down -> pick a fresh random position -> slide up!
  const scheduleBinCycle = (binIdx: number) => {
    // 1. Give 850ms for player to see "PENUH!"
    setTimeout(() => {
      setBins(prev =>
        prev.map((b, idx) => (idx === binIdx ? { ...b, isExiting: true } : b))
      );

      // 2. After slide-down finishes (~700ms), pick new random X and slide up
      setTimeout(() => {
        const otherBin = binsRef.current.find((_, idx) => idx !== binIdx);
        const newRandomX = getRandomBinPosition(otherBin?.posX);
        const nextPreset = BIN_PRESETS[presetIndexRef.current % BIN_PRESETS.length];
        presetIndexRef.current++;

        setBins(prev =>
          prev.map((b, idx) =>
            idx === binIdx
              ? {
                  id: idCounter.current++,
                  ...nextPreset,
                  posX: newRandomX,
                  collectedCount: 0,
                  maxCapacity: 4 + Math.floor(Math.random() * 4), // 4 to 7 capacity
                  isFull: false,
                  isExiting: false,
                  isEntering: true,
                  collectedEmojis: []
                }
              : b
          )
        );

        // 3. Remove isEntering class after entry animation completes
        setTimeout(() => {
          setBins(prev =>
            prev.map((b, idx) =>
              idx === binIdx ? { ...b, isEntering: false } : b
            )
          );
        }, 600);
      }, 750);
    }, 900);
  };

  return (
    <div
      id="menu-trash-collector-bg"
      className="absolute inset-0 pointer-events-none overflow-hidden select-none z-0"
      aria-hidden="true"
    >
      {/* Falling trash items in the background */}
      {fallingItems.map(item => {
        // Calculate smooth curve: from startX towards targetX
        const currentX = item.startX + (item.targetX - item.startX) * Math.pow(item.progress, 1.4);
        const currentY = item.progress * 86; // 0% at top to 86% near bin top

        // Gentle scale down slightly as it enters the bin
        const scale = item.scale * (1 - item.progress * 0.25);
        const opacity = item.progress > 0.88 ? (0.95 - item.progress) / 0.07 : 0.88;

        return (
          <div
            key={item.id}
            className="absolute transition-transform duration-75 ease-linear flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]"
            style={{
              left: `${currentX}%`,
              top: `${currentY}%`,
              transform: `translate(-50%, -50%) rotate(${item.rotation}deg) scale(${scale})`,
              opacity: Math.max(0, opacity),
              fontSize: '20px'
            }}
          >
            <span>{item.emoji}</span>
          </div>
        );
      })}

      {/* Plop Sparkle Particles */}
      {plops.map(plop => (
        <div
          key={plop.id}
          className="absolute anim-pop text-amber-300 text-base filter drop-shadow-[0_0_8px_rgba(251,191,36,0.8)]"
          style={{
            left: `${plop.x}%`,
            top: `${plop.y}%`,
            transform: 'translate(-50%, -50%)'
          }}
        >
          {plop.emoji}
        </div>
      ))}

      {/* Trash Bins at Random Dynamic Bottom Coordinates (Sides, Center, etc.) */}
      {bins.map(bin => {
        const fillPercent = Math.min(100, Math.round((bin.collectedCount / bin.maxCapacity) * 100));

        return (
          <div
            key={bin.id}
            className={`absolute bottom-2 sm:bottom-3 md:bottom-4 -translate-x-1/2 flex flex-col items-center transition-all duration-700 ease-in-out ${
              bin.isExiting
                ? 'translate-y-36 opacity-0 scale-90'
                : bin.isEntering
                ? 'translate-y-12 opacity-40 scale-95'
                : 'translate-y-0 opacity-90 sm:opacity-95 scale-100'
            }`}
            style={{
              left: `${bin.posX}%`,
              width: '74px'
            }}
          >
            {/* Status / Full Tag Floating above Bin */}
            <div className="relative mb-1 flex items-center justify-center">
              {bin.isFull ? (
                <div className="bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 font-black text-[9px] px-2 py-0.5 rounded-full border border-white shadow-md flex items-center gap-0.5 anim-pop whitespace-nowrap">
                  <Sparkles className="w-2.5 h-2.5 text-amber-900 fill-amber-900" />
                  <span>Penuh! Daur Ulang ♻️</span>
                </div>
              ) : (
                <div className="bg-emerald-950/80 backdrop-blur-xs border border-emerald-400/60 text-emerald-200 font-extrabold text-[8px] sm:text-[9px] px-1.5 py-0.2 rounded-full shadow-xs flex items-center gap-1">
                  <span>{bin.icon}</span>
                  <span>
                    {bin.collectedCount}/{bin.maxCapacity}
                  </span>
                </div>
              )}
            </div>

            {/* Trash Can Body */}
            <div className="relative w-14 sm:w-16 flex flex-col items-center group">
              {/* Bin Lid / Open Mouth */}
              <div
                className={`w-14 sm:w-16 h-3.5 sm:h-4 rounded-t-lg bg-gradient-to-b ${bin.bgGrad} border-2 ${bin.borderClass} border-b-0 shadow-md flex items-center justify-center relative overflow-hidden`}
              >
                {/* Visual Open Rim */}
                <div className="w-10 sm:w-12 h-1.5 bg-slate-900/60 rounded-full border border-black/30" />
              </div>

              {/* Peeking Collected Trash in the rim */}
              <div className="absolute top-1.5 flex items-center justify-center gap-0.5 z-10">
                {bin.collectedEmojis.slice(-3).map((em, i) => (
                  <span
                    key={i}
                    className="text-[10px] sm:text-xs transform -translate-y-0.5 filter drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] anim-bounce-slow"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  >
                    {em}
                  </span>
                ))}
              </div>

              {/* Bin Main Body with Fill Level */}
              <div
                className={`w-12 sm:w-14 h-14 sm:h-16 rounded-b-xl bg-gradient-to-b ${bin.bgGrad} border-2 ${bin.borderClass} shadow-xl flex flex-col items-center justify-between p-1 relative overflow-hidden`}
              >
                {/* Internal fill fluid progress */}
                <div
                  className="absolute bottom-0 left-0 right-0 bg-white/20 transition-all duration-300 pointer-events-none"
                  style={{ height: `${fillPercent}%` }}
                />

                {/* Recycle Logo Badge */}
                <div className="w-6 h-6 rounded-full bg-white/90 shadow-inner flex items-center justify-center text-xs z-10 mt-1">
                  {bin.icon}
                </div>

                {/* Bin Label */}
                <span className={`text-[8px] sm:text-[9px] font-black ${bin.textClass} tracking-tight z-10 uppercase drop-shadow-xs`}>
                  {bin.name}
                </span>

                {/* Capacity mini dots */}
                <div className="flex items-center gap-0.5 z-10 pb-0.5">
                  {Array.from({ length: bin.maxCapacity }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-1 h-1 rounded-full transition-all ${
                        i < bin.collectedCount ? 'bg-white shadow-xs scale-110' : 'bg-black/25'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
