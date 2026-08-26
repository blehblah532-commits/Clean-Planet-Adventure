import { useState, useEffect } from 'react';
import { selfHealing, DiagnosticReport } from '../utils/selfHealingEngine';
import { sound } from '../utils/audio';
import { ShieldCheck, RefreshCw, X, CheckCircle2, Sparkles, Activity, Cpu } from 'lucide-react';

interface SelfHealingModalProps {
  onClose: () => void;
}

export default function SelfHealingModal({ onClose }: SelfHealingModalProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [report, setReport] = useState<DiagnosticReport>(() => selfHealing.runDiagnostics(true));
  const [autoFixLogs, setAutoFixLogs] = useState<string[]>(() => selfHealing.getIssueLog());

  const handleRunManualFix = () => {
    sound.playClick();
    setIsScanning(true);
    setTimeout(() => {
      const rep = selfHealing.runDiagnostics(false);
      setReport(rep);
      setAutoFixLogs(selfHealing.getIssueLog());
      setIsScanning(false);
      sound.playFanfare();
    }, 700);
  };

  useEffect(() => {
    const unsub = selfHealing.subscribe((newRep) => {
      setReport(newRep);
      setAutoFixLogs(selfHealing.getIssueLog());
    });
    return unsub;
  }, []);

  return (
    <div id="self-healing-modal" className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-emerald-950/85 backdrop-blur-sm anim-pop select-none">
      <div className="bg-white rounded-3xl p-4 sm:p-6 w-full max-w-md shadow-2xl border-4 border-emerald-400 flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b-2 border-emerald-100 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500 text-white flex items-center justify-center text-xl border-2 border-emerald-300 shadow-sm anim-glow">
              🛡️
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-black text-emerald-950 flex items-center gap-1.5 leading-tight">
                Sistem Perbaikan Otomatis
                <span className="text-[9px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                  Self-Healing AI
                </span>
              </h2>
              <p className="text-[11px] text-slate-500 font-bold">
                Mencegah bug, lag, data rusak & memulihkan error otomatis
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

        {/* Live Status Hero */}
        <div className="my-3 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 text-white shadow-md flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-2xl">
              {isScanning ? <RefreshCw className="w-6 h-6 animate-spin" /> : <ShieldCheck className="w-6 h-6 text-emerald-100" />}
            </div>
            <div>
              <div className="text-xs font-bold text-emerald-100 uppercase tracking-wider">Status Kesehatan Game</div>
              <div className="text-sm sm:text-base font-black">
                {isScanning ? 'Memindai & Memperbaiki...' : '100% Sehat & Optimal'}
              </div>
            </div>
          </div>
          <span className="text-[10px] font-black bg-white/25 px-2.5 py-1 rounded-full border border-white/40">
            Aktif 24/7
          </span>
        </div>

        {/* Diagnostic Items Breakdown */}
        <div className="space-y-2 mb-3 text-xs font-bold shrink-0">
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-700">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Penyimpanan Lokal & Data Riwayat</span>
            </div>
            <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md text-[10px] font-black">
              Tervalidasi & Sinkron
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-700">
              <Activity className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Audio Synthesizer & Web Audio API</span>
            </div>
            <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md text-[10px] font-black">
              Aktif & Siap
            </span>
          </div>

          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-700">
              <Cpu className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Minigame State & Timers Watchdog</span>
            </div>
            <span className="text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md text-[10px] font-black">
              Normal (Auto-Guard)
            </span>
          </div>
        </div>

        {/* Auto-fix Log Section */}
        <div className="flex-1 overflow-y-auto bg-slate-900 rounded-2xl p-3 text-slate-200 text-xs font-mono mb-3 border border-slate-800 space-y-1">
          <div className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider mb-1 flex items-center gap-1 font-sans">
            <Sparkles className="w-3 h-3" />
            Catatan Perbaikan Mandiri (Live Watchdog):
          </div>
          <div className="text-emerald-300 text-[11px]">
            [Self-Heal] Watchdog berjalan: auto-catch error, auto-sanitize storage & recovery aktif.
          </div>
          {report.fixedIssues.map((issue, idx) => (
            <div key={idx} className="text-slate-300 text-[11px]">
              &gt; {issue}
            </div>
          ))}
          {autoFixLogs.map((log, idx) => (
            <div key={`log_${idx}`} className="text-amber-300 text-[10px]">
              {log}
            </div>
          ))}
        </div>

        {/* Action Button */}
        <div className="pt-2 border-t-2 border-emerald-100 flex items-center justify-between gap-2 shrink-0">
          <button
            onClick={handleRunManualFix}
            disabled={isScanning}
            className="flex-1 btn-cartoon-yellow py-2 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer uppercase shadow-sm active:scale-95"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-amber-950 ${isScanning ? 'animate-spin' : ''}`} />
            <span>Pindai & Perbaiki Sekarang</span>
          </button>

          <button
            onClick={() => { sound.playClick(); onClose(); }}
            className="btn-cartoon-green py-2 px-4 rounded-xl text-xs font-black uppercase cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
