import React from 'react';

export type Trash3DSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

interface Trash3DProps {
  type?: string;
  emoji?: string;
  name?: string;
  category?: string;
  size?: Trash3DSize;
  className?: string;
  isGolden?: boolean;
  animate?: 'float' | 'spin' | 'wiggle' | 'pulse' | 'none';
  showShadow?: boolean;
}

const SIZE_MAP: Record<Trash3DSize, { width: number; height: number; className: string }> = {
  xs: { width: 28, height: 28, className: 'w-7 h-7' },
  sm: { width: 40, height: 40, className: 'w-10 h-10' },
  md: { width: 56, height: 56, className: 'w-14 h-14' },
  lg: { width: 72, height: 72, className: 'w-18 h-18' },
  xl: { width: 96, height: 96, className: 'w-24 h-24' },
  '2xl': { width: 128, height: 128, className: 'w-32 h-32' },
};

export const Trash3D: React.FC<Trash3DProps> = ({
  type,
  emoji,
  name = '',
  category,
  size = 'md',
  className = '',
  isGolden = false,
  animate = 'none',
  showShadow = true
}) => {
  const sizeConfig = SIZE_MAP[size] || SIZE_MAP.md;
  const normalizedKey = (type || emoji || name || category || '').toLowerCase();

  // Identify model to render
  const render3DModel = () => {
    if (isGolden || normalizedKey.includes('🏆') || normalizedKey.includes('👑') || normalizedKey.includes('emas') || normalizedKey.includes('gold')) {
      return <GoldenRelic3D />;
    }

    if (normalizedKey.includes('🥤') || normalizedKey.includes('gelas') || normalizedKey.includes('cup')) {
      return <PlasticCup3D />;
    }

    if (normalizedKey.includes('🍌') || normalizedKey.includes('pisang') || normalizedKey.includes('banana')) {
      return <BananaPeel3D />;
    }

    if (normalizedKey.includes('🥫') || normalizedKey.includes('kaleng') || normalizedKey.includes('can')) {
      return <SodaCan3D />;
    }

    if (normalizedKey.includes('🧴') || normalizedKey.includes('sampo') || normalizedKey.includes('shampoo') || normalizedKey.includes('botol')) {
      return <ShampooBottle3D />;
    }

    if (normalizedKey.includes('🔋') || normalizedKey.includes('baterai') || normalizedKey.includes('battery')) {
      return <Battery3D />;
    }

    if (normalizedKey.includes('📰') || normalizedKey.includes('koran') || normalizedKey.includes('kertas') || normalizedKey.includes('paper')) {
      return <Newspaper3D />;
    }

    if (normalizedKey.includes('🛍️') || normalizedKey.includes('kresek') || normalizedKey.includes('kantong') || normalizedKey.includes('bag')) {
      return <PlasticBag3D />;
    }

    if (normalizedKey.includes('🍂') || normalizedKey.includes('daun') || normalizedKey.includes('leaf')) {
      return <DryLeaf3D />;
    }

    if (normalizedKey.includes('🥕') || normalizedKey.includes('sayur') || normalizedKey.includes('carrot')) {
      return <Carrot3D />;
    }

    if (normalizedKey.includes('🍎') || normalizedKey.includes('apel') || normalizedKey.includes('apple')) {
      return <AppleCore3D />;
    }

    if (normalizedKey.includes('💊') || normalizedKey.includes('obat') || normalizedKey.includes('pill') || normalizedKey.includes('capsule')) {
      return <PillCapsule3D />;
    }

    if (normalizedKey.includes('🧪') || normalizedKey.includes('kimia') || normalizedKey.includes('chemical') || normalizedKey.includes('b3')) {
      return <ChemicalFlask3D />;
    }

    if (normalizedKey.includes('📦') || normalizedKey.includes('kardus') || normalizedKey.includes('box') || normalizedKey.includes('karton')) {
      return <CardboardBox3D />;
    }

    if (normalizedKey.includes('🧃') || normalizedKey.includes('jus') || normalizedKey.includes('juice') || normalizedKey.includes('susu')) {
      return <JuiceCarton3D />;
    }

    if (normalizedKey.includes('🛢️') || normalizedKey.includes('jeriken') || normalizedKey.includes('drum') || normalizedKey.includes('oil')) {
      return <OilDrum3D />;
    }

    if (normalizedKey.includes('🍟') || normalizedKey.includes('kemasan') || normalizedKey.includes('snack') || normalizedKey.includes('food')) {
      return <SnackPack3D />;
    }

    // Nature Items support
    if (normalizedKey.includes('🌸') || normalizedKey.includes('sakura') || normalizedKey.includes('bunga')) {
      return <CherryBlossom3D />;
    }
    if (normalizedKey.includes('🦋') || normalizedKey.includes('kupu') || normalizedKey.includes('butterfly')) {
      return <Butterfly3D />;
    }
    if (normalizedKey.includes('🐝') || normalizedKey.includes('lebah') || normalizedKey.includes('bee')) {
      return <HoneyBee3D />;
    }
    if (normalizedKey.includes('🐢') || normalizedKey.includes('penyu') || normalizedKey.includes('turtle')) {
      return <SeaTurtle3D />;
    }
    if (normalizedKey.includes('🐟') || normalizedKey.includes('ikan') || normalizedKey.includes('fish')) {
      return <Fish3D />;
    }
    if (normalizedKey.includes('🌿') || normalizedKey.includes('🌱') || normalizedKey.includes('tunas') || normalizedKey.includes('sprout')) {
      return <Sprout3D />;
    }
    if (normalizedKey.includes('💧') || normalizedKey.includes('air') || normalizedKey.includes('water')) {
      return <WaterDrop3D />;
    }

    // Fallback Generic 3D Waste Container
    return <GenericTrash3D emoji={emoji || '🗑️'} />;
  };

  const animClass =
    animate === 'float'
      ? 'anim-float'
      : animate === 'spin'
      ? 'anim-spin-earth'
      : animate === 'wiggle'
      ? 'anim-jelly'
      : animate === 'pulse'
      ? 'anim-glow'
      : '';

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center select-none ${sizeConfig.className} ${animClass} ${className}`}
      style={{ perspective: 600 }}
    >
      <div className="w-full h-full relative flex items-center justify-center transform-gpu transition-transform duration-200">
        {render3DModel()}
      </div>

      {showShadow && (
        <div
          className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-4/5 h-2 bg-slate-950/25 rounded-full filter blur-[2px] pointer-events-none transform -rotate-1"
          style={{ transform: 'translateX(-50%) scaleY(0.4)' }}
        />
      )}
    </div>
  );
};

/* =========================================================================
   INDIVIDUAL 3D VECTOR PROCEDURAL MODELS (Rich, Glossy, Dimensional)
   ========================================================================= */

// 1. 3D Plastic Cup with Translucent Straw and Bevel Rim
const PlasticCup3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]">
    <defs>
      <linearGradient id="cupBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#67e8f9" stopOpacity="0.85" />
        <stop offset="25%" stopColor="#a5f3fc" stopOpacity="0.95" />
        <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#0284c7" stopOpacity="0.85" />
      </linearGradient>
      <linearGradient id="cupLiquidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fb923c" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#ea580c" stopOpacity="0.95" />
      </linearGradient>
      <linearGradient id="cupLidGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="50%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
      <linearGradient id="strawGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f43f5e" />
        <stop offset="40%" stopColor="#fda4af" />
        <stop offset="70%" stopColor="#f43f5e" />
        <stop offset="100%" stopColor="#9f1239" />
      </linearGradient>
    </defs>

    {/* Bendy 3D Straw */}
    <path
      d="M 52 40 L 62 16 L 76 10"
      stroke="url(#strawGrad)"
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <path
      d="M 54 39 L 63 17 L 75 11"
      stroke="#ffffff"
      strokeWidth="1.5"
      strokeLinecap="round"
      fill="none"
      opacity="0.8"
    />

    {/* 3D Tapered Cup Body */}
    <polygon points="26,38 74,38 66,90 34,90" fill="url(#cupBodyGrad)" />

    {/* Liquid inside */}
    <polygon points="29,55 71,55 65,88 35,88" fill="url(#cupLiquidGrad)" opacity="0.85" />
    <ellipse cx="50" cy="55" rx="21" ry="4" fill="#fdba74" />

    {/* Ice Cubes inside */}
    <rect x="42" y="60" width="10" height="10" rx="2" fill="#ffffff" opacity="0.6" transform="rotate(15 47 65)" />
    <rect x="52" y="68" width="8" height="8" rx="2" fill="#ffffff" opacity="0.5" transform="rotate(-20 56 72)" />

    {/* Specular 3D Plastic Gloss Stripe */}
    <polygon points="32,40 38,40 44,88 38,88" fill="#ffffff" opacity="0.5" />
    <polygon points="40,40 43,40 47,88 44,88" fill="#ffffff" opacity="0.25" />

    {/* Bottom Rounded Rim */}
    <ellipse cx="50" cy="90" rx="16" ry="3.5" fill="#0369a1" />

    {/* 3D Top Rim & Domed Lid */}
    <ellipse cx="50" cy="38" rx="24" ry="7" fill="url(#cupLidGrad)" />
    <ellipse cx="50" cy="37" rx="21" ry="5.5" fill="#f8fafc" />
    <ellipse cx="50" cy="36" rx="16" ry="4" fill="#cbd5e1" />
    <ellipse cx="50" cy="36" rx="4" ry="2" fill="#334155" />
  </svg>
);

// 2. 3D Curved Banana Peel with Dynamic Shadows and Ambient Occlusion
const BananaPeel3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]">
    <defs>
      <linearGradient id="bananaMain" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="40%" stopColor="#facc15" />
        <stop offset="85%" stopColor="#ca8a04" />
        <stop offset="100%" stopColor="#713f12" />
      </linearGradient>
      <linearGradient id="bananaInside" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fefce8" />
        <stop offset="100%" stopColor="#fef08a" />
      </linearGradient>
      <linearGradient id="bananaStem" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#4d7c0f" />
        <stop offset="50%" stopColor="#84cc16" />
        <stop offset="100%" stopColor="#3f6212" />
      </linearGradient>
    </defs>

    {/* Stem top */}
    <path d="M 47 22 L 53 22 L 51 32 L 49 32 Z" fill="url(#bananaStem)" />
    <ellipse cx="50" cy="22" rx="3" ry="1.5" fill="#365314" />

    {/* Back peel */}
    <path
      d="M 50 32 Q 55 50 78 48 Q 65 65 50 68 Z"
      fill="#a16207"
      opacity="0.8"
    />

    {/* Left Curling Peel */}
    <path
      d="M 50 32 Q 32 45 14 62 Q 28 68 45 60 Q 49 48 50 32 Z"
      fill="url(#bananaMain)"
    />
    <path
      d="M 48 34 Q 34 46 18 61"
      stroke="#fef9c3"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
    />

    {/* Right Curling Peel */}
    <path
      d="M 50 32 Q 68 42 86 64 Q 72 70 54 60 Q 51 48 50 32 Z"
      fill="url(#bananaMain)"
    />
    <path
      d="M 52 34 Q 66 44 82 63"
      stroke="#fef9c3"
      strokeWidth="2.5"
      strokeLinecap="round"
      fill="none"
    />

    {/* Front Center Drooping Peel */}
    <path
      d="M 46 33 Q 40 60 48 88 Q 58 88 54 60 Q 52 45 46 33 Z"
      fill="url(#bananaMain)"
    />

    {/* Inner White Core View */}
    <ellipse cx="50" cy="36" rx="5" ry="3.5" fill="url(#bananaInside)" />

    {/* Realistic Brown Spots */}
    <ellipse cx="36" cy="52" rx="2" ry="1" fill="#713f12" opacity="0.6" />
    <ellipse cx="64" cy="54" rx="2" ry="1.2" fill="#713f12" opacity="0.6" />
    <ellipse cx="50" cy="74" rx="1.5" ry="2" fill="#713f12" opacity="0.7" />
  </svg>
);

// 3. 3D Soda/Beverage Can with Metallic Sheen and Pull Tab
const SodaCan3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.3)]">
    <defs>
      <linearGradient id="canMetalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="30%" stopColor="#ffffff" />
        <stop offset="70%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#64748b" />
      </linearGradient>
      <linearGradient id="canBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#dc2626" />
        <stop offset="25%" stopColor="#f87171" />
        <stop offset="60%" stopColor="#ef4444" />
        <stop offset="85%" stopColor="#b91c1c" />
        <stop offset="100%" stopColor="#7f1d1d" />
      </linearGradient>
      <linearGradient id="canGoldLogo" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#eab308" />
      </linearGradient>
    </defs>

    {/* Can Main Cylinder */}
    <rect x="28" y="28" width="44" height="54" rx="4" fill="url(#canBodyGrad)" />

    {/* Can Aluminum Top Rim Bevel */}
    <ellipse cx="50" cy="28" rx="22" ry="7" fill="url(#canMetalGrad)" />
    <ellipse cx="50" cy="27" rx="19" ry="5.5" fill="#cbd5e1" />
    <ellipse cx="50" cy="26.5" rx="17" ry="4.5" fill="#94a3b8" />

    {/* Metallic Pull Tab */}
    <ellipse cx="50" cy="26" rx="5" ry="2.5" fill="#f8fafc" stroke="#475569" strokeWidth="0.8" />
    <circle cx="53" cy="26" r="1.5" fill="#334155" />

    {/* 3D Specular Light Streak on Can */}
    <rect x="35" y="28" width="5" height="54" fill="#ffffff" opacity="0.45" />
    <rect x="42" y="28" width="2" height="54" fill="#ffffff" opacity="0.2" />

    {/* Graphic Emblem on Can */}
    <circle cx="50" cy="55" r="13" fill="url(#canGoldLogo)" />
    <path d="M 44 55 Q 50 47 56 55 Q 50 63 44 55 Z" fill="#b91c1c" />
    <text x="50" y="58" fontSize="8" fontWeight="bold" textAnchor="middle" fill="#ffffff" fontFamily="sans-serif">
      ECO
    </text>

    {/* Bottom Rim */}
    <ellipse cx="50" cy="82" rx="22" ry="6" fill="#475569" opacity="0.7" />
    <ellipse cx="50" cy="80" rx="20" ry="4.5" fill="url(#canMetalGrad)" />
  </svg>
);

// 4. 3D Shampoo/HDPE Bottle with Ergonomic Body & Dispenser Pump
const ShampooBottle3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]">
    <defs>
      <linearGradient id="shampooBodyGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#0284c7" />
        <stop offset="25%" stopColor="#38bdf8" />
        <stop offset="60%" stopColor="#0ea5e9" />
        <stop offset="85%" stopColor="#0369a1" />
        <stop offset="100%" stopColor="#075985" />
      </linearGradient>
      <linearGradient id="pumpGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="50%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
    </defs>

    {/* Dispenser Pump Nozzle */}
    <path d="M 48 10 L 62 10 L 62 14 L 54 15 L 54 22 L 46 22 L 46 15 L 40 14 Z" fill="url(#pumpGrad)" />
    <rect x="45" y="20" width="10" height="6" rx="1.5" fill="#64748b" />

    {/* 3D Bottle Neck & Shoulders */}
    <path
      d="M 43 26 Q 43 28 32 36 Q 30 40 30 50 L 30 80 Q 30 88 50 88 Q 70 88 70 80 L 70 50 Q 70 40 68 36 Q 57 28 57 26 Z"
      fill="url(#shampooBodyGrad)"
    />

    {/* 3D Specular Curvature Light Bar */}
    <path
      d="M 37 38 Q 36 45 36 78 Q 40 78 40 40 Z"
      fill="#ffffff"
      opacity="0.45"
    />

    {/* Product Label */}
    <rect x="36" y="48" width="28" height="24" rx="4" fill="#ffffff" opacity="0.92" />
    <circle cx="50" cy="56" r="4" fill="#0284c7" />
    <rect x="42" y="63" width="16" height="2.5" rx="1" fill="#0284c7" />
    <rect x="45" y="67" width="10" height="1.5" rx="0.75" fill="#94a3b8" />

    {/* Base shadow bevel */}
    <ellipse cx="50" cy="86" rx="18" ry="3.5" fill="#0369a1" />
  </svg>
);

// 5. 3D B3 Heavy Duty Battery with Metallic Cylinder & Voltage Hazard Glow
const Battery3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.3)]">
    <defs>
      <linearGradient id="batMetalGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#94a3b8" />
        <stop offset="30%" stopColor="#f8fafc" />
        <stop offset="70%" stopColor="#cbd5e1" />
        <stop offset="100%" stopColor="#475569" />
      </linearGradient>
      <linearGradient id="batBodyDark" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#1e293b" />
        <stop offset="30%" stopColor="#475569" />
        <stop offset="70%" stopColor="#1e293b" />
        <stop offset="100%" stopColor="#0f172a" />
      </linearGradient>
      <linearGradient id="batHazardGold" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#ca8a04" />
        <stop offset="35%" stopColor="#fde047" />
        <stop offset="70%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#854d0e" />
      </linearGradient>
    </defs>

    {/* Positive Cathode Nipple (+) */}
    <rect x="44" y="14" width="12" height="6" rx="2" fill="url(#batMetalGrad)" />
    <ellipse cx="50" cy="14" rx="6" ry="2" fill="#f8fafc" />

    {/* Main Cylinder Top Gold Cap */}
    <rect x="30" y="20" width="40" height="18" fill="url(#batHazardGold)" />
    <ellipse cx="50" cy="20" rx="20" ry="6" fill="url(#batMetalGrad)" />
    <ellipse cx="50" cy="19.5" rx="17" ry="4.5" fill="#f1f5f9" />

    {/* Main Cylinder Black Body */}
    <rect x="30" y="38" width="40" height="44" rx="2" fill="url(#batBodyDark)" />

    {/* Specular 3D Reflection Streak */}
    <rect x="36" y="20" width="4" height="62" fill="#ffffff" opacity="0.35" />

    {/* Hazard B3 Emblem & Lightning Symbol */}
    <polygon points="50,44 44,57 49,57 47,68 56,54 51,54" fill="#fbbf24" stroke="#d97706" strokeWidth="0.5" />
    <text x="50" y="76" fontSize="6" fontWeight="bold" textAnchor="middle" fill="#ef4444" fontFamily="sans-serif">
      B3 TOXIC
    </text>

    {/* Bottom Rim */}
    <ellipse cx="50" cy="82" rx="20" ry="5.5" fill="#0f172a" />
    <ellipse cx="50" cy="80" rx="19" ry="4" fill="url(#batMetalGrad)" />
  </svg>
);

// 6. 3D Folded Newspaper & Recycled Paper Stack
const Newspaper3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.22)]">
    <defs>
      <linearGradient id="paperGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="60%" stopColor="#f1f5f9" />
        <stop offset="100%" stopColor="#cbd5e1" />
      </linearGradient>
      <linearGradient id="paperGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
    </defs>

    {/* Bottom Layer Paper */}
    <polygon points="22,34 76,24 82,76 28,86" fill="url(#paperGrad2)" />

    {/* Top Layer Folded Newspaper */}
    <polygon points="18,28 72,18 78,70 24,80" fill="url(#paperGrad1)" />

    {/* Newspaper Headline */}
    <rect x="26" y="28" width="40" height="5" rx="1" fill="#1e293b" transform="rotate(-7 26 28)" />
    
    {/* Photo Box */}
    <rect x="27" y="38" width="16" height="14" rx="1" fill="#94a3b8" transform="rotate(-7 27 38)" />
    
    {/* Article Column Lines */}
    <rect x="46" y="36" width="22" height="2" rx="0.5" fill="#475569" transform="rotate(-7 46 36)" />
    <rect x="45" y="40" width="22" height="2" rx="0.5" fill="#475569" transform="rotate(-7 45 40)" />
    <rect x="44" y="44" width="22" height="2" rx="0.5" fill="#475569" transform="rotate(-7 44 44)" />
    
    <rect x="25" y="56" width="42" height="2" rx="0.5" fill="#64748b" transform="rotate(-7 25 56)" />
    <rect x="24" y="60" width="42" height="2" rx="0.5" fill="#64748b" transform="rotate(-7 24 60)" />
    <rect x="23" y="64" width="30" height="2" rx="0.5" fill="#64748b" transform="rotate(-7 23 64)" />

    {/* 3D Fold Crease Highlight */}
    <line x1="18" y1="28" x2="24" y2="80" stroke="#ffffff" strokeWidth="2" />
    <line x1="72" y1="18" x2="78" y2="70" stroke="#94a3b8" strokeWidth="1.5" />
  </svg>
);

// 7. 3D Translucent Wrinkled Plastic Shopping Bag
const PlasticBag3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.22)]">
    <defs>
      <linearGradient id="bagGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f8fafc" stopOpacity="0.95" />
        <stop offset="40%" stopColor="#cbd5e1" stopOpacity="0.85" />
        <stop offset="80%" stopColor="#94a3b8" stopOpacity="0.9" />
        <stop offset="100%" stopColor="#64748b" stopOpacity="0.95" />
      </linearGradient>
    </defs>

    {/* Bag Handles */}
    <path
      d="M 32 18 Q 32 34 38 40 L 44 40 Q 40 30 40 18 Q 36 12 32 18 Z"
      fill="url(#bagGrad)"
    />
    <path
      d="M 68 18 Q 68 34 62 40 L 56 40 Q 60 30 60 18 Q 64 12 68 18 Z"
      fill="url(#bagGrad)"
    />

    {/* Main Puffy Bag Body */}
    <path
      d="M 28 40 Q 20 55 24 78 Q 28 88 50 88 Q 72 88 76 78 Q 80 55 72 40 Q 62 44 50 40 Q 38 44 28 40 Z"
      fill="url(#bagGrad)"
    />

    {/* Volumetric Wrinkles and Plastic Fold Highlights */}
    <path d="M 30 50 Q 42 62 50 58 Q 60 62 70 48" stroke="#ffffff" strokeWidth="2.5" fill="none" opacity="0.75" />
    <path d="M 32 68 Q 48 78 68 66" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.6" />
    <path d="M 46 44 L 54 84" stroke="#475569" strokeWidth="1.5" fill="none" opacity="0.3" />

    {/* Recycle logo faint print */}
    <circle cx="50" cy="65" r="8" fill="#10b981" opacity="0.5" />
    <text x="50" y="68" fontSize="7" fontWeight="black" textAnchor="middle" fill="#ffffff">
      ♻
    </text>
  </svg>
);

// 8. 3D Dry Autumn Leaf with Raised Veins
const DryLeaf3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]">
    <defs>
      <linearGradient id="leafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fdba74" />
        <stop offset="40%" stopColor="#f97316" />
        <stop offset="80%" stopColor="#c2410c" />
        <stop offset="100%" stopColor="#7c2d12" />
      </linearGradient>
    </defs>

    {/* Stem */}
    <path d="M 18 82 Q 35 65 50 50" stroke="#7c2d12" strokeWidth="4" strokeLinecap="round" fill="none" />

    {/* Curved 3D Leaf Body */}
    <path
      d="M 50 16 Q 82 24 84 56 Q 72 78 46 72 Q 22 66 26 40 Q 32 18 50 16 Z"
      fill="url(#leafGrad)"
    />

    {/* Raised Main Center Vein */}
    <path d="M 32 70 Q 52 52 74 24" stroke="#ffedd5" strokeWidth="2.5" fill="none" />

    {/* Lateral Veins */}
    <path d="M 45 56 Q 60 58 72 48" stroke="#ffedd5" strokeWidth="1.5" fill="none" opacity="0.8" />
    <path d="M 55 45 Q 70 42 78 34" stroke="#ffedd5" strokeWidth="1.5" fill="none" opacity="0.8" />
    <path d="M 40 60 Q 32 48 30 38" stroke="#7c2d12" strokeWidth="1.5" fill="none" opacity="0.6" />
    <path d="M 48 50 Q 42 38 42 26" stroke="#7c2d12" strokeWidth="1.5" fill="none" opacity="0.6" />

    {/* Edge Curvature Highlight */}
    <path d="M 50 18 Q 80 26 80 54" stroke="#ffffff" strokeWidth="2" fill="none" opacity="0.5" />
  </svg>
);

// 9. 3D Organic Carrot / Vegetable Scrap
const Carrot3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]">
    <defs>
      <linearGradient id="carrotBody" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fdba74" />
        <stop offset="30%" stopColor="#f97316" />
        <stop offset="70%" stopColor="#ea580c" />
        <stop offset="100%" stopColor="#9a3412" />
      </linearGradient>
      <linearGradient id="carrotLeaf" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#4ade80" />
        <stop offset="100%" stopColor="#15803d" />
      </linearGradient>
    </defs>

    {/* Green Fronds */}
    <path d="M 64 28 Q 72 12 84 10 Q 74 22 68 30 Z" fill="url(#carrotLeaf)" />
    <path d="M 62 26 Q 78 18 82 28 Q 70 30 64 32 Z" fill="url(#carrotLeaf)" />
    <path d="M 60 28 Q 66 10 70 8 Q 64 20 62 28 Z" fill="#22c55e" />

    {/* Tapered 3D Carrot Body */}
    <path
      d="M 62 30 Q 68 36 60 42 L 24 84 Q 18 88 18 82 L 50 26 Q 58 24 62 30 Z"
      fill="url(#carrotBody)"
    />

    {/* Embossed Ridges */}
    <path d="M 52 38 Q 56 42 60 40" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M 42 48 Q 46 54 50 50" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />
    <path d="M 32 60 Q 36 66 40 62" stroke="#7c2d12" strokeWidth="2" strokeLinecap="round" fill="none" />

    {/* Specular Highlight Streak */}
    <path d="M 52 30 L 24 76" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.45" />
  </svg>
);

// 10. 3D Apple Core / Fruit Scrap
const AppleCore3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]">
    <defs>
      <linearGradient id="appleSkin" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#f87171" />
        <stop offset="40%" stopColor="#ef4444" />
        <stop offset="100%" stopColor="#991b1b" />
      </linearGradient>
      <linearGradient id="appleFlesh" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#fefce8" />
        <stop offset="100%" stopColor="#fef08a" />
      </linearGradient>
    </defs>

    {/* Stem & Leaf */}
    <path d="M 50 18 Q 54 10 60 8" stroke="#78350f" strokeWidth="3" strokeLinecap="round" fill="none" />
    <ellipse cx="64" cy="14" rx="6" ry="3" fill="#22c55e" transform="rotate(-20 64 14)" />

    {/* Top Apple Cap */}
    <ellipse cx="50" cy="28" rx="20" ry="8" fill="url(#appleSkin)" />

    {/* Inner Core Flesh */}
    <path
      d="M 38 32 Q 44 50 44 70 L 56 70 Q 56 50 62 32 Z"
      fill="url(#appleFlesh)"
    />

    {/* Seeds */}
    <ellipse cx="48" cy="48" rx="2" ry="3.5" fill="#451a03" transform="rotate(15 48 48)" />
    <ellipse cx="52" cy="54" rx="2" ry="3.5" fill="#451a03" transform="rotate(-15 52 54)" />

    {/* Bottom Apple Base */}
    <ellipse cx="50" cy="74" rx="18" ry="8" fill="url(#appleSkin)" />
  </svg>
);

// 11. 3D Pill Capsule with Dual-Tone & Specular Blister Highlight
const PillCapsule3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.3)]">
    <defs>
      <linearGradient id="pillRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#f87171" />
        <stop offset="50%" stopColor="#ef4444" />
        <stop offset="100%" stopColor="#991b1b" />
      </linearGradient>
      <linearGradient id="pillWhite" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="50%" stopColor="#e2e8f0" />
        <stop offset="100%" stopColor="#94a3b8" />
      </linearGradient>
    </defs>

    <g transform="rotate(35 50 50)">
      {/* Left Cap (Red) */}
      <path d="M 24 50 C 24 38 34 38 46 38 L 46 62 C 34 62 24 62 24 50 Z" fill="url(#pillRed)" />

      {/* Right Cap (White) */}
      <path d="M 76 50 C 76 38 66 38 46 38 L 46 62 C 66 62 76 62 76 50 Z" fill="url(#pillWhite)" />

      {/* Center Seam Ring */}
      <rect x="44.5" y="37.5" width="3" height="25" rx="1" fill="#475569" opacity="0.4" />

      {/* 3D Cylindrical Reflection Streak */}
      <rect x="28" y="42" width="44" height="4" rx="2" fill="#ffffff" opacity="0.65" />
    </g>
  </svg>
);

// 12. 3D Chemical Toxic Flask with Bubbling Neon Liquid (B3)
const ChemicalFlask3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_12px_rgba(34,197,94,0.4)]">
    <defs>
      <linearGradient id="flaskGlass" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#ffffff" stopOpacity="0.8" />
        <stop offset="30%" stopColor="#93c5fd" stopOpacity="0.3" />
        <stop offset="70%" stopColor="#60a5fa" stopOpacity="0.4" />
        <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0.8" />
      </linearGradient>
      <linearGradient id="toxicLiquid" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#86efac" />
        <stop offset="40%" stopColor="#22c55e" />
        <stop offset="100%" stopColor="#15803d" />
      </linearGradient>
    </defs>

    {/* Flask Lip & Neck */}
    <rect x="42" y="16" width="16" height="5" rx="2" fill="#cbd5e1" stroke="#475569" strokeWidth="1" />
    <rect x="45" y="20" width="10" height="20" fill="url(#flaskGlass)" />

    {/* Conical Flask Body */}
    <polygon points="45,40 55,40 78,80 22,80" fill="url(#flaskGlass)" stroke="#64748b" strokeWidth="1.5" />

    {/* Neon Toxic Fluid Inside */}
    <polygon points="34,60 66,60 76,78 24,78" fill="url(#toxicLiquid)" />
    <ellipse cx="50" cy="60" rx="16" ry="3.5" fill="#bbf7d0" />

    {/* Bubbles in liquid */}
    <circle cx="44" cy="70" r="3" fill="#ffffff" opacity="0.8" />
    <circle cx="56" cy="66" r="2.5" fill="#ffffff" opacity="0.8" />
    <circle cx="50" cy="74" r="1.5" fill="#ffffff" opacity="0.9" />

    {/* Specular Reflection Streak */}
    <polygon points="26,76 46,42 49,42 32,76" fill="#ffffff" opacity="0.5" />

    {/* Hazard Skull Badge */}
    <text x="50" y="74" fontSize="9" fontWeight="bold" textAnchor="middle" fill="#052e16">
      ☠
    </text>
  </svg>
);

// 13. 3D Isometric Cardboard Box
const CardboardBox3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]">
    <defs>
      <linearGradient id="boxTop" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
      <linearGradient id="boxLeft" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#b45309" />
        <stop offset="100%" stopColor="#78350f" />
      </linearGradient>
      <linearGradient id="boxRight" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#d97706" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
    </defs>

    {/* Isometric Top Face */}
    <polygon points="50,18 82,34 50,50 18,34" fill="url(#boxTop)" />

    {/* Isometric Left Face */}
    <polygon points="18,34 50,50 50,84 18,68" fill="url(#boxLeft)" />

    {/* Isometric Right Face */}
    <polygon points="50,50 82,34 82,68 50,84" fill="url(#boxRight)" />

    {/* Sealing Tape */}
    <polygon points="46,18 54,18 54,50 46,50" fill="#78350f" opacity="0.6" />
    <polygon points="48,50 52,50 52,84 48,84" fill="#78350f" opacity="0.8" />

    {/* Fragile Glass / Recycle Icon Print */}
    <text x="66" y="62" fontSize="9" fontWeight="bold" textAnchor="middle" fill="#451a03" transform="skewY(-15)">
      ♻
    </text>
  </svg>
);

// 14. 3D Juice / Milk Carton Brick
const JuiceCarton3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]">
    <defs>
      <linearGradient id="cartonFront" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
      <linearGradient id="cartonSide" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#0369a1" />
        <stop offset="100%" stopColor="#075985" />
      </linearGradient>
    </defs>

    {/* Top Gable Peak */}
    <polygon points="40,16 60,16 54,26 34,26" fill="#f8fafc" />
    <polygon points="60,16 76,22 70,32 54,26" fill="#cbd5e1" />

    {/* Front Face */}
    <polygon points="34,26 54,26 54,82 34,82" fill="url(#cartonFront)" />

    {/* Side Face */}
    <polygon points="54,26 70,32 70,88 54,82" fill="url(#cartonSide)" />

    {/* Straw / Spout */}
    <ellipse cx="44" cy="24" rx="3" ry="2" fill="#ef4444" />
    <path d="M 44 24 L 40 10" stroke="#f87171" strokeWidth="2.5" strokeLinecap="round" />

    {/* Milk Splash Graphic */}
    <circle cx="44" cy="54" r="6" fill="#ffffff" />
    <text x="44" y="57" fontSize="5" fontWeight="bold" textAnchor="middle" fill="#0284c7">
      MILK
    </text>
  </svg>
);

// 15. 3D Heavy Steel Industrial Oil Drum
const OilDrum3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.3)]">
    <defs>
      <linearGradient id="drumMetal" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#475569" />
        <stop offset="30%" stopColor="#94a3b8" />
        <stop offset="70%" stopColor="#475569" />
        <stop offset="100%" stopColor="#1e293b" />
      </linearGradient>
    </defs>

    {/* Drum Body */}
    <rect x="28" y="24" width="44" height="60" rx="4" fill="url(#drumMetal)" />

    {/* Top Rim */}
    <ellipse cx="50" cy="24" rx="22" ry="7" fill="#cbd5e1" />
    <ellipse cx="50" cy="23" rx="19" ry="5.5" fill="#475569" />
    <ellipse cx="58" cy="22" rx="3" ry="1.5" fill="#f8fafc" />

    {/* Structural Ribs */}
    <ellipse cx="50" cy="44" rx="22" ry="5" fill="none" stroke="#1e293b" strokeWidth="2.5" />
    <ellipse cx="50" cy="64" rx="22" ry="5" fill="none" stroke="#1e293b" strokeWidth="2.5" />

    {/* Hazard Biohazard Print */}
    <circle cx="50" cy="54" r="8" fill="#eab308" />
    <text x="50" y="57" fontSize="8" fontWeight="bold" textAnchor="middle" fill="#000000">
      ☣
    </text>
  </svg>
);

// 16. 3D French Fries / Snack Container
const SnackPack3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_10px_rgba(0,0,0,0.25)]">
    <defs>
      <linearGradient id="fryBox" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#dc2626" />
        <stop offset="40%" stopColor="#ef4444" />
        <stop offset="100%" stopColor="#991b1b" />
      </linearGradient>
      <linearGradient id="fryGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="100%" stopColor="#ca8a04" />
      </linearGradient>
    </defs>

    {/* Golden Fries Protruding */}
    <rect x="36" y="16" width="5" height="34" rx="1" fill="url(#fryGold)" transform="rotate(-10 38 20)" />
    <rect x="44" y="12" width="6" height="38" rx="1" fill="url(#fryGold)" />
    <rect x="52" y="14" width="5" height="36" rx="1" fill="url(#fryGold)" transform="rotate(8 54 20)" />
    <rect x="60" y="20" width="5" height="28" rx="1" fill="url(#fryGold)" transform="rotate(15 62 25)" />

    {/* Red Box Container */}
    <path
      d="M 28 44 Q 50 52 72 44 L 66 84 Q 50 88 34 84 Z"
      fill="url(#fryBox)"
    />

    {/* Golden Logo */}
    <circle cx="50" cy="64" r="8" fill="#fde047" />
    <path d="M 46 68 Q 48 58 50 64 Q 52 58 54 68 Z" fill="#dc2626" />
  </svg>
);

// 17. 3D Legendary Golden Relic / Trophy (1% Spawn)
const GoldenRelic3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_0_16px_rgba(251,191,36,0.9)]">
    <defs>
      <linearGradient id="gold24k" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="20%" stopColor="#fef08a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="85%" stopColor="#b45309" />
        <stop offset="100%" stopColor="#78350f" />
      </linearGradient>
      <radialGradient id="sparkleAura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#fde047" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#d97706" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Radiating Sparkle Background */}
    <circle cx="50" cy="50" r="42" fill="url(#sparkleAura)" className="animate-pulse" />

    {/* Trophy Cup Body */}
    <path
      d="M 32 24 L 68 24 Q 68 54 50 62 Q 32 54 32 24 Z"
      fill="url(#gold24k)"
      stroke="#fef08a"
      strokeWidth="1.5"
    />

    {/* Trophy Handles */}
    <path d="M 32 28 Q 18 36 32 48" stroke="url(#gold24k)" strokeWidth="4" fill="none" strokeLinecap="round" />
    <path d="M 68 28 Q 82 36 68 48" stroke="url(#gold24k)" strokeWidth="4" fill="none" strokeLinecap="round" />

    {/* Trophy Stem & Pedestal Base */}
    <rect x="46" y="62" width="8" height="12" fill="url(#gold24k)" />
    <polygon points="34,84 66,84 62,74 38,74" fill="url(#gold24k)" stroke="#78350f" strokeWidth="1" />

    {/* Specular White Shimmer Stars */}
    <polygon points="50,20 53,28 61,31 53,34 50,42 47,34 39,31 47,28" fill="#ffffff" />
    <polygon points="62,45 64,49 68,50 64,51 62,55 60,51 56,50 60,49" fill="#ffffff" />
  </svg>
);

// Nature 3D Models
const CherryBlossom3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_4px_8px_rgba(244,63,94,0.3)]">
    <defs>
      <linearGradient id="blossomGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fdf2f8" />
        <stop offset="60%" stopColor="#f472b6" />
        <stop offset="100%" stopColor="#db2777" />
      </linearGradient>
    </defs>
    {[0, 72, 144, 216, 288].map((angle, i) => (
      <path
        key={i}
        d="M 50 50 Q 38 20 50 14 Q 62 20 50 50 Z"
        fill="url(#blossomGrad)"
        transform={`rotate(${angle} 50 50)`}
      />
    ))}
    <circle cx="50" cy="50" r="7" fill="#fde047" stroke="#f59e0b" strokeWidth="1" />
  </svg>
);

const Butterfly3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_4px_8px_rgba(59,130,246,0.3)]">
    <defs>
      <linearGradient id="wingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#67e8f9" />
        <stop offset="60%" stopColor="#3b82f6" />
        <stop offset="100%" stopColor="#1d4ed8" />
      </linearGradient>
    </defs>
    {/* Left Wings */}
    <path d="M 50 50 Q 20 20 18 42 Q 22 62 50 56 Z" fill="url(#wingGrad)" />
    <path d="M 50 56 Q 26 62 28 78 Q 44 84 50 64 Z" fill="url(#wingGrad)" opacity="0.9" />

    {/* Right Wings */}
    <path d="M 50 50 Q 80 20 82 42 Q 78 62 50 56 Z" fill="url(#wingGrad)" />
    <path d="M 50 56 Q 74 62 72 78 Q 56 84 50 64 Z" fill="url(#wingGrad)" opacity="0.9" />

    {/* Body & Antenna */}
    <ellipse cx="50" cy="56" rx="3" ry="16" fill="#0f172a" />
    <path d="M 49 42 Q 44 32 40 30" stroke="#0f172a" strokeWidth="1.5" fill="none" />
    <path d="M 51 42 Q 56 32 60 30" stroke="#0f172a" strokeWidth="1.5" fill="none" />
  </svg>
);

const HoneyBee3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_4px_8px_rgba(234,179,8,0.3)]">
    {/* Wings */}
    <ellipse cx="44" cy="36" rx="8" ry="16" fill="#e0f2fe" opacity="0.8" transform="rotate(-30 44 36)" stroke="#93c5fd" />
    <ellipse cx="56" cy="36" rx="8" ry="16" fill="#e0f2fe" opacity="0.8" transform="rotate(30 56 36)" stroke="#93c5fd" />

    {/* Striped Body */}
    <ellipse cx="50" cy="56" rx="16" ry="22" fill="#eab308" />
    <path d="M 36 50 Q 50 56 64 50" stroke="#0f172a" strokeWidth="4" fill="none" />
    <path d="M 35 60 Q 50 66 65 60" stroke="#0f172a" strokeWidth="4" fill="none" />
    <path d="M 38 70 Q 50 76 62 70" stroke="#0f172a" strokeWidth="3" fill="none" />

    {/* Eyes */}
    <circle cx="45" cy="40" r="2.5" fill="#0f172a" />
    <circle cx="55" cy="40" r="2.5" fill="#0f172a" />
  </svg>
);

const SeaTurtle3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_4px_8px_rgba(16,185,129,0.3)]">
    {/* Flippers */}
    <ellipse cx="30" cy="38" rx="8" ry="14" fill="#059669" transform="rotate(-40 30 38)" />
    <ellipse cx="70" cy="38" rx="8" ry="14" fill="#059669" transform="rotate(40 70 38)" />
    <ellipse cx="34" cy="72" rx="6" ry="10" fill="#059669" transform="rotate(-30 34 72)" />
    <ellipse cx="66" cy="72" rx="6" ry="10" fill="#059669" transform="rotate(30 66 72)" />

    {/* Head */}
    <ellipse cx="50" cy="24" rx="8" ry="10" fill="#10b981" />

    {/* 3D Shell */}
    <ellipse cx="50" cy="54" rx="20" ry="24" fill="#047857" stroke="#34d399" strokeWidth="2" />
    <polygon points="50,42 58,48 58,60 50,66 42,60 42,48" fill="#065f46" stroke="#6ee7b7" strokeWidth="1.5" />
  </svg>
);

const Fish3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_4px_8px_rgba(14,165,233,0.3)]">
    <defs>
      <linearGradient id="fishGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="#f59e0b" />
        <stop offset="50%" stopColor="#fbbf24" />
        <stop offset="100%" stopColor="#f97316" />
      </linearGradient>
    </defs>
    {/* Tail fin */}
    <polygon points="76,32 94,18 86,50 94,82 76,68" fill="#f97316" />

    {/* Body */}
    <ellipse cx="48" cy="50" rx="30" ry="20" fill="url(#fishGrad)" />

    {/* Eye */}
    <circle cx="32" cy="45" r="4" fill="#ffffff" />
    <circle cx="30" cy="45" r="2" fill="#0f172a" />
  </svg>
);

const Sprout3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_4px_8px_rgba(34,197,94,0.3)]">
    <path d="M 50 84 Q 50 50 44 42" stroke="#15803d" strokeWidth="4" strokeLinecap="round" fill="none" />
    <path d="M 44 42 Q 22 34 26 18 Q 44 24 44 42 Z" fill="#4ade80" stroke="#16a34a" strokeWidth="1" />
    <path d="M 48 46 Q 74 38 70 22 Q 52 28 48 46 Z" fill="#22c55e" stroke="#15803d" strokeWidth="1" />
  </svg>
);

const WaterDrop3D: React.FC = () => (
  <svg viewBox="0 0 100 100" className="w-full h-full filter drop-shadow-[0_6px_12px_rgba(56,189,248,0.4)]">
    <defs>
      <linearGradient id="dropGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#e0f2fe" />
        <stop offset="40%" stopColor="#38bdf8" />
        <stop offset="100%" stopColor="#0284c7" />
      </linearGradient>
    </defs>
    <path d="M 50 18 C 50 18 24 52 24 68 C 24 82 36 90 50 90 C 64 90 76 82 76 68 C 76 52 50 18 50 18 Z" fill="url(#dropGrad)" />
    <ellipse cx="40" cy="62" rx="4" ry="8" fill="#ffffff" opacity="0.75" transform="rotate(-25 40 62)" />
  </svg>
);

const GenericTrash3D: React.FC<{ emoji: string }> = ({ emoji }) => (
  <div className="w-full h-full rounded-2xl bg-gradient-to-tr from-slate-200 via-white to-slate-100 border-2 border-slate-300 shadow-md flex items-center justify-center text-3xl">
    {emoji}
  </div>
);

export default Trash3D;

