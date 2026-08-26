import { useState } from 'react';
import { InfiniteRunRecord } from '../types';
import { sound } from '../utils/audio';
import {
  getInfiniteHistory,
  clearInfiniteHistory,
  getInfiniteSummaryStats
} from '../data/infiniteHistoryData';
import {
  Zap,
  X,
  Trophy,
  Flame,
  Calendar,
  Sparkles,
  Trash2,
  AlertCircle,
  Play,
  Clock
} from 'lucide-react';

interface InfiniteHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onPlayInfinite?: () => void;
}

export default function InfiniteHistoryModal({
  isOpen,
  onClose,
  onPlayInfinite
}: InfiniteHistoryModalProps) {
  const [history, setHistory] = useState<InfiniteRunRecord[]>(() => getInfiniteHistory());
  const [showConfirmClear, setShowConfirmClear] = useState(false);
  const [clearedToast, setClearedToast] = useState(false);

  if (!isOpen) return null;

  const stats = getInfiniteSummaryStats();

  const handleConfirmClear = () => {
    sound.playTrashBin();
    clearInfiniteHistory();
    setHistory([]);
    setShowConfirmClear(false);
    setClearedToast(true);
    setTimeout(() => setClearedToast(false), 2500);
  };

  const formatDuration = (seconds: number) => {
    if (!seconds || seconds <= 0) return '< 10s';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    if (m > 0) return `${m}m ${s}s`;
    return `${s}s`;
  };

  return (
    <div
      id="infinite-history-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm anim-pop select-none"
    >
      <div className="bg-white rounded-3xl p-4 sm:p-5 w-full max-w-lg shadow-2xl border-4 border-cyan-400 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-slate-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-teal-500 to-cyan-400 text-white flex items-center justify-center border-2 border-white shadow-md">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-800 leading-tight">
                Riwayat Poin Mode Tak Terbatas
              </h2>
              <p className="text-[11px] text-teal-700 font-extrabold">
                Catatan perolehan skor & rekor bermain tanpa batas
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-transform active:scale-90"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Feedback Toast */}
        {clearedToast && (
          <div className="mt-2 p-2 bg-teal-600 text-white text-xs font-bold text-center rounded-xl anim-pop">
            ✓ Riwayat poin mode tak terbatas berhasil dikosongkan!
          </div>
        )}

        {/* Top Summary Stats */}
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2 my-2.5 shrink-0">
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-2 text-center">
            <span className="text-[10px] font-bold text-amber-700 block">Skor Rekor</span>
            <span className="text-xs sm:text-sm font-black text-amber-800 block truncate">
              {stats.highScore > 0 ? stats.highScore.toLocaleString() : '0'}
            </span>
          </div>

          <div className="bg-teal-50 border border-teal-200 rounded-2xl p-2 text-center">
            <span className="text-[10px] font-bold text-teal-700 block">Total Main</span>
            <span className="text-xs sm:text-sm font-black text-teal-900 block">
              {stats.totalRuns}x
            </span>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-2xl p-2 text-center">
            <span className="text-[10px] font-bold text-orange-700 block">Max Combo</span>
            <span className="text-xs sm:text-sm font-black text-orange-800 block">
              {stats.highestCombo > 0 ? `${stats.highestCombo}x` : '0x'}
            </span>
          </div>

          <div className="bg-cyan-50 border border-cyan-200 rounded-2xl p-2 text-center">
            <span className="text-[10px] font-bold text-cyan-700 block">Sampah</span>
            <span className="text-xs sm:text-sm font-black text-cyan-900 block truncate">
              {stats.totalTrash.toLocaleString()}
            </span>
          </div>
        </div>

        {/* Clear Confirmation */}
        {showConfirmClear && (
          <div className="mb-2 p-2.5 bg-rose-50 border-2 border-rose-300 rounded-2xl anim-pop shrink-0">
            <div className="flex items-center gap-2 text-rose-900 text-xs font-black mb-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>Hapus seluruh riwayat poin mode tak terbatas?</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                id="btn-confirm-clear-infinite-history"
                onClick={handleConfirmClear}
                className="flex-1 bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-black py-1.5 px-3 rounded-xl uppercase transition-transform cursor-pointer"
              >
                Ya, Hapus
              </button>
              <button
                onClick={() => {
                  sound.playClick();
                  setShowConfirmClear(false);
                }}
                className="bg-slate-200 hover:bg-slate-300 active:scale-95 text-slate-700 text-xs font-bold py-1.5 px-3 rounded-xl uppercase transition-transform cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        )}

        {/* History List */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1 min-h-[160px]">
          {history.length === 0 ? (
            <div className="text-center py-10 text-slate-400 font-bold text-xs">
              <span className="text-3xl block mb-2">⚡</span>
              Belum ada catatan poin untuk Mode Tak Terbatas.
              <br />
              Mainkan sekarang dan cetak skor tertinggi pertamamu!
            </div>
          ) : (
            history.map((record, index) => {
              const isBest = index === 0 && record.score === stats.highScore && stats.highScore > 0;
              return (
                <div
                  key={record.id || `inf_rec_${index}`}
                  className={`p-3 rounded-2xl border-2 transition-all flex items-center justify-between gap-2 ${
                    isBest
                      ? 'bg-amber-50/90 border-amber-300 shadow-sm'
                      : 'bg-teal-50/50 border-teal-200'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-xs border-2 shrink-0 ${
                        isBest
                          ? 'bg-amber-400 border-white text-amber-950 shadow-xs'
                          : 'bg-teal-200 border-teal-300 text-teal-900'
                      }`}
                    >
                      {isBest ? '👑' : `#${index + 1}`}
                    </div>

                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-sm font-black text-slate-900">
                          {record.score.toLocaleString()} Pts
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-teal-700 text-white truncate max-w-[140px]">
                          {record.tier}
                        </span>
                      </div>

                      <div className="flex items-center gap-2.5 text-[10px] text-slate-500 font-bold mt-1 flex-wrap">
                        <span className="flex items-center gap-0.5">
                          <Calendar className="w-3 h-3 text-slate-400" />
                          {record.date}
                        </span>
                        <span>🧹 {record.trashCollected} Sampah</span>
                        {record.maxCombo > 0 && (
                          <span className="text-orange-600 flex items-center gap-0.5 font-black">
                            <Flame className="w-3 h-3 text-orange-500" />
                            {record.maxCombo}x
                          </span>
                        )}
                        {record.durationSeconds > 0 && (
                          <span className="flex items-center gap-0.5 text-slate-400">
                            <Clock className="w-2.5 h-2.5" />
                            {formatDuration(record.durationSeconds)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Golden Trash caught badge if any */}
                  {record.goldenTrashCount > 0 && (
                    <div className="bg-amber-300 text-amber-950 text-[10px] font-black px-2 py-1 rounded-xl border border-amber-400 flex items-center gap-1 shrink-0">
                      <Sparkles className="w-3 h-3 text-amber-900" />
                      <span>+{record.goldenTrashCount} ✨</span>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Footer Actions */}
        <div className="pt-3 border-t-2 border-slate-100 flex items-center justify-between gap-2 shrink-0 mt-2">
          {history.length > 0 && !showConfirmClear ? (
            <button
              id="btn-trigger-clear-infinite"
              onClick={() => {
                sound.playClick();
                setShowConfirmClear(true);
              }}
              className="text-rose-600 hover:text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 py-1.5 px-2.5 rounded-xl font-black text-[11px] flex items-center gap-1 cursor-pointer transition-all active:scale-95"
              title="Hapus riwayat poin infinite"
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-600" />
              <span>Hapus Riwayat</span>
            </button>
          ) : (
            <div />
          )}

          <div className="flex items-center gap-2 ml-auto">
            {onPlayInfinite && (
              <button
                id="btn-play-infinite-from-history"
                onClick={() => {
                  sound.playClick();
                  onClose();
                  onPlayInfinite();
                }}
                className="btn-cartoon-yellow py-2 px-3 sm:px-4 rounded-xl text-xs font-black flex items-center gap-1.5 cursor-pointer uppercase shadow-xs active:scale-95"
              >
                <Play className="w-3.5 h-3.5 fill-current text-amber-950" />
                <span>Main Sekarang</span>
              </button>
            )}

            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="btn-cartoon-green py-2 px-3 sm:px-4 rounded-xl text-xs font-black uppercase cursor-pointer active:scale-95"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
