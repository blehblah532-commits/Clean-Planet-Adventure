import { Component, ErrorInfo, ReactNode } from 'react';
import { selfHealing } from '../utils/selfHealingEngine';
import { ShieldCheck, RefreshCw, Sparkles, CheckCircle2 } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  errorMessage: string;
  autoRecovered: boolean;
  countdown: number;
}

export default class AutoHealErrorBoundary extends Component<Props, State> {
  private timer: any = null;

  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      errorMessage: '',
      autoRecovered: false,
      countdown: 3
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error?.message || 'Inkonsistensi siklus render terdeteksi',
      autoRecovered: false,
      countdown: 3
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.warn('[Auto-Heal Error Boundary] Caught error:', error, errorInfo);
    selfHealing.handleGlobalError(error);

    // Start auto recovery countdown
    this.timer = setInterval(() => {
      this.setState((prev) => {
        if (prev.countdown <= 1) {
          clearInterval(this.timer);
          this.handleAutoRecover();
          return { ...prev, countdown: 0 };
        }
        return { ...prev, countdown: prev.countdown - 1 };
      });
    }, 1000);
  }

  public componentWillUnmount() {
    if (this.timer) clearInterval(this.timer);
  }

  private handleAutoRecover = () => {
    if (this.timer) clearInterval(this.timer);
    selfHealing.runDiagnostics(true);
    this.setState({
      hasError: false,
      errorMessage: '',
      autoRecovered: true,
      countdown: 3
    });
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/95 text-white select-none anim-pop">
          <div className="bg-slate-900 border-4 border-emerald-400 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl text-center flex flex-col items-center">
            {/* Self-Healing Icon */}
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400 flex items-center justify-center mb-3 anim-glow">
              <ShieldCheck className="w-9 h-9 text-emerald-400" />
            </div>

            <span className="bg-emerald-800 text-emerald-200 text-[11px] font-black tracking-wider uppercase px-3 py-1 rounded-full mb-1.5 border border-emerald-500">
              Sistem Auto-Fix Aktif 🛡️✨
            </span>

            <h2 className="text-xl font-black text-white mb-1">
              Memulihkan Game Otomatis
            </h2>

            <p className="text-xs text-emerald-200 font-bold mb-4 leading-relaxed max-w-xs">
              Terdeteksi anomali render. Sistem perbaikan mandiri telah membersihkan cache dan menstabilkan state game.
            </p>

            {/* Status box */}
            <div className="bg-slate-800 rounded-xl p-3 w-full border border-slate-700 text-left mb-4 text-xs font-bold space-y-1.5">
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Format data lokal diperiksa & disinkronkan</span>
              </div>
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Audio synthesizer dikalibrasi ulang</span>
              </div>
              <div className="flex items-center gap-2 text-amber-300">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Melanjutkan otomatis dalam {this.state.countdown} detik...</span>
              </div>
            </div>

            {/* Manual Quick Recover Button */}
            <button
              onClick={this.handleAutoRecover}
              className="w-full btn-cartoon-yellow py-3 px-4 rounded-2xl flex items-center justify-center gap-2 text-sm font-black uppercase cursor-pointer shadow-lg active:scale-95"
            >
              <RefreshCw className="w-4 h-4 text-amber-950" />
              <span>Pulihkan Sekarang</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
