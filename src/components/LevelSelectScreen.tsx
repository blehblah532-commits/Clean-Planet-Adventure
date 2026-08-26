import { LEVEL_DATA, CARTOON_ASSETS } from '../data/gameData';
import { ArrowLeft, Lock, Play, CheckCircle2, RotateCcw } from 'lucide-react';
import { sound } from '../utils/audio';

interface LevelSelectScreenProps {
  completedLevels: number[];
  highScores: Record<number, number>;
  stars: Record<number, number>;
  onSelectLevel: (levelId: number) => void;
  onBack: () => void;
  onResetProgress: () => void;
}

export default function LevelSelectScreen({
  completedLevels,
  highScores,
  stars,
  onSelectLevel,
  onBack,
  onResetProgress
}: LevelSelectScreenProps) {
  return (
    <div id="screen-levels" className="relative flex-1 w-full flex flex-col p-3 sm:p-5 select-none overflow-y-auto min-h-0">
      {/* Cartoon Background */}
      <img
        src={CARTOON_ASSETS.menuBg}
        alt="Cartoon World Map"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover z-0 pointer-events-none filter brightness-90"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-sky-900/40 via-emerald-950/40 to-slate-950/70 z-0" />

      {/* Header Bar */}
      <div className="relative z-10 flex items-center justify-between mb-3 w-full max-w-md md:max-w-4xl lg:max-w-5xl mx-auto">
        <button
          onClick={() => { sound.playClick(); onBack(); }}
          className="btn-cartoon-white w-10 h-10 rounded-2xl flex items-center justify-center cursor-pointer"
          title="Kembali ke Beranda"
        >
          <ArrowLeft className="w-5 h-5 text-emerald-800" />
        </button>

        <div className="flex items-center gap-1.5 bg-white/95 px-4 py-1.5 rounded-full border-3 border-emerald-400 shadow-md">
          <span className="text-base">🗺️</span>
          <h2 className="text-sm sm:text-base font-black text-emerald-900 tracking-tight">
            Pilih Misi Minigame Peduli Sampah
          </h2>
        </div>

        <button
          onClick={() => {
            if (confirm('Ulangi semua progres game dari awal?')) {
              sound.playClick();
              onResetProgress();
            }
          }}
          className="w-10 h-10 rounded-2xl bg-rose-500/80 hover:bg-rose-600 text-white flex items-center justify-center border-2 border-white/60 shadow-sm transition-all active:scale-95 cursor-pointer"
          title="Reset Progres"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Level Cards - Responsive Grid for Landscape (Laptop) & Portrait (Handphone) */}
      <div className="relative z-10 w-full max-w-md md:max-w-4xl lg:max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-3.5 md:gap-4 my-auto py-2">
        {LEVEL_DATA.map((lvl) => {
          const isCompleted = completedLevels.includes(lvl.id);
          const isUnlocked = lvl.id === 1 || completedLevels.includes(lvl.id - 1);
          const lvlStars = stars[lvl.id] || (isCompleted ? 3 : 0);
          const lvlHighScore = highScores[lvl.id] || 0;

          return (
            <div
              key={lvl.id}
              onClick={() => {
                sound.playClick();
                onSelectLevel(lvl.id);
              }}
              id={`level-card-${lvl.id}`}
              className={`rounded-3xl p-4 transition-all duration-150 transform flex flex-col justify-between gap-3 cursor-pointer select-none ${
                isUnlocked
                  ? 'bg-white/95 hover:bg-white hover:-translate-y-1 active:translate-y-0.5 border-4 border-emerald-300 shadow-[0_8px_0_#6ee7b7,0_12px_20px_rgba(0,0,0,0.15)]'
                  : 'bg-white/60 border-3 border-slate-300 shadow-sm opacity-75 hover:opacity-85'
              }`}
            >
              <div className="flex items-start gap-3">
                {/* Level Icon / Avatar */}
                <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-black shrink-0 border-2 border-white shadow-md ${
                  isUnlocked
                    ? `bg-gradient-to-br ${lvl.themeColor} text-white text-2xl anim-jelly`
                    : 'bg-slate-300 text-slate-500 text-xl'
                }`}>
                  {isUnlocked ? lvl.icon : <Lock className="w-6 h-6" />}
                </div>

                {/* Level Info */}
                <div className="text-left flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] font-black text-emerald-950 bg-amber-300 px-2 py-0.5 rounded-full border border-amber-400 shadow-xs">
                      LEVEL {lvl.id}
                    </span>
                    {isCompleted && (
                      <span className="flex items-center gap-0.5 text-[10px] text-emerald-900 font-black bg-emerald-200 px-2 py-0.5 rounded-full border border-emerald-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" /> SELESAI
                      </span>
                    )}
                  </div>
                  <h3 className="font-black text-slate-800 text-sm sm:text-base mt-1 leading-tight">
                    {lvl.name}
                  </h3>
                  <p className="text-[11px] text-slate-600 font-bold mt-0.5 leading-snug">
                    {lvl.sub}
                  </p>
                </div>
              </div>

              {/* Card Bottom Area */}
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 mt-1">
                {isUnlocked ? (
                  <div className="flex flex-col gap-0.5">
                    <div className="flex text-xs">
                      {[1, 2, 3].map((s) => (
                        <span key={s} className={s <= lvlStars ? 'filter drop-shadow-xs' : 'opacity-25 grayscale'}>
                          ⭐
                        </span>
                      ))}
                    </div>
                    {lvlHighScore > 0 ? (
                      <span className="text-[10px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full w-fit">
                        🏆 Skor: {lvlHighScore}
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-700">Misi Siap!</span>
                    )}
                  </div>
                ) : (
                  <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1">
                    <Lock className="w-3.5 h-3.5" /> Terkunci
                  </span>
                )}

                {/* Action Button Indicator */}
                <div className="shrink-0">
                  {isUnlocked ? (
                    <div className="btn-cartoon-green py-1.5 px-3 rounded-xl text-xs font-black flex items-center gap-1 uppercase shadow-sm">
                      <span>Main</span>
                      <Play className="w-3.5 h-3.5 fill-current" />
                    </div>
                  ) : (
                    <div className="w-8 h-8 rounded-xl bg-slate-300 text-slate-600 flex items-center justify-center border border-slate-400">
                      <Lock className="w-3.5 h-3.5" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
