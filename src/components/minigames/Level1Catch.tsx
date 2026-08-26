import React, { useState, useEffect, useRef } from 'react';
import { FALLING_TRASH_ITEMS, GOLDEN_TRASH_ITEMS } from '../../data/gameData';
import { FallingItem } from '../../types';
import { sound } from '../../utils/audio';
import { Trash3D } from '../Trash3D';
import { Sparkles, AlertTriangle, Info } from 'lucide-react';

interface Level1CatchProps {
  onScore: (pts: number) => void;
  onProgress: (current: number) => void;
  onComplete: () => void;
  onGameOver: (title: string, msg: string) => void;
  onGoldenTrashCatch: () => void;
  isPaused: boolean;
  targetCount: number;
}

export default function Level1Catch({
  onScore,
  onProgress,
  onComplete,
  onGameOver,
  onGoldenTrashCatch,
  isPaused,
  targetCount
}: Level1CatchProps) {
  const [items, setItems] = useState<FallingItem[]>([]);
  const [caughtCount, setCaughtCount] = useState(0);
  const [missedCount, setMissedCount] = useState(0);
  const [catchFx, setCatchFx] = useState<{ id: number; x: number; y: number; text: string }[]>([]);
  const [basketX, setBasketX] = useState(50); // Basket position in percent
  const [ecoFact, setEcoFact] = useState<string | null>(null);
  
  const idRef = useRef(1);
  const caughtRef = useRef(0);
  const missedRef = useRef(0);
  const isGameOverRef = useRef(false);
  const arenaRef = useRef<HTMLDivElement>(null);
  const maxMisses = 5;

  // Collision detection between moving basket and falling trash items
  useEffect(() => {
    if (isPaused) return;

    const checkCollision = () => {
      const basketEl = document.getElementById('eco-basket');
      if (!basketEl || !arenaRef.current) return;

      const basketRect = basketEl.getBoundingClientRect();
      const currentItems = [...items];

      currentItems.forEach(item => {
        const itemEl = document.getElementById(`trash-item-${item.id}`);
        if (!itemEl) return;

        const itemRect = itemEl.getBoundingClientRect();
        
        // Check horizontal overlap and vertical contact with basket
        const horizontalOverlap = !(itemRect.right < basketRect.left || itemRect.left > basketRect.right);
        const verticalContact = itemRect.bottom >= (basketRect.top + 5) && itemRect.top <= basketRect.bottom;

        if (horizontalOverlap && verticalContact) {
          handleCatch(item);
        }
      });
    };

    const collisionInterval = setInterval(checkCollision, 35);
    return () => clearInterval(collisionInterval);
  }, [items, isPaused, basketX]);

  // Spawner loop
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      if (caughtRef.current >= targetCount) return;

      const isGolden = Math.random() < 0.008; // 0.8% golden trash spawn
      let emoji = '🥤';
      let name = 'Gelas Plastik';

      if (isGolden) {
        const g = GOLDEN_TRASH_ITEMS[Math.floor(Math.random() * GOLDEN_TRASH_ITEMS.length)];
        emoji = g.emoji;
        name = g.name;
      } else {
        const randomTemplate = FALLING_TRASH_ITEMS[Math.floor(Math.random() * FALLING_TRASH_ITEMS.length)];
        emoji = randomTemplate.emoji;
        name = randomTemplate.name;
      }

      const newItem: FallingItem = {
        id: idRef.current++,
        emoji,
        name,
        x: Math.floor(Math.random() * 74) + 13, // 13% to 87%
        speed: Math.max(2.4, 3.8 - (caughtRef.current * 0.08)),
        isBonus: !isGolden && Math.random() > 0.8,
        isGolden
      };

      setItems(prev => [...prev.slice(-15), newItem]);
    }, 850);

    return () => clearInterval(interval);
  }, [isPaused, targetCount]);

  const handleCatch = (item: FallingItem) => {
    if (isPaused || caughtCount >= targetCount) return;

    if (item.isGolden) {
      sound.playGoldenSparkle();
      onGoldenTrashCatch();
      onScore(50);
      setItems(prev => prev.filter(i => i.id !== item.id));
      return;
    }

    sound.playPickupTrash({ category: 'anorganik', combo: caughtCount });
    const newCaught = caughtCount + 1;
    setCaughtCount(newCaught);
    onProgress(newCaught);
    onScore(item.isBonus ? 25 : 10);

    // Dynamic educational fact for caught item
    const facts: Record<string, string> = {
      'Gelas Plastik': 'Plastik sekali pakai butuh 450 tahun untuk terurai. Daur ulang mengurangi mikroplastik!',
      'Koran Bekas': 'Daur ulang 1 ton kertas koran menyelamatkan 17 pohon dewasa!',
      'Kantong Plastik': 'Gantilah kresek dengan kantong belanja kain berulang kali.',
      'Botol Plastik': 'Botol PET bisa didaur ulang menjadi pakaian poliester & benang sintetis.',
      'Kaleng Minuman': 'Aluminium dapat didaur ulang 100% tanpa penurunan kualitas.',
      'Kulit Pisang': 'Sampah organik menghasilkan gas metana jika menumpuk di TPA; jadikan kompos!',
      'Baterai': 'Baterai mengandung asam & logam berat, jangan buang ke tempat sampah biasa!'
    };
    if (facts[item.name]) {
      setEcoFact(facts[item.name]);
      setTimeout(() => setEcoFact(null), 3000);
    }

    // Particle FX
    const fxX = basketX;
    const fxY = 80;

    const fxId = Date.now() + Math.random();
    setCatchFx(prev => [...prev, { id: fxId, x: fxX, y: fxY, text: item.isBonus ? '⭐ +25 BONUS!' : '✨ +10 Ditangkap!' }]);
    setTimeout(() => {
      setCatchFx(prev => prev.filter(f => f.id !== fxId));
    }, 700);

    // Remove caught item
    setItems(prev => prev.filter(i => i.id !== item.id));

    if (newCaught >= targetCount) {
      setTimeout(() => {
        onComplete();
      }, 350);
    }
  };

  const handleAnimationEnd = (itemId: number) => {
    if (isPaused) return;

    const exists = items.some(i => i.id === itemId);
    if (!exists) return;

    setItems(prev => prev.filter(i => i.id !== itemId));
    sound.playWrong();
    const newMissed = missedRef.current + 1;
    setMissedCount(newMissed);

    if (newMissed >= maxMisses && caughtRef.current < targetCount && !isGameOverRef.current) {
      isGameOverRef.current = true;
      setTimeout(() => {
        onGameOver('Taman Terlalu Kotor!', `Sebanyak ${newMissed} sampah lolos ke rumput taman. Ayo coba lebih gesit!`);
      }, 0);
    }
  };

  // Move basket with mouse or touch on arena
  const handleArenaPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!arenaRef.current || isPaused) return;
    const rect = arenaRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    setBasketX(Math.max(10, Math.min(90, x)));
  };

  return (
    <div id="level1-catch-container" className="relative w-full h-full flex flex-col justify-between select-none max-w-4xl mx-auto min-h-0">
      {/* Cartoon Tip Banner */}
      <div className="cartoon-hud rounded-xl sm:rounded-2xl p-1.5 sm:p-2 text-center text-slate-800 shadow-xs mb-1 sm:mb-2 shrink-0">
        <div className="flex items-center justify-between text-[10px] sm:text-xs px-1 sm:px-2 font-black">
          <span className="flex items-center gap-1 text-emerald-800 truncate">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
            <span className="truncate">Geser keranjang di bawah untuk menangkap sampah jatuh!</span>
          </span>
          <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full shrink-0 ml-1 ${
            missedCount >= 2 ? 'bg-rose-100 text-rose-700 border border-rose-300 font-black' : 'bg-slate-100 text-slate-700'
          }`}>
            <AlertTriangle className="w-3 h-3 shrink-0" /> Lolos: {missedCount}/{maxMisses}
          </span>
        </div>
      </div>

      {/* Falling Arena with Cartoon Park Scenery (Reference Image 2) & 360 Spinning White Cards */}
      <div
        ref={arenaRef}
        onPointerDown={handleArenaPointerMove}
        onPointerMove={handleArenaPointerMove}
        className="relative flex-1 w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-b from-sky-300 via-sky-100 to-emerald-100 border-3 sm:border-4 border-emerald-500 shadow-[inset_0_4px_16px_rgba(0,0,0,0.25)] touch-none cursor-grab active:cursor-grabbing"
      >
        {/* Sky Background & Fluffy Clouds & Birds (Cartoony vector art) */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {/* Fluffy Clouds */}
          <div className="absolute top-3 left-6 text-white/90 text-3xl sm:text-4xl anim-float filter drop-shadow-sm">☁️</div>
          <div className="absolute top-8 right-12 text-white/80 text-2xl sm:text-3xl anim-float-fast filter drop-shadow-sm">☁️</div>
          <div className="absolute top-2 left-1/2 text-white/70 text-xl sm:text-2xl anim-float filter drop-shadow-sm">☁️</div>

          {/* Flying Birds */}
          <div className="absolute top-6 left-1/4 flex gap-1.5 opacity-60 text-indigo-900 text-xs font-black anim-float">
            <span>‹</span><span className="translate-y-1">‹</span><span>‹</span>
          </div>
          <div className="absolute top-10 right-1/3 flex gap-1 opacity-50 text-indigo-900 text-xs font-black anim-float-fast">
            <span>‹</span><span>‹</span>
          </div>

          {/* Distant Purple Mountains (Matching Reference 2) */}
          <svg className="absolute bottom-16 w-full h-44 opacity-40 preserve-3d" viewBox="0 0 800 200" fill="none" preserveAspectRatio="none">
            <path d="M0 200 L120 70 L260 200 L380 40 L520 200 L680 80 L800 200 Z" fill="#9381c7" />
            <path d="M100 200 L240 90 L360 200 L490 80 L620 200 L760 110 L800 200 Z" fill="#b4a7d6" opacity="0.6" />
          </svg>

          {/* Midground Rolling Green Hills & Cartoon Trees (Matching Reference 2) */}
          <svg className="absolute bottom-6 w-full h-36 opacity-85" viewBox="0 0 800 160" fill="none" preserveAspectRatio="none">
            {/* Back Hill */}
            <path d="M0 160 Q 200 60, 420 110 T 800 90 L 800 160 Z" fill="#52b788" />
            {/* Front Hill */}
            <path d="M0 160 Q 280 40, 560 100 T 800 70 L 800 160 Z" fill="#74c69d" />
            {/* Deep Foreground Meadow */}
            <path d="M0 160 Q 350 90, 800 110 L 800 160 Z" fill="#95d5b2" />
          </svg>

          {/* Stylized Vector Trees & Bushes (Left & Right Flanks) */}
          <div className="absolute bottom-10 left-3 flex items-end gap-1 opacity-90">
            {/* Big Round Cartoon Tree */}
            <div className="flex flex-col items-center">
              <div className="w-10 sm:w-12 h-12 sm:h-14 bg-emerald-500 rounded-full border-2 border-emerald-600 shadow-sm relative">
                <div className="w-4 sm:w-5 h-5 sm:h-6 bg-emerald-400 rounded-full absolute top-1 left-2" />
              </div>
              <div className="w-3 sm:w-3.5 h-5 sm:h-6 bg-amber-800 rounded-b-md -mt-1" />
            </div>
            {/* Conical Pine Tree */}
            <div className="flex flex-col items-center -ml-2">
              <div className="w-7 sm:w-8 h-10 sm:h-12 bg-teal-600 rounded-t-full border border-teal-700 shadow-sm" />
              <div className="w-2 sm:w-2.5 h-3 sm:h-4 bg-amber-900 rounded-b-sm" />
            </div>
            {/* Bush */}
            <div className="w-6 sm:w-7 h-4 sm:h-5 bg-emerald-600 rounded-t-full -ml-1 border border-emerald-700" />
          </div>

          <div className="absolute bottom-10 right-3 flex items-end gap-1 opacity-90">
            {/* Conical Tree */}
            <div className="flex flex-col items-center">
              <div className="w-8 sm:w-9 h-11 sm:h-14 bg-teal-600 rounded-t-full border border-teal-700 shadow-sm" />
              <div className="w-2.5 sm:w-3 h-3 sm:h-4 bg-amber-900 rounded-b-sm" />
            </div>
            {/* Big Round Tree */}
            <div className="flex flex-col items-center -ml-2">
              <div className="w-11 sm:w-14 h-13 sm:h-16 bg-lime-600 rounded-full border-2 border-lime-700 shadow-sm relative">
                <div className="w-5 sm:w-6 h-6 sm:h-7 bg-lime-500 rounded-full absolute top-1 right-2" />
              </div>
              <div className="w-3 sm:w-4 h-6 sm:h-7 bg-amber-800 rounded-b-md -mt-1" />
            </div>
          </div>
        </div>

        {/* Educational Eco Fact Floating Tip */}
        {ecoFact && (
          <div className="absolute top-2 sm:top-3 left-2 right-2 sm:left-4 sm:right-4 z-40 bg-emerald-900/95 border border-emerald-400 text-emerald-100 text-[10px] sm:text-xs font-black px-2.5 sm:px-3 py-1 sm:py-2 rounded-xl sm:rounded-2xl shadow-xl flex items-center gap-1.5 anim-pop pointer-events-none">
            <Info className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span className="truncate">{ecoFact}</span>
          </div>
        )}

        {/* Falling Trash Items with 360 Spin White Cards (Pointer events none: caught strictly via basket collision) */}
        {items.map(item => (
          <div
            key={item.id}
            id={`trash-item-${item.id}`}
            onAnimationEnd={() => handleAnimationEnd(item.id)}
            style={{
              left: `${item.x}%`,
              animationDuration: `${item.speed}s`,
              animationPlayState: isPaused ? 'paused' : 'running'
            }}
            className={`falling-item absolute z-20 p-1 sm:p-2 pointer-events-none transform -translate-x-1/2 flex flex-col items-center ${
              item.isGolden ? 'scale-110 sm:scale-125' : ''
            }`}
          >
            {/* White Card Box with 360 Degree Continuous Rotation (Smaller on mobile) */}
            <div className="relative bg-white/95 backdrop-blur-xs rounded-xl sm:rounded-2xl p-1.5 sm:p-2.5 border-1.5 sm:border-2 border-slate-200 shadow-[0_4px_12px_rgba(0,0,0,0.2),0_1.5px_0_#cbd5e1] flex flex-col items-center justify-center anim-spin-360">
              <div className="relative flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.15)]">
                <Trash3D
                  emoji={item.emoji}
                  name={item.name}
                  isGolden={item.isGolden}
                  size="sm"
                  animate={item.isGolden ? 'spin' : 'none'}
                  showShadow={false}
                />
              </div>

              {item.isBonus && (
                <span className="absolute -top-1.5 -right-1.5 text-[8px] sm:text-[9px] bg-amber-400 text-amber-950 rounded-full px-1 py-0.2 sm:px-1.5 sm:py-0.5 shadow-xs font-black border border-white anim-float-fast">
                  ★ BONUS
                </span>
              )}
              {item.isGolden && (
                <span className="absolute -bottom-1.5 text-[8px] sm:text-[9px] bg-amber-500 text-white rounded-full px-1.5 py-0.2 sm:px-2 sm:py-0.5 font-black border border-amber-200 shadow-xs anim-twinkle">
                  ✨ EMAS
                </span>
              )}
            </div>

            {/* Red text label for Sampah (Scaled down on mobile) */}
            <span className="text-[8px] sm:text-[10px] font-black text-rose-300 bg-rose-950/90 px-1.5 sm:px-2.5 py-0.2 sm:py-0.5 rounded-full border border-rose-500/60 shadow-xs mt-0.5 sm:mt-1.5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-nowrap">
              {item.name}
            </span>
          </div>
        ))}

        {/* Interactive Moveable Eco Catcher Basket at the bottom */}
        <div
          id="eco-basket"
          style={{ left: `${basketX}%` }}
          className="absolute bottom-2 -translate-x-1/2 z-25 flex flex-col items-center pointer-events-none transition-[left] duration-75 filter drop-shadow-[0_8px_16px_rgba(0,0,0,0.35)]"
        >
          <div className="bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600 text-white font-black text-[11px] px-4 py-1 rounded-t-2xl border-2 border-b-0 border-emerald-200 shadow-md flex items-center gap-1.5">
            <span>🧺 Keranjang Eco</span>
          </div>
          <div className="w-28 sm:w-32 h-8 bg-amber-700 rounded-b-2xl border-2 border-amber-400 shadow-inner flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 opacity-25 bg-[repeating-linear-gradient(45deg,#000,#000_6px,#fff_6px,#fff_12px)]" />
            <span className="text-[10px] text-amber-100 font-extrabold uppercase tracking-wider relative z-10">Tangkap Sampah</span>
          </div>
        </div>

        {/* Ambient Park Atmosphere: Drifting Leaves & Butterflies */}
        <div className="absolute top-8 left-6 text-xl opacity-50 pointer-events-none anim-float flex gap-1">
          <span>🍃</span>
          <span className="text-base">🦋</span>
        </div>
        <div className="absolute top-20 right-8 text-xl opacity-45 pointer-events-none anim-float-fast flex gap-1">
          <span className="text-base">🦋</span>
          <span>🍃</span>
        </div>

        {/* Floating Cartoon Score/Bonus Popups */}
        {catchFx.map(fx => (
          <div
            key={fx.id}
            style={{ left: `${fx.x}%`, top: `${fx.y}%` }}
            className="absolute z-30 pointer-events-none text-emerald-900 bg-amber-300 font-black text-xs sm:text-sm px-2.5 py-1 rounded-full border-2 border-white shadow-lg anim-pop"
          >
            {fx.text}
          </div>
        ))}

        {/* Foreground Cartoon Meadow Floor with Flowers & Mounds (Reference 2) */}
        <div className="absolute bottom-0 left-0 right-0 h-10 bg-gradient-to-t from-emerald-600 to-lime-500 flex items-center justify-around text-lg px-2 pointer-events-none border-t-2 border-lime-300 shadow-md">
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 border border-white" />
            <span className="text-xs text-emerald-900 font-bold">🌸</span>
          </div>
          <div className="w-8 h-4 rounded-t-full bg-emerald-700/60" />
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-white border border-slate-300" />
            <span className="text-xs text-emerald-900 font-bold">🌼</span>
          </div>
          <div className="w-12 h-5 rounded-t-full bg-emerald-700/50" />
          <div className="flex items-center gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-amber-400 border border-white" />
            <span className="text-xs text-emerald-900 font-bold">🌷</span>
          </div>
        </div>
      </div>

    </div>
  );
}
