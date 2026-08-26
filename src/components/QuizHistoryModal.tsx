import { useState, useEffect } from 'react';
import { QuizRunRecord } from '../types';
import { sound } from '../utils/audio';
import { Trophy, History, Trash2, X, Sparkles, Brain, CheckCircle2, Play } from 'lucide-react';

interface QuizHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlayQuiz?: () => void;
}

export default function QuizHistoryModal({
  isOpen,
  onClose,
  onPlayQuiz
}: QuizHistoryModalProps) {
  const [history, setHistory] = useState<QuizRunRecord[]>([]);
  const [highScore, setHighScore] = useState<number>(0);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    try {
      const savedHistory = localStorage.getItem('cpa_quiz_history');
      if (savedHistory) {
        const parsed: QuizRunRecord[] = JSON.parse(savedHistory);
        if (Array.isArray(parsed)) {
          setHistory(parsed);
        }
      }

      const savedHighScore = localStorage.getItem('cpa_quiz_high_score');
      if (savedHighScore) {
        setHighScore(parseInt(savedHighScore, 10) || 0);
      }
    } catch {
      // ignore
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClearHistory = () => {
    try {
      localStorage.removeItem('cpa_quiz_history');
      localStorage.removeItem('cpa_quiz_high_score');
      localStorage.setItem('cpa_quiz_history', JSON.stringify([]));
    } catch {
      // ignore
    }
    setHistory([]);
    setHighScore(0);
    setConfirmClear(false);
    sound.playTrashBin();
  };

  const totalQuizzes = history.length;
  const avgAccuracy = totalQuizzes > 0
    ? Math.round(history.reduce((sum, h) => sum + (h.accuracy || 0), 0) / totalQuizzes)
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-emerald-950/80 backdrop-blur-sm anim-pop select-none">
      <div className="cartoon-card p-4 sm:p-6 w-full max-w-lg bg-white rounded-3xl border-4 border-emerald-400 text-slate-800 shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-emerald-100 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center text-lg sm:text-xl border-2 border-emerald-300 shadow-xs">
              🧠
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-emerald-950 flex items-center gap-1.5">
                Histori Skor Kuis
              </h2>
              <p className="text-[10px] sm:text-xs text-emerald-700 font-bold">
                Rekor & Catatan Poin Mode Quiz Edukasi Sampah
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center border border-slate-300 shadow-xs cursor-pointer active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* High Score & Statistics Summary Cards */}
        <div className="grid grid-cols-3 gap-2 my-3 shrink-0">
          {/* High Score Card */}
          <div className="bg-gradient-to-tr from-amber-400 to-yellow-300 border-2 border-amber-500 rounded-2xl p-2 sm:p-2.5 text-center shadow-md text-amber-950 anim-glow">
            <div className="flex items-center justify-center gap-1 text-[10px] sm:text-xs font-black mb-0.5">
              <Trophy className="w-3.5 h-3.5 fill-amber-950 text-amber-950" />
              <span>High Score</span>
            </div>
            <span className="text-base sm:text-xl font-black">{highScore} Pts</span>
          </div>

          {/* Total Played */}
          <div className="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-2 sm:p-2.5 text-center shadow-xs">
            <span className="text-[10px] sm:text-xs font-black text-emerald-800 block mb-0.5">Sesi Kuis</span>
            <span className="text-base sm:text-xl font-black text-emerald-950">{totalQuizzes} Kali</span>
          </div>

          {/* Average Accuracy */}
          <div className="bg-teal-50 border-2 border-teal-200 rounded-2xl p-2 sm:p-2.5 text-center shadow-xs">
            <span className="text-[10px] sm:text-xs font-black text-teal-800 block mb-0.5">Rata-rata Akurasi</span>
            <span className="text-base sm:text-xl font-black text-teal-950">{avgAccuracy}%</span>
          </div>
        </div>

        {/* List of History Records */}
        <div className="flex-1 overflow-y-auto pr-1 space-y-2 my-1">
          {history.length === 0 ? (
            <div className="text-center py-8 px-4 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200">
              <div className="text-3xl mb-1">📝</div>
              <p className="text-xs font-black text-slate-700 mb-0.5">Belum Ada Riwayat Kuis</p>
              <p className="text-[10px] text-slate-500 font-bold">
                Mainkan Mode Quiz untuk menguji pengetahuan sampah dan mencetak High Score!
              </p>
            </div>
          ) : (
            history.map((record, index) => (
              <div
                key={record.id || index}
                className="bg-slate-50 hover:bg-emerald-50/70 border-2 border-slate-200 hover:border-emerald-300 rounded-2xl p-2.5 sm:p-3 flex items-center justify-between gap-2 shadow-xs transition-all"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center justify-center font-black text-xs shrink-0">
                    #{history.length - index}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-black text-slate-900 truncate">
                        {record.rankTitle || 'Peserta Kuis'}
                      </span>
                      {record.score >= highScore && highScore > 0 && (
                        <span className="text-[9px] bg-amber-400 text-amber-950 font-black px-1.5 py-0.2 rounded-md shrink-0">
                          🏆 Best
                        </span>
                      )}
                    </div>
                    <span className="text-[9px] text-slate-500 font-bold block truncate">
                      {record.date} • {record.timeSpentSeconds || 0} detik
                    </span>
                  </div>
                </div>

                <div className="flex flex-col items-end shrink-0">
                  <span className="text-xs sm:text-sm font-black text-emerald-700">
                    +{record.score} Poin
                  </span>
                  <span className="text-[10px] font-bold text-slate-600">
                    {record.correctCount}/15 Benar ({record.accuracy}%)
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t-2 border-emerald-100 flex items-center justify-between gap-2 shrink-0">
          {history.length > 0 && !confirmClear && (
            <button
              onClick={() => setConfirmClear(true)}
              className="text-[10px] text-rose-600 hover:text-rose-700 font-bold flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3 h-3" />
              <span>Hapus Riwayat</span>
            </button>
          )}

          {confirmClear && (
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-black text-rose-700">Yakin hapus?</span>
              <button
                onClick={handleClearHistory}
                className="bg-rose-600 text-white font-black text-[10px] px-2 py-0.5 rounded-md cursor-pointer"
              >
                Ya, Hapus
              </button>
              <button
                onClick={() => setConfirmClear(false)}
                className="bg-slate-200 text-slate-700 font-black text-[10px] px-2 py-0.5 rounded-md cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 ml-auto">
            {onPlayQuiz && (
              <button
                onClick={() => {
                  sound.playClick();
                  onPlayQuiz();
                }}
                className="btn-cartoon-yellow py-1.5 px-3 rounded-xl flex items-center gap-1 text-xs font-black uppercase tracking-wider cursor-pointer shadow-sm active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Main Kuis</span>
              </button>
            )}

            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="btn-cartoon-white py-1.5 px-3 rounded-xl text-xs font-black cursor-pointer shadow-xs active:scale-95"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
