import React, { useState } from 'react';
import { sound } from '../utils/audio';
import { RotateCcw, AlertTriangle, X, Check, Trash2, Sparkles, ShieldAlert } from 'lucide-react';

interface ResetAllModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmResetAll: () => void;
}

export default function ResetAllModal({
  isOpen,
  onClose,
  onConfirmResetAll
}: ResetAllModalProps) {
  const [isConfirmed, setIsConfirmed] = useState(false);

  if (!isOpen) return null;

  const handleExecuteReset = () => {
    sound.playTrashBin();
    onConfirmResetAll();
    setIsConfirmed(false);
  };

  return (
    <div
      id="reset-all-modal"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-sm anim-pop select-none"
    >
      <div className="bg-white rounded-3xl p-5 sm:p-6 w-full max-w-md shadow-2xl border-4 border-rose-400 flex flex-col text-slate-800">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-rose-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-rose-100 border-2 border-rose-300 text-rose-600 flex items-center justify-center">
              <RotateCcw className="w-5 h-5 text-rose-600" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-rose-950 leading-tight">
                Reset Total Game
              </h2>
              <p className="text-[11px] text-slate-500 font-bold">
                Mulai permainan kembali dari awal seperti baru
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center cursor-pointer transition-transform active:scale-90"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Warning Body */}
        <div className="my-4 space-y-3">
          <div className="p-3.5 bg-rose-50 border-2 border-rose-200 rounded-2xl flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="text-xs text-rose-900 font-bold leading-relaxed">
              Tindakan ini akan <strong>menghapus semua data</strong> permainan secara permanen:
              <ul className="list-disc list-inside mt-1.5 space-y-0.5 text-[11px] text-rose-800 font-semibold">
                <li>Seluruh Riwayat Petualangan & Rekor Main</li>
                <li>Semua Medali & Pencapaian (Achievements)</li>
                <li>Nyawa Bertahan Hidup (Kembali ke 5 ❤️)</li>
                <li>Progres Sampah Bersih & Level Terbuka</li>
              </ul>
            </div>
          </div>

          <p className="text-xs text-slate-600 font-bold text-center">
            Apakah kamu yakin ingin memulai game ini benar-benar dari awal seperti saat pertama kali dibuka?
          </p>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 border-t-2 border-slate-100 flex flex-col gap-2">
          <button
            id="btn-confirm-reset-all"
            onClick={handleExecuteReset}
            className="w-full bg-rose-600 hover:bg-rose-700 active:scale-95 text-white font-black py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-xs sm:text-sm uppercase tracking-wide shadow-md border-b-4 border-rose-800 cursor-pointer transition-all"
          >
            <Trash2 className="w-4 h-4" />
            <span>Ya, Reset Total Game (Mulai Dari Awal)</span>
          </button>

          <button
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-full bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-black py-2.5 px-4 rounded-xl text-xs uppercase cursor-pointer transition-all text-center"
          >
            Batal
          </button>
        </div>
      </div>
    </div>
  );
}
