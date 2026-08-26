import React from 'react';
import { ACHIEVEMENTS_LIST } from '../data/gameData';
import { sound } from '../utils/audio';
import { Trophy, Lock, CheckCircle2, X } from 'lucide-react';

interface AchievementsModalProps {
  unlockedIds: string[];
  onClose: () => void;
}

export default function AchievementsModal({
  unlockedIds,
  onClose
}: AchievementsModalProps) {
  const unlockedCount = unlockedIds.length;

  return (
    <div id="achievements-modal" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm anim-pop">
      <div className="bg-white rounded-3xl p-4 sm:p-6 w-full max-w-lg shadow-2xl border-4 border-amber-400 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-slate-100 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center border-2 border-amber-300">
              <Trophy className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-800 leading-tight">
                Pencapaian & Medali
              </h2>
              <p className="text-[11px] text-slate-500 font-bold">
                Koleksi trofi aksi nyata menjaga bumi ({unlockedCount}/{ACHIEVEMENTS_LIST.length})
              </p>
            </div>
          </div>

          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-transform active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Meter Bar */}
        <div className="my-3 shrink-0">
          <div className="w-full bg-slate-100 rounded-full h-3.5 border border-slate-300 overflow-hidden relative">
            <div
              style={{ width: `${(unlockedCount / ACHIEVEMENTS_LIST.length) * 100}%` }}
              className="h-full bg-gradient-to-r from-amber-400 via-emerald-400 to-teal-500 transition-all duration-500"
            />
          </div>
          <div className="flex justify-between text-[10px] font-bold text-slate-500 mt-1">
            <span>Dapatkan semua piala untuk menyelesaikan 100% misi pelestari bumi!</span>
            <span className="text-emerald-700 font-black">{Math.round((unlockedCount / ACHIEVEMENTS_LIST.length) * 100)}%</span>
          </div>
        </div>

        {/* Achievements Grid List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {ACHIEVEMENTS_LIST.map((ach) => {
            const isUnlocked = unlockedIds.includes(ach.id);

            return (
              <div
                key={ach.id}
                className={`p-2.5 sm:p-3 rounded-2xl border-2 transition-all flex items-center gap-3 ${
                  isUnlocked
                    ? 'bg-amber-50/70 border-amber-300 shadow-xs'
                    : 'bg-slate-50/80 border-slate-200 opacity-60'
                }`}
              >
                {/* Badge Icon */}
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center text-2xl border-2 shrink-0 ${
                  isUnlocked
                    ? 'bg-amber-300 border-amber-400 shadow-xs'
                    : 'bg-slate-200 border-slate-300 grayscale'
                }`}>
                  {ach.icon}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h4 className={`text-xs sm:text-sm font-black truncate ${
                      isUnlocked ? 'text-slate-800' : 'text-slate-500'
                    }`}>
                      {ach.title}
                    </h4>
                    {isUnlocked && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    )}
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-slate-600 font-semibold leading-tight line-clamp-2 mt-0.5">
                    {ach.desc}
                  </p>
                </div>

                {/* Status indicator */}
                <div className="shrink-0">
                  {isUnlocked ? (
                    <span className="text-[9px] font-black bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-300">
                      TERBUKA
                    </span>
                  ) : (
                    <span className="text-[9px] font-black bg-slate-200 text-slate-500 px-2 py-0.5 rounded-full flex items-center gap-1 border border-slate-300">
                      <Lock className="w-2.5 h-2.5" /> TERKUNCI
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer Close button */}
        <div className="pt-3 border-t-2 border-slate-100 shrink-0 mt-2 flex justify-end">
          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="btn-cartoon-green py-2 px-6 rounded-xl text-xs font-black uppercase cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
