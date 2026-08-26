import { StoryConfig } from '../types';
import { Play, Sparkles, Target, Compass } from 'lucide-react';
import { sound } from '../utils/audio';

interface StoryModalProps {
  story: StoryConfig;
  levelNumber: number;
  onStart: () => void;
  onClose: () => void;
}

export default function StoryModal({ story, levelNumber, onStart }: StoryModalProps) {
  const currentStory = story || {
    levelId: levelNumber,
    title: `Misi Level ${levelNumber}`,
    text: 'Ayo bersama menjaga kebersihan lingkungan!',
    goal: 'Bersihkan semua sampah tepat waktu!',
    howto: 'Selesaikan tantangan minigame untuk bertahan hidup.',
    icon: '🌍'
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-emerald-950/75 backdrop-blur-sm anim-pop">
      <div className="cartoon-card p-5 sm:p-6 w-full max-w-sm text-center relative overflow-hidden shadow-2xl">
        {/* Top badge */}
        <div className="inline-flex items-center gap-1.5 bg-amber-300 text-emerald-950 text-xs font-black px-3.5 py-1 rounded-full mb-2.5 border-2 border-amber-400 shadow-xs">
          <Sparkles className="w-3.5 h-3.5 fill-emerald-950 text-emerald-950" />
          MISI LEVEL {levelNumber}
        </div>

        {/* Icon */}
        <div className="text-5xl sm:text-6xl mb-2 filter drop-shadow-md anim-float select-none">
          {currentStory.icon}
        </div>

        {/* Title */}
        <h3 className="text-lg sm:text-xl font-black text-slate-800 mb-2 leading-snug">
          {currentStory.title}
        </h3>

        {/* Story Text */}
        <p className="text-xs text-slate-700 font-medium mb-3 leading-relaxed bg-emerald-50/90 p-3 rounded-2xl border-2 border-emerald-200 text-left">
          {currentStory.text}
        </p>

        {/* Goal */}
        <div className="bg-emerald-100/90 border-2 border-emerald-300 rounded-2xl p-2.5 mb-2.5 text-left shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-black text-emerald-900 mb-0.5">
            <Target className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>Target Misi</span>
          </div>
          <p className="text-xs font-bold text-emerald-800">
            {currentStory.goal}
          </p>
        </div>

        {/* How to Play */}
        <div className="bg-amber-100/80 border-2 border-amber-300 rounded-2xl p-2.5 mb-4 text-left shadow-xs">
          <div className="flex items-center gap-1.5 text-xs font-black text-amber-950 mb-0.5">
            <Compass className="w-4 h-4 text-amber-700 shrink-0" />
            <span>Petunjuk Main</span>
          </div>
          <p className="text-xs text-slate-700 font-semibold leading-tight">
            {currentStory.howto}
          </p>
        </div>

        {/* 3D Cartoon Action Button */}
        <button
          id="btn-story-start"
          onClick={() => {
            sound.playClick();
            onStart();
          }}
          className="w-full btn-cartoon-green py-3 px-6 rounded-2xl flex items-center justify-center gap-2 text-base font-black tracking-wide cursor-pointer uppercase"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>Mulai Misi!</span>
        </button>
      </div>
    </div>
  );
}
