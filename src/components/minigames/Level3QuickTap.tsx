import React, { useState, useEffect, useRef } from 'react';
import { FALLING_TRASH_ITEMS, NATURE_PROTECT_ITEMS, GOLDEN_TRASH_ITEMS } from '../../data/gameData';
import { TapTargetItem } from '../../types';
import { sound } from '../../utils/audio';
import { ShieldCheck, AlertCircle, Zap, Crosshair, Sparkles } from 'lucide-react';
import Trash3D from '../Trash3D';

interface Level3QuickTapProps {
  onScore: (pts: number) => void;
  onProgress: (current: number) => void;
  onComplete: () => void;
  onLoseLife: () => void;
  onGoldenTrashCatch: () => void;
  isPaused: boolean;
  targetCount: number;
}

interface EcoUfoState {
  x: number;
  y: number;
  firing: boolean;
  targetX?: number;
  targetY?: number;
}

export default function Level3QuickTap({
  onScore,
  onProgress,
  onComplete,
  onLoseLife,
  onGoldenTrashCatch,
  isPaused,
  targetCount
}: Level3QuickTapProps) {
  const [targets, setTargets] = useState<TapTargetItem[]>([]);
  const [cleanedCount, setCleanedCount] = useState(0);
  const [combo, setCombo] = useState(0);
  const [warningFlash, setWarningFlash] = useState<string | null>(null);
  const [laserBeam, setLaserBeam] = useState<{ startX: number; startY: number; targetX: number; targetY: number } | null>(null);
  const [ufoState, setUfoState] = useState<EcoUfoState>({ x: 50, y: 30, firing: false });

  const idCounter = useRef(1);
  const cleanedRef = useRef(0);
  cleanedRef.current = cleanedCount;

  // Target spawning loop
  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      if (cleanedRef.current >= targetCount) return;

      const isGolden = Math.random() < 0.008; // 0.8% golden trash spawn
      const isTrash = isGolden ? true : Math.random() > 0.35; // 65% trash, 35% nature items
      let emoji = '🥤';
      let name = 'Sampah';

      if (isGolden) {
        const item = GOLDEN_TRASH_ITEMS[Math.floor(Math.random() * GOLDEN_TRASH_ITEMS.length)];
        emoji = item.emoji;
        name = item.name;
      } else if (isTrash) {
        const item = FALLING_TRASH_ITEMS[Math.floor(Math.random() * FALLING_TRASH_ITEMS.length)];
        emoji = item.emoji;
        name = item.name;
      } else {
        const item = NATURE_PROTECT_ITEMS[Math.floor(Math.random() * NATURE_PROTECT_ITEMS.length)];
        emoji = item.emoji;
        name = item.name;
      }

      const newTarget: TapTargetItem = {
        id: idCounter.current++,
        emoji,
        name,
        isTrash,
        isGolden,
        x: Math.floor(Math.random() * 72) + 14, // 14% - 86%
        y: Math.floor(Math.random() * 62) + 18, // 18% - 80%
        createdAt: Date.now()
      };

      setTargets(prev => [...prev.slice(-7), newTarget]);
    }, 700);

    return () => clearInterval(interval);
  }, [isPaused, targetCount]);

  // Clean old targets automatically after 2.5 seconds
  useEffect(() => {
    if (isPaused) return;
    const cleanInterval = setInterval(() => {
      const now = Date.now();
      setTargets(prev => prev.filter(t => now - t.createdAt < 2600));
    }, 400);

    return () => clearInterval(cleanInterval);
  }, [isPaused]);

  // Idle UFO Patrol Motion
  useEffect(() => {
    if (isPaused) return;
    const ufoPatrolInterval = setInterval(() => {
      setUfoState(prev => {
        if (prev.firing) return prev; // don't disrupt active firing position
        // Gentle patrol around upper center area
        const patrolX = 35 + Math.random() * 30; // 35% - 65%
        const patrolY = 22 + Math.random() * 20; // 22% - 42%
        return { ...prev, x: patrolX, y: patrolY };
      });
    }, 2200);

    return () => clearInterval(ufoPatrolInterval);
  }, [isPaused]);

  const handleTap = (target: TapTargetItem, e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();
    if (isPaused || cleanedCount >= targetCount) return;

    // Calculate UFO attack position near the target
    const ufoX = Math.max(15, Math.min(85, target.x > 50 ? target.x - 22 : target.x + 22));
    const ufoY = Math.max(15, Math.min(60, target.y - 18));

    // Update UFO state to fire laser
    setUfoState({
      x: ufoX,
      y: ufoY,
      firing: true,
      targetX: target.x,
      targetY: target.y
    });

    // Laser beam visual from UFO ECO cannon to target
    setLaserBeam({
      startX: ufoX,
      startY: ufoY,
      targetX: target.x,
      targetY: target.y
    });

    sound.playLaserBlast(combo);

    setTimeout(() => {
      setLaserBeam(null);
      setUfoState(prev => ({ ...prev, firing: false }));
    }, 320);

    if (target.isGolden) {
      sound.playGoldenSparkle();
      onGoldenTrashCatch();
      onScore(50);
      setTargets(prev => prev.filter(t => t.id !== target.id));
      return;
    }

    if (target.isTrash) {
      // Correct!
      sound.playPickupTrash({ combo });
      const newCleaned = cleanedCount + 1;
      const newCombo = combo + 1;
      setCleanedCount(newCleaned);
      setCombo(newCombo);
      onProgress(newCleaned);
      onScore(10 + Math.min(newCombo * 2, 12)); // combo bonus

      setTargets(prev => prev.filter(t => t.id !== target.id));

      if (newCleaned >= targetCount) {
        setTimeout(() => {
          onComplete();
        }, 350);
      }
    } else {
      // Wrong! Tapped nature/living being!
      sound.playWrong();
      setCombo(0);
      onLoseLife();
      setWarningFlash(`Awas! Jangan sentuh ${target.name} (${target.emoji})!`);
      setTimeout(() => setWarningFlash(null), 1500);

      setTargets(prev => prev.filter(t => t.id !== target.id));
    }
  };

  return (
    <div id="level3-quicktap-container" className="relative w-full h-full flex flex-col justify-between select-none max-w-4xl mx-auto min-h-0">
      {/* Cartoon Top Header Banner */}
      <div className="cartoon-hud rounded-xl sm:rounded-2xl p-1.5 sm:p-2 text-center text-slate-800 shadow-xs mb-1 sm:mb-2 shrink-0">
        <div className="flex items-center justify-between text-[10px] sm:text-xs px-1 sm:px-2 font-black">
          <span className="flex items-center gap-1 text-emerald-800 truncate">
            <Zap className="w-3.5 h-3.5 text-amber-500 fill-amber-400 shrink-0" />
            <span className="truncate">Tembak laser ke SAMPAH!</span>
          </span>
          <div className="flex items-center gap-1 shrink-0 ml-1">
            {combo > 1 && (
              <span className="text-amber-900 font-black bg-amber-300 px-2 py-0.5 rounded-full text-[9px] sm:text-[11px] border border-amber-400 shadow-xs anim-pop">
                🔥 x{combo}
              </span>
            )}
            <span className="text-rose-700 bg-rose-100 font-black px-1.5 py-0.5 rounded-full text-[9px] sm:text-[10px] border border-rose-200">
              🚫 Lindungi Satwa
            </span>
          </div>
        </div>
      </div>

      {/* Earth & Space Action Arena with UFO ECO Defender */}
      <div className="relative flex-1 w-full overflow-hidden rounded-3xl bg-slate-950/60 backdrop-blur-xs border-4 border-blue-400/80 shadow-2xl flex items-center justify-center min-h-0 cursor-crosshair">
        {/* Decorative Space Stars & Planet Aura */}
        <div className="absolute w-52 h-52 sm:w-72 sm:h-72 rounded-full bg-blue-500/20 filter blur-2xl pointer-events-none anim-glow" />

        {/* UFO ECO Guardian Craft with Laser Cannon */}
        <div
          id="ufo-eco-defender"
          className="absolute z-35 -translate-x-1/2 -translate-y-1/2 pointer-events-none transition-all duration-300 ease-out"
          style={{
            left: `${ufoState.x}%`,
            top: `${ufoState.y}%`
          }}
        >
          <div className="relative flex flex-col items-center">
            {/* UFO Eco Aura Glow */}
            <div className={`absolute -inset-2 rounded-full filter blur-md transition-all ${
              ufoState.firing 
                ? 'bg-emerald-400/60 animate-ping' 
                : 'bg-cyan-400/30 anim-glow'
            }`} />

            {/* UFO Cockpit Dome with Eco Pilot */}
            <div className="w-7 h-5 sm:w-9 sm:h-6 rounded-t-full bg-cyan-200/90 border-2 border-cyan-400 flex items-center justify-center shadow-inner relative z-10">
              <span className="text-[11px] sm:text-xs">🤖</span>
            </div>

            {/* UFO Saucer Disc Wings */}
            <div className="w-14 sm:w-18 h-5 sm:h-6 rounded-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 border-2 border-white shadow-[0_4px_12px_rgba(16,185,129,0.6)] flex items-center justify-around px-1.5 -mt-1 relative z-20">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-ping" />
              <span className="text-[8px] font-black text-emerald-950 tracking-tighter bg-white/80 px-1 rounded-sm">
                ECO
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-200 animate-ping" />
            </div>

            {/* UFO Laser Cannon Base */}
            <div className={`w-3 h-2.5 rounded-b-sm border border-emerald-300 transition-all ${
              ufoState.firing ? 'bg-amber-300 scale-125 shadow-[0_0_8px_#f59e0b]' : 'bg-emerald-700'
            }`} />

            {/* UFO Green Ion Plasma Thruster */}
            <div className="w-4 h-2 bg-gradient-to-b from-cyan-400 to-transparent rounded-b-full filter blur-xs animate-pulse -mt-0.5" />
          </div>
        </div>

        {/* Intense High-Visibility Laser Beam Shooting from UFO ECO to Target */}
        {laserBeam && (
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-30 filter drop-shadow-[0_0_14px_#10b981]">
            {/* Outer Laser Emerald-Cyan Glow */}
            <line
              x1={`${laserBeam.startX}%`}
              y1={`${laserBeam.startY}%`}
              x2={`${laserBeam.targetX}%`}
              y2={`${laserBeam.targetY}%`}
              stroke="#10b981"
              strokeWidth="9"
              strokeLinecap="round"
              opacity="0.85"
            />
            {/* Main Laser Beam */}
            <line
              x1={`${laserBeam.startX}%`}
              y1={`${laserBeam.startY}%`}
              x2={`${laserBeam.targetX}%`}
              y2={`${laserBeam.targetY}%`}
              stroke="#38bdf8"
              strokeWidth="5"
              strokeLinecap="round"
            />
            {/* Bright White Core Energy Ray */}
            <line
              x1={`${laserBeam.startX}%`}
              y1={`${laserBeam.startY}%`}
              x2={`${laserBeam.targetX}%`}
              y2={`${laserBeam.targetY}%`}
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
            />
            {/* Muzzle Flash at UFO ECO Cannon */}
            <circle cx={`${laserBeam.startX}%`} cy={`${laserBeam.startY}%`} r="16" fill="#10b981" opacity="0.8" className="animate-ping" />
            <circle cx={`${laserBeam.startX}%`} cy={`${laserBeam.startY}%`} r="9" fill="#ffffff" />

            {/* Target Laser Impact Burst & Ring */}
            <circle cx={`${laserBeam.targetX}%`} cy={`${laserBeam.targetY}%`} r="26" fill="none" stroke="#f59e0b" strokeWidth="3.5" className="animate-ping" />
            <circle cx={`${laserBeam.targetX}%`} cy={`${laserBeam.targetY}%`} r="16" fill="#10b981" opacity="0.75" />
            <circle cx={`${laserBeam.targetX}%`} cy={`${laserBeam.targetY}%`} r="7" fill="#ffffff" />
          </svg>
        )}

        {/* Floating Stars in Background */}
        <span className="absolute top-6 left-8 text-xl anim-twinkle opacity-70 pointer-events-none">✨</span>
        <span className="absolute bottom-8 left-12 text-lg anim-twinkle opacity-60 pointer-events-none">⭐</span>
        <span className="absolute top-12 right-10 text-xl anim-twinkle opacity-80 pointer-events-none">🌟</span>
        <span className="absolute bottom-10 right-14 text-lg anim-twinkle opacity-65 pointer-events-none">✨</span>

        {/* Warning Toast */}
        {warningFlash && (
          <div className="absolute top-3 left-4 right-4 z-40 bg-rose-500 text-white font-black text-xs py-2 px-4 rounded-2xl shadow-2xl text-center flex items-center justify-center gap-2 border-2 border-white anim-pop">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span className="truncate">{warningFlash}</span>
          </div>
        )}

        {/* Dynamic 360 Spinning White Card Targets Floating in Space */}
        {targets.map(target => (
          <button
            key={target.id}
            id={`target-item-${target.id}`}
            onClick={(e) => handleTap(target, e)}
            onTouchStart={(e) => handleTap(target, e)}
            style={{
              left: `${target.x}%`,
              top: `${target.y}%`
            }}
            className={`tap-target absolute -translate-x-1/2 -translate-y-1/2 p-1 sm:p-2 min-w-[50px] min-h-[50px] sm:min-w-[64px] sm:min-h-[64px] cursor-pointer transition-all active:scale-75 hover:scale-125 focus:outline-none z-20 flex flex-col items-center justify-center anim-pop group touch-manipulation ${
              target.isGolden ? 'scale-110 sm:scale-125' : ''
            }`}
          >
            {/* White Card Box with 360 Continuous Rotation */}
            <div className={`relative ${
              target.isTrash 
                ? 'bg-white/95 border-slate-200' 
                : 'bg-emerald-50/95 border-emerald-300'
            } backdrop-blur-xs rounded-xl sm:rounded-2xl p-1.5 sm:p-2.5 border-1.5 sm:border-2 shadow-[0_4px_14px_rgba(0,0,0,0.3),0_1.5px_0_#cbd5e1] flex flex-col items-center justify-center anim-spin-360 group-hover:scale-110`}>
              <div className="relative pointer-events-none flex items-center justify-center filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]">
                <Trash3D
                  emoji={target.emoji}
                  name={target.name}
                  size="sm"
                  isGolden={target.isGolden}
                  className="select-none"
                  showShadow={false}
                  animate={target.isGolden ? 'spin' : 'none'}
                />
              </div>

              {target.isGolden && (
                <span className="absolute -top-1.5 -right-1.5 text-[8px] sm:text-[9px] bg-amber-500 text-white font-black px-1.5 py-0.2 rounded-full border border-white shadow-xs anim-twinkle">
                  ✨ EMAS
                </span>
              )}
            </div>

            {/* Clear Colored Label (Red for Sampah, Green for Satwa/Tumbuhan) */}
            {target.isTrash ? (
              <span className="text-[8px] sm:text-[10px] font-black text-rose-300 bg-rose-950/90 px-1.5 sm:px-2.5 py-0.2 sm:py-0.5 rounded-full border border-rose-500/60 shadow-xs mt-0.5 sm:mt-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-nowrap">
                Sampah
              </span>
            ) : (
              <span className="text-[8px] sm:text-[10px] font-black text-emerald-300 bg-emerald-950/90 px-1.5 sm:px-2.5 py-0.2 sm:py-0.5 rounded-full border border-emerald-500/60 shadow-xs mt-0.5 sm:mt-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)] whitespace-nowrap">
                {target.name}
              </span>
            )}
          </button>
        ))}

        {/* Orbiting Satellites & Space Atmosphere */}
        <div className="absolute top-8 left-12 text-lg opacity-40 pointer-events-none anim-float">🛰️</div>
        <div className="absolute bottom-16 right-16 text-lg opacity-35 pointer-events-none anim-float-fast">🛡️</div>

        {/* Center decorative Auto-Rotating Earth with Shield */}
        <div className="text-center pointer-events-none opacity-85 flex flex-col items-center">
          <div className="text-6xl sm:text-8xl md:text-9xl mb-2 filter drop-shadow-[0_0_40px_rgba(59,130,246,0.95)] anim-spin-earth">
            🌍
          </div>
          <p className="text-[10px] sm:text-xs font-black text-sky-200 tracking-wider uppercase bg-blue-900/90 px-3 py-0.5 rounded-full border border-blue-400/60 shadow-md flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-300" />
            ZONA LINDUNG BUMI
          </p>
        </div>
      </div>
    </div>
  );
}

