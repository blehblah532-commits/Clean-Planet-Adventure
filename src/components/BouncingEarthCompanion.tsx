import React, { useState, useEffect } from 'react';
import { Sparkles, Heart, Volume2, MessageSquareHeart } from 'lucide-react';
import { sound } from '../utils/audio';

interface BouncingEarthCompanionProps {
  onReplayGrandScreen?: () => void;
}

const GRATITUDE_DIALOGUES = [
  'Terima kasih sudah menyelamatkan ku! 🌍💚',
  'Bumi kini bersih dan asri kembali berkat kamu! 🌿✨',
  'Terima kasih pahlawan! Kamu menyelamatkan jutaan satwa! 🦋🐢',
  'Kamu adalah penyelamat bumi terbaik! 🏆💖',
  'Terima kasih sudah menyelamatkan ku! Jangan lupa pilah sampah ya! ♻️'
];

interface Particle {
  id: number;
  emoji: string;
  x: number;
  y: number;
}

export default function BouncingEarthCompanion({ onReplayGrandScreen }: BouncingEarthCompanionProps) {
  const [dialogue, setDialogue] = useState<string | null>(null);
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [particles, setParticles] = useState<Particle[]>([]);
  const [isExcited, setIsExcited] = useState(false);
  const [clickCount, setClickCount] = useState(0);

  // Auto show a friendly initial speech bubble for 4 seconds when first rendered
  useEffect(() => {
    const timer = setTimeout(() => {
      setDialogue('Terima kasih sudah menyelamatkan ku! 🌍💚');
    }, 800);

    const hideTimer = setTimeout(() => {
      setDialogue(null);
    }, 6500);

    return () => {
      clearTimeout(timer);
      clearTimeout(hideTimer);
    };
  }, []);

  const handleClick = (e: React.MouseEvent | React.TouchEvent) => {
    e.stopPropagation();

    // Trigger high cheer melody + Indonesian speech synthesis voice
    sound.playEarthCompanionCheer();
    sound.speakEarthGratitude();

    setIsExcited(true);
    setTimeout(() => setIsExcited(false), 900);

    // Pick dialogue (first one is guaranteed "Terima kasih sudah menyelamatkan ku!")
    const nextText = clickCount === 0 
      ? 'Terima kasih sudah menyelamatkan ku! 🌍💚'
      : GRATITUDE_DIALOGUES[dialogueIndex % GRATITUDE_DIALOGUES.length];

    setDialogue(nextText);
    setDialogueIndex(prev => prev + 1);
    setClickCount(prev => prev + 1);

    // Spawn heart and sparkle particles around the companion
    const particlePool = ['💖', '✨', '🌍', '🌱', '⭐', '💚', '🌸'];
    const newParticles: Particle[] = Array.from({ length: 6 }).map((_, i) => ({
      id: Date.now() + i,
      emoji: particlePool[Math.floor(Math.random() * particlePool.length)],
      x: (Math.random() - 0.5) * 60,
      y: -30 - Math.random() * 40
    }));

    setParticles(prev => [...prev, ...newParticles]);
    setTimeout(() => {
      setParticles(prev => prev.filter(p => !newParticles.some(np => np.id === p.id)));
    }, 1200);

    // Hide dialogue bubble after 4.5 seconds
    setTimeout(() => {
      setDialogue(prev => (prev === nextText ? null : prev));
    }, 4500);
  };

  return (
    <div
      id="bouncing-earth-companion-container"
      className="absolute bottom-2 left-3 sm:left-6 z-30 flex flex-col items-center select-none"
    >
      {/* Interactive Speech Bubble */}
      {dialogue && (
        <div
          id="companion-speech-bubble"
          onClick={handleClick}
          className="relative mb-2 max-w-[200px] sm:max-w-[240px] bg-white text-emerald-950 border-2 border-emerald-400 p-2 sm:p-2.5 rounded-2xl shadow-xl anim-speech-pop text-center cursor-pointer transform -translate-x-1 sm:translate-x-2"
        >
          {/* Arrow pointing to companion */}
          <div className="absolute -bottom-2 left-6 w-3 h-3 bg-white border-r-2 border-b-2 border-emerald-400 transform rotate-45" />

          <div className="flex items-center justify-center gap-1 text-[10px] sm:text-xs font-black text-emerald-800 mb-0.5">
            <MessageSquareHeart className="w-3 h-3 text-rose-500 fill-rose-400" />
            <span>Teman Bumi Bicara:</span>
          </div>

          <p className="text-[10px] sm:text-xs font-black text-slate-800 leading-snug">
            "{dialogue}"
          </p>

          <span className="text-[8px] text-emerald-600 font-extrabold block mt-0.5 animate-pulse">
            🔊 Ketuk untuk dengar suara!
          </span>
        </div>
      )}

      {/* Floating Particle Burst on Click */}
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute text-sm sm:text-base pointer-events-none anim-pop z-40"
          style={{
            left: `calc(50% + ${p.x}px)`,
            top: `${p.y}px`,
            transition: 'all 1s ease-out'
          }}
        >
          {p.emoji}
        </div>
      ))}

      {/* Bouncing Mascot Character */}
      <button
        id="btn-bouncing-earth-companion"
        onClick={handleClick}
        onTouchEnd={handleClick}
        className={`group relative flex flex-col items-center cursor-pointer transition-transform duration-200 outline-none ${
          isExcited ? 'scale-125 rotate-6' : 'hover:scale-110 active:scale-95'
        }`}
        title="Teman Simbol Bumi - Klik aku!"
      >
        {/* Glow halo behind Earth */}
        <div className="absolute -inset-1.5 rounded-full bg-gradient-to-tr from-emerald-400 via-teal-300 to-amber-300 filter blur-sm opacity-75 group-hover:opacity-100 anim-glow" />

        {/* Hopping Earth Mascot */}
        <div
          className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-tr from-emerald-500 via-teal-400 to-cyan-400 border-2.5 sm:border-3 border-white shadow-xl flex items-center justify-center relative overflow-hidden ${
            isExcited ? 'anim-jelly' : 'anim-earth-hop'
          }`}
        >
          {/* Earth Face / Emoji */}
          <span className="text-2xl sm:text-3xl select-none filter drop-shadow-sm">
            🌍
          </span>

          {/* Cute cheeks blush / sparkling heart on chest */}
          <span className="absolute bottom-1 text-[9px] text-rose-500 anim-pulse">
            💖
          </span>
        </div>

        {/* Small Companion Badge */}
        <div className="mt-1 bg-emerald-900/90 text-amber-300 border border-emerald-400/80 px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-black shadow-md flex items-center gap-1 group-hover:bg-emerald-800 transition-colors whitespace-nowrap">
          <Sparkles className="w-2.5 h-2.5 text-amber-300 fill-amber-300" />
          <span>Sahabat Bumi (Klik)</span>
        </div>
      </button>
    </div>
  );
}
