import React, { useState, useEffect, useRef } from 'react';
import { RIVER_TRASH_ITEMS, RIVER_NATURE_ITEMS, GOLDEN_TRASH_ITEMS } from '../../data/gameData';
import { sound } from '../../utils/audio';
import { Anchor, AlertCircle, Ship, Waves, Sparkles, Navigation } from 'lucide-react';
import Trash3D from '../Trash3D';

interface SeaItem {
  id: number;
  emoji: string;
  name: string;
  isTrash: boolean;
  isGolden?: boolean;
  x: number; // 8% to 92%
  y: number; // 15% to 65% (sea area)
  speed: number;
  direction: number; // 1 or -1
  waveOffset: number;
  createdAt: number;
}

interface CaughtTrashAnimation {
  id: number;
  emoji: string;
  name: string;
  isGolden?: boolean;
  startX: number;
  startY: number;
  endX: number; // boat position X
  endY: number; // boat position Y
}

interface NetCastState {
  targetX: number;
  targetY: number;
  radius: number;
  active: boolean;
}

interface Level4RiverCleanProps {
  onScore: (pts: number) => void;
  onProgress: (current: number) => void;
  onComplete: () => void;
  onLoseLife: () => void;
  onGoldenTrashCatch: () => void;
  isPaused: boolean;
  targetCount: number;
}

export default function Level4RiverClean({
  onScore,
  onProgress,
  onComplete,
  onLoseLife,
  onGoldenTrashCatch,
  isPaused,
  targetCount
}: Level4RiverCleanProps) {
  const [items, setItems] = useState<SeaItem[]>([]);
  const [cleanedCount, setCleanedCount] = useState(0);
  const [warningFlash, setWarningFlash] = useState<string | null>(null);
  const [netCast, setNetCast] = useState<NetCastState | null>(null);
  const [haulingItems, setHaulingItems] = useState<CaughtTrashAnimation[]>([]);
  const [boatCargoCount, setBoatCargoCount] = useState(0);
  const [boatTilt, setBoatTilt] = useState(0);
  const [splashRipple, setSplashRipple] = useState<{ x: number; y: number } | null>(null);

  const idCounter = useRef(1);
  const haulIdCounter = useRef(1);
  const cleanedRef = useRef(0);
  cleanedRef.current = cleanedCount;
  const seaContainerRef = useRef<HTMLDivElement>(null);

  // Boat Position at the bottom center of the arena
  const boatPos = { x: 50, y: 86 };

  // Spawning floating trash & sea wildlife into ocean currents
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      if (cleanedRef.current >= targetCount) return;

      // 0.8% Golden Trash Chance
      const isGolden = Math.random() < 0.008;
      const isTrash = isGolden ? true : Math.random() > 0.32; // 68% trash, 32% sea wildlife

      let emoji = '🧴';
      let name = 'Sampah Laut';

      if (isGolden) {
        const g = GOLDEN_TRASH_ITEMS[Math.floor(Math.random() * GOLDEN_TRASH_ITEMS.length)];
        emoji = g.emoji;
        name = g.name;
      } else if (isTrash) {
        const t = RIVER_TRASH_ITEMS[Math.floor(Math.random() * RIVER_TRASH_ITEMS.length)];
        emoji = t.emoji;
        name = t.name;
      } else {
        const n = RIVER_NATURE_ITEMS[Math.floor(Math.random() * RIVER_NATURE_ITEMS.length)];
        emoji = n.emoji;
        name = n.name;
      }

      const newItem: SeaItem = {
        id: idCounter.current++,
        emoji,
        name,
        isTrash,
        isGolden,
        x: Math.floor(Math.random() * 75) + 12,
        y: Math.floor(Math.random() * 40) + 10, // top/mid sea area
        speed: Math.random() * 0.35 + 0.25,
        direction: Math.random() > 0.5 ? 1 : -1,
        waveOffset: Math.random() * 10,
        createdAt: Date.now()
      };

      setItems(prev => [...prev.slice(-9), newItem]);
    }, 600);

    return () => clearInterval(interval);
  }, [isPaused, targetCount]);

  // Purely horizontal Left-Right Sea Drift Physics (Turning around when hitting left/right borders)
  useEffect(() => {
    if (isPaused) return;

    const moveInterval = setInterval(() => {
      const now = Date.now();
      setItems(prev =>
        prev
          .map(item => {
            let nextDir = item.direction;
            let nextX = item.x + item.direction * item.speed;

            // Bounce back horizontally when reaching left/right borders
            if (nextX >= 91) {
              nextDir = -1;
              nextX = 91;
            } else if (nextX <= 9) {
              nextDir = 1;
              nextX = 9;
            }

            return {
              ...item,
              x: nextX,
              direction: nextDir
              // Y remains fixed horizontally at their swimming depth
            };
          })
          .filter(item => now - item.createdAt < 4500)
      );

      // Subtle boat swaying in waves
      setBoatTilt(Math.sin(now / 600) * 3);
    }, 60);

    return () => clearInterval(moveInterval);
  }, [isPaused]);

  // Throw Fishnet / Casting Net into the Sea
  const handleThrowNet = (targetXPercent: number, targetYPercent: number, clickedItem?: SeaItem) => {
    if (isPaused || cleanedCount >= targetCount) return;

    // Trigger Net Throw visual at target coordinates
    setNetCast({
      targetX: targetXPercent,
      targetY: targetYPercent,
      radius: 40,
      active: true
    });

    // Water Splash Ripple Visual
    setSplashRipple({ x: targetXPercent, y: targetYPercent });
    setTimeout(() => setSplashRipple(null), 500);

    // Play Water Splash sound effect in this sea level!
    sound.playWaterSplash();

    setTimeout(() => {
      setNetCast(null);
    }, 450);

    // If an item was clicked directly or within net catchment
    if (clickedItem) {
      processCatch(clickedItem);
    } else {
      // Find nearby items caught in net radius (~14% radius)
      const caughtItem = items.find(
        i => Math.abs(i.x - targetXPercent) < 14 && Math.abs(i.y - targetYPercent) < 16
      );
      if (caughtItem) {
        processCatch(caughtItem);
      }
    }
  };

  const processCatch = (item: SeaItem) => {
    if (item.isGolden) {
      sound.playGoldenSparkle();
      onGoldenTrashCatch();
      onScore(50);
      setItems(prev => prev.filter(i => i.id !== item.id));

      // Animate net pulling item to boat deck
      animateHaulToBoat(item);
      return;
    }

    if (item.isTrash) {
      sound.playSortSuccess();
      const newCleaned = cleanedCount + 1;
      setCleanedCount(newCleaned);
      onProgress(newCleaned);
      onScore(15);
      setBoatCargoCount(c => c + 1);
      setItems(prev => prev.filter(i => i.id !== item.id));

      // Animate net pulling trash to boat deck
      animateHaulToBoat(item);

      if (newCleaned >= targetCount) {
        setTimeout(() => {
          onComplete();
        }, 550);
      }
    } else {
      // Caught protected sea wildlife!
      sound.playWrong();
      onLoseLife();
      setWarningFlash(`Awas! Jangan menjaring: ${item.name} (${item.emoji})!`);
      setTimeout(() => setWarningFlash(null), 1600);
      setItems(prev => prev.filter(i => i.id !== item.id));
    }
  };

  const animateHaulToBoat = (item: SeaItem) => {
    const haulId = haulIdCounter.current++;
    const anim: CaughtTrashAnimation = {
      id: haulId,
      emoji: item.emoji,
      name: item.name,
      isGolden: item.isGolden,
      startX: item.x,
      startY: item.y,
      endX: boatPos.x + (Math.random() * 12 - 6),
      endY: boatPos.y - 4
    };

    setHaulingItems(prev => [...prev, anim]);

    setTimeout(() => {
      setHaulingItems(prev => prev.filter(h => h.id !== haulId));
    }, 600);
  };

  const handleSeaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!seaContainerRef.current) return;
    const rect = seaContainerRef.current.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * 100;
    const clickY = ((e.clientY - rect.top) / rect.height) * 100;

    // Only allow throwing net into water (above boat level)
    if (clickY < 80) {
      handleThrowNet(clickX, clickY);
    }
  };

  return (
    <div id="level4-sea-ship-container" className="relative w-full h-full flex flex-col justify-between select-none max-w-4xl mx-auto">
      {/* Top Banner */}
      <div className="cartoon-hud rounded-xl p-1.5 sm:p-2 text-center text-slate-800 shadow-xs mb-1.5 shrink-0 border-2 border-sky-300">
        <div className="flex items-center justify-between text-[11px] sm:text-xs px-1.5 font-black">
          <span className="flex items-center gap-1 text-sky-900 font-extrabold truncate">
            <Anchor className="w-3.5 h-3.5 text-sky-600 anim-float shrink-0" />
            Lempar Jaring & Bersihkan Sampah Samudra!
          </span>
          <span className="text-rose-700 bg-rose-100 font-black px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] border border-rose-200 shrink-0 ml-1">
            🚫 Jaga Satwa & Terumbu Karang
          </span>
        </div>
      </div>

      {/* Ocean Arena with Rich Underwater Seabed Aesthetics & Realistic Vessel */}
      <div
        ref={seaContainerRef}
        onClick={handleSeaClick}
        className="relative flex-1 w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-b from-sky-600 via-teal-700 via-cyan-900 to-slate-950 border-3 sm:border-4 border-sky-300 shadow-[inset_0_4px_24px_rgba(0,0,0,0.6),0_8px_24px_rgba(2,132,199,0.3)] flex flex-col justify-between min-h-0 cursor-crosshair"
      >
        {/* Ocean Surface Light Shafts (Caustics) & Waves */}
        <div className="absolute inset-0 opacity-30 bg-[radial-gradient(ellipse_at_top,_rgba(255,255,255,0.7),_transparent_75%)] pointer-events-none" />
        
        {/* Underwater Sunray Beams */}
        <div className="absolute inset-0 opacity-20 bg-[linear-gradient(115deg,transparent_20%,rgba(255,255,255,0.4)_25%,transparent_30%,transparent_50%,rgba(255,255,255,0.3)_55%,transparent_60%)] pointer-events-none animate-pulse" />

        {/* Ambient Rising Bubble Columns */}
        <div className="absolute bottom-16 left-6 text-sm opacity-50 pointer-events-none anim-float">🫧</div>
        <div className="absolute bottom-28 left-1/4 text-xs opacity-40 pointer-events-none anim-float-fast">🫧</div>
        <div className="absolute bottom-20 right-1/3 text-sm opacity-45 pointer-events-none anim-float">🫧</div>
        <div className="absolute bottom-32 right-12 text-base opacity-50 pointer-events-none anim-float-fast">🫧</div>

        {/* Cartoon Floating Jellyfish (Matching Reference Image 1) */}
        <div className="absolute top-12 left-5 opacity-45 pointer-events-none anim-float">
          <svg className="w-10 h-14" viewBox="0 0 50 70" fill="none">
            <path d="M5 25 Q25 0, 45 25 Q25 28, 5 25 Z" fill="#38bdf8" opacity="0.8" />
            <path d="M12 26 Q10 45, 14 65" stroke="#38bdf8" strokeWidth="2" fill="none" />
            <path d="M20 26 Q22 48, 18 68" stroke="#38bdf8" strokeWidth="2" fill="none" />
            <path d="M30 26 Q28 48, 32 68" stroke="#38bdf8" strokeWidth="2" fill="none" />
            <path d="M38 26 Q40 45, 36 65" stroke="#38bdf8" strokeWidth="2" fill="none" />
          </svg>
        </div>
        <div className="absolute top-28 right-8 opacity-40 pointer-events-none anim-float-fast">
          <svg className="w-12 h-16" viewBox="0 0 50 70" fill="none">
            <path d="M5 25 Q25 0, 45 25 Q25 28, 5 25 Z" fill="#0ea5e9" opacity="0.75" />
            <path d="M12 26 Q14 45, 10 65" stroke="#0ea5e9" strokeWidth="2" fill="none" />
            <path d="M22 26 Q20 48, 24 68" stroke="#0ea5e9" strokeWidth="2" fill="none" />
            <path d="M32 26 Q34 48, 30 68" stroke="#0ea5e9" strokeWidth="2" fill="none" />
            <path d="M40 26 Q38 45, 42 65" stroke="#0ea5e9" strokeWidth="2" fill="none" />
          </svg>
        </div>

        {/* Swimming Fish Silhouettes in Water Column (Reference 1) */}
        <div className="absolute top-16 left-1/3 opacity-30 pointer-events-none flex gap-6 text-cyan-200">
          <span className="text-xs">‹°)))›‹</span>
          <span className="text-xs -translate-y-2">‹°)))›‹</span>
          <span className="text-xs translate-y-3">‹°)))›‹</span>
        </div>
        <div className="absolute top-36 right-1/4 opacity-25 pointer-events-none flex gap-4 text-cyan-300">
          <span className="text-sm">‹°)))›‹</span>
          <span className="text-xs translate-y-2">‹°)))›‹</span>
        </div>

        {/* RICH CARTOON SEABED & SAND DUNES AT BOTTOM (Directly Matching Reference Image 1) */}
        <div className="absolute bottom-0 inset-x-0 h-28 pointer-events-none z-5 overflow-hidden">
          {/* Deep Ocean Bed Horizon Silhouette */}
          <svg className="absolute bottom-8 w-full h-20 opacity-40" viewBox="0 0 800 100" fill="none" preserveAspectRatio="none">
            <path d="M0 100 L0 40 Q 180 10, 400 45 T 800 20 L 800 100 Z" fill="#0369a1" />
          </svg>

          {/* Layered Golden-Tan Sandy Dunes (Matching Reference 1) */}
          <svg className="absolute bottom-0 w-full h-18" viewBox="0 0 800 90" fill="none" preserveAspectRatio="none">
            {/* Back Dune */}
            <path d="M0 90 Q 250 20, 520 45 T 800 25 L 800 90 Z" fill="#eab308" opacity="0.75" />
            {/* Front Sandy Seabed */}
            <path d="M0 90 Q 200 40, 450 15 T 800 35 L 800 90 Z" fill="#fde047" opacity="0.9" />
          </svg>

          {/* Seabed Flora & Fauna: Coral, Seaweed, Kelp, Starfish & Pebbles (Reference 1) */}
          <div className="absolute bottom-1 inset-x-0 px-4 flex items-end justify-between">
            {/* Left Seaweed & Ribbon Kelp Stalks */}
            <div className="flex items-end gap-1.5 filter drop-shadow-sm">
              <span className="text-3xl text-emerald-600 anim-float">🌿</span>
              <span className="text-xl text-teal-700 anim-float-fast -ml-2">🌱</span>
              {/* Pebble */}
              <div className="w-3.5 h-2 rounded-full bg-slate-500 border border-slate-600 mb-1" />
            </div>

            {/* Red Starfish & Coral Reef in Center */}
            <div className="flex items-end gap-4 filter drop-shadow-sm pb-0.5">
              {/* Red Coral */}
              <span className="text-2xl text-rose-500 anim-float-fast">🪸</span>
              {/* Bright Red Starfish on Sand */}
              <span className="text-xl text-rose-600 filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.5)]">⭐</span>
              {/* Smooth Pebble */}
              <div className="w-4 h-2.5 rounded-full bg-slate-600 border border-slate-700 mb-1" />
              {/* Yellowish-Green Kelp */}
              <span className="text-2xl text-lime-600 anim-float">🌾</span>
            </div>

            {/* Right Sea Anemone & Coral Garden */}
            <div className="flex items-end gap-1.5 filter drop-shadow-sm">
              <span className="text-2xl text-pink-500 anim-float-fast">🪸</span>
              <span className="text-3xl text-emerald-600 anim-float -ml-2">🌿</span>
              {/* Starfish & Shell */}
              <span className="text-base text-amber-600">🐚</span>
              <div className="w-3 h-2 rounded-full bg-slate-500 border border-slate-600 mb-1" />
            </div>
          </div>
        </div>


        {/* Warning Toast */}
        {warningFlash && (
          <div className="absolute top-2.5 left-3 right-3 z-50 bg-rose-500 text-white font-black text-xs py-1.5 px-3 rounded-xl shadow-2xl text-center flex items-center justify-center gap-1.5 border border-white anim-pop">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">{warningFlash}</span>
          </div>
        )}

        {/* Water Splash Ripple effect when clicking water */}
        {splashRipple && (
          <div
            style={{ left: `${splashRipple.x}%`, top: `${splashRipple.y}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none flex items-center justify-center anim-pop"
          >
            <div className="w-16 h-16 rounded-full border-2 border-cyan-300 bg-cyan-400/20 backdrop-blur-xs animate-ping" />
            <span className="absolute text-sm">💦</span>
          </div>
        )}

        {/* Ocean Playable Sea Zone (Bounded to top/middle so vessel NEVER blocks items) */}
        <div className="relative w-full h-[64%] overflow-hidden">
          {/* Floating 3D Sea Objects with 360 Degree Spinning White Cards */}
          {items.map(item => (
            <button
              key={item.id}
              id={`sea-item-${item.id}`}
              onClick={(e) => {
                e.stopPropagation();
                handleThrowNet(item.x, item.y, item);
              }}
              onTouchStart={(e) => {
                e.stopPropagation();
                handleThrowNet(item.x, item.y, item);
              }}
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`
              }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 p-1 sm:p-2 min-w-[50px] min-h-[50px] sm:min-w-[64px] sm:min-h-[64px] cursor-pointer transition-all active:scale-75 hover:scale-125 focus:outline-none z-20 flex flex-col items-center justify-center anim-pop group touch-manipulation ${
                item.isGolden ? 'scale-110 sm:scale-125' : ''
              }`}
            >
              {/* White Card Box with 360 Continuous Rotation */}
              <div className={`relative ${
                item.isTrash 
                  ? 'bg-white/95 border-slate-200' 
                  : 'bg-emerald-50/95 border-emerald-300'
              } backdrop-blur-xs rounded-xl sm:rounded-2xl p-1.5 sm:p-2.5 border-1.5 sm:border-2 shadow-[0_4px_14px_rgba(0,0,0,0.35),0_1.5px_0_#cbd5e1] flex flex-col items-center justify-center anim-spin-360 group-hover:scale-110`}>
                <div className="relative pointer-events-none flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]">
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
                  <span className="absolute -top-1.5 -right-1.5 text-[8px] sm:text-[9px] bg-amber-500 text-white font-black px-1.5 py-0.2 rounded-full border border-white shadow-xs anim-twinkle">
                    ✨ EMAS
                  </span>
                )}
              </div>

              {/* Clear Colored Label Under Item (Red for Sampah, Green for Satwa/Tumbuhan) */}
              {item.isTrash ? (
                <span className="text-[8px] sm:text-[10px] font-black text-rose-300 bg-rose-950/90 px-1.5 sm:px-2.5 py-0.2 sm:py-0.5 rounded-full border border-rose-500/60 shadow-xs mt-0.5 sm:mt-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-nowrap">
                  Sampah
                </span>
              ) : (
                <span className="text-[8px] sm:text-[10px] font-black text-emerald-300 bg-emerald-950/90 px-1.5 sm:px-2.5 py-0.2 sm:py-0.5 rounded-full border border-emerald-500/60 shadow-xs mt-0.5 sm:mt-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-nowrap">
                  {item.name}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Visual Net Cast Animation (Expanding Fishing Net Mesh) */}
        {netCast && (
          <div
            style={{
              left: `${netCast.targetX}%`,
              top: `${netCast.targetY}%`,
              width: '80px',
              height: '80px'
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-30 pointer-events-none flex items-center justify-center anim-pop"
          >
            {/* Expanding Rope Net Visual */}
            <div className="relative w-full h-full rounded-full border-3 border-amber-300 bg-amber-400/20 backdrop-blur-2xs shadow-[0_0_20px_rgba(251,191,36,0.8)] flex items-center justify-center anim-twinkle">
              {/* Fishnet grid lines */}
              <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#d97706_2px,transparent_2px)] [background-size:8px_8px] rounded-full" />
              <span className="text-2xl filter drop-shadow-md">🕸️</span>
            </div>

            {/* Rope line connecting ship to net */}
            <svg className="absolute w-[360px] h-[360px] pointer-events-none -bottom-40 z-10 overflow-visible">
              <line
                x1="180"
                y1="180"
                x2="180"
                y2="340"
                stroke="#f59e0b"
                strokeWidth="2.5"
                strokeDasharray="4 2"
              />
            </svg>
          </div>
        )}

        {/* Hauling Caught Trash to Boat Deck Animation */}
        {haulingItems.map(haul => (
          <div
            key={haul.id}
            style={{
              left: `${haul.endX}%`,
              top: `${haul.endY}%`,
              transition: 'all 0.5s cubic-bezier(0.25, 1, 0.5, 1)'
            }}
            className="absolute -translate-x-1/2 -translate-y-1/2 z-35 pointer-events-none flex flex-col items-center justify-center anim-pop"
          >
            {/* Flying caught item enclosed in net bag */}
            <div className="relative p-1 rounded-xl bg-amber-400/30 border border-amber-300 shadow-lg flex items-center justify-center">
              <Trash3D
                emoji={haul.emoji}
                name={haul.name}
                size="sm"
                isGolden={haul.isGolden}
                showShadow={false}
              />
              <span className="absolute -top-1 -right-1 text-[10px]">🕸️</span>
            </div>
            <span className="text-[9px] font-black text-amber-200 bg-slate-900/90 px-1.5 py-0.2 rounded-full mt-0.5 shadow-md border border-amber-400/60 whitespace-nowrap">
              +Palka Kapal!
            </span>
          </div>
        ))}

        {/* REALISTIC OCEAN ECO-VESSEL / SHIP AT THE WATER SURFACE */}
        <div
          style={{
            transform: `rotate(${boatTilt}deg)`
          }}
          className="relative z-25 w-full flex flex-col items-center justify-end pb-2 pt-1 transition-transform duration-300 pointer-events-none shrink-0"
        >
          {/* Water Foam Wake Spray Trailing from Ship Hull */}
          <div className="flex items-center justify-center gap-16 -mb-2">
            <div className="w-24 h-3 bg-cyan-200/40 rounded-full blur-xs anim-float" />
            <div className="w-24 h-3 bg-cyan-200/40 rounded-full blur-xs anim-float-fast" />
          </div>

          {/* Realistic Ocean Eco-Patrol Vessel Structure */}
          <div className="relative w-[92%] max-w-[320px] sm:max-w-[360px] flex flex-col items-center">
            {/* Superstructure: Bridge Cabin, Radar, Navigation Lights */}
            <div className="flex items-end justify-center gap-2 mb-[-2px] z-10">
              {/* Left Winch & Net Pulley */}
              <div className="flex flex-col items-center">
                <span className="text-xs filter drop-shadow-xs">🏗️</span>
                <div className="w-4 h-2 bg-slate-700 rounded-t border border-slate-500" />
              </div>

              {/* Main Wheelhouse Bridge & Captain */}
              <div className="relative bg-gradient-to-b from-slate-100 to-slate-300 border-2 border-slate-800 rounded-t-xl px-3 py-1 shadow-md flex items-center gap-1.5">
                {/* Radar Antenna */}
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 flex flex-col items-center">
                  <span className="text-[9px] animate-spin text-slate-800">📡</span>
                </div>
                {/* Port & Starboard Navigation Lights */}
                <div className="w-1.5 h-1.5 rounded-full bg-rose-500 shadow-rose-500 shadow-xs" />
                <span className="text-sm filter drop-shadow-xs">👨‍✈️</span>
                <span className="text-[8px] font-black text-slate-900 tracking-wider uppercase">
                  ECO-01
                </span>
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 shadow-emerald-500 shadow-xs" />
              </div>

              {/* Lifebuoy & Antenna */}
              <div className="flex flex-col items-center">
                <span className="text-xs filter drop-shadow-xs">🛟</span>
                <div className="w-4 h-2 bg-slate-700 rounded-t border border-slate-500" />
              </div>
            </div>

            {/* Ship Hull: Deep Navy Blue Nautical Body with Waterline Stripe */}
            <div className="relative w-full h-14 sm:h-16 bg-gradient-to-b from-slate-900 via-sky-950 to-slate-950 rounded-t-[28px] rounded-b-2xl border-t-3 border-l-3 border-r-3 border-cyan-400 shadow-[0_12px_28px_rgba(0,0,0,0.8),0_4px_0_#0f172a] flex items-center justify-between px-3 overflow-hidden">
              {/* Steel Plating Seams */}
              <div className="absolute inset-0 opacity-20 bg-[repeating-linear-gradient(90deg,transparent,transparent_20px,#38bdf8_20px,#38bdf8_22px)]" />
              {/* Red Waterline Stripe */}
              <div className="absolute bottom-1 inset-x-0 h-1.5 bg-rose-600 border-t border-white/40" />

              {/* Cargo Hold (Trash Bin) */}
              <div className="relative z-10 flex items-center gap-1.5 bg-slate-900/90 border border-emerald-400/80 px-2 py-1 rounded-xl shadow-inner">
                <span className="text-base filter drop-shadow-sm anim-jelly">♻️</span>
                <div className="flex flex-col text-left leading-none">
                  <span className="text-[7px] font-black text-emerald-300 uppercase tracking-wider">
                    Palka Sampah
                  </span>
                  <span className="text-[11px] font-black text-white mt-0.5">
                    {boatCargoCount}/{targetCount}
                  </span>
                </div>
              </div>

              {/* Ship Nameplate */}
              <div className="relative z-10 flex flex-col items-center">
                <div className="text-[8px] font-black text-cyan-200 bg-sky-950/90 px-2 py-0.5 rounded-full border border-cyan-400/70 shadow-xs flex items-center gap-1">
                  <Waves className="w-2.5 h-2.5 text-cyan-400" />
                  <span>PATROLI LAUT</span>
                </div>
              </div>

              {/* Net Launcher Status */}
              <div className="relative z-10 flex items-center gap-1.5 bg-slate-900/90 border border-amber-400/80 px-2 py-1 rounded-xl shadow-inner">
                <span className="text-base filter drop-shadow-sm anim-float">⚓</span>
                <div className="flex flex-col text-left leading-none">
                  <span className="text-[7px] font-black text-amber-300 uppercase tracking-wider">
                    Jaring
                  </span>
                  <span className="text-[9px] font-black text-emerald-400 mt-0.5 whitespace-nowrap">
                    Siap Lempar 🌊
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
