import { ChangeEvent, PointerEvent, useRef, useState } from 'react';
import {
  Bookmark,
  Calendar,
  Camera,
  Eye,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  NailFinish,
  NailLength,
  NailShape,
  SHADE_PALETTE,
} from '../data/salonData';

export interface VirtualLookConfig {
  id?: string;
  label: string;
  skinToneHex: string;
  skinToneName: string;
  shape: NailShape;
  length: NailLength;
  finish: NailFinish;
  shadeHex: string;
  shadeName: string;
}

interface VirtualTryOnProps {
  config: VirtualLookConfig;
  onChange: (next: VirtualLookConfig) => void;
  savedLooks: VirtualLookConfig[];
  onSaveLook: (look: VirtualLookConfig) => void;
  onDeleteSavedLook: (id: string) => void;
  onBookCustomLook: (look: VirtualLookConfig) => void;
}

interface FingerSpec {
  id: string;
  cx: number;
  cy: number;
  width: number;
  baseLen: number;
  rot: number;
}

interface ModelPreset {
  id: string;
  name: string;
  hex: string;
  image: string;
  filter: string;
  fingers: FingerSpec[];
}

const FAIR_FINGERS: FingerSpec[] = [
  { id: 'index', cx: 335, cy: 522, width: 53, baseLen: 68, rot: -137 },
  { id: 'middle', cx: 382, cy: 626, width: 57, baseLen: 72, rot: -136 },
  { id: 'ring', cx: 491, cy: 648, width: 52, baseLen: 70, rot: -135 },
  { id: 'pinky', cx: 676, cy: 626, width: 47, baseLen: 64, rot: -132 },
];

const MEDIUM_FINGERS: FingerSpec[] = [
  { id: 'index', cx: 344, cy: 569, width: 52, baseLen: 66, rot: -136 },
  { id: 'middle', cx: 394, cy: 648, width: 57, baseLen: 72, rot: -135 },
  { id: 'ring', cx: 524, cy: 668, width: 53, baseLen: 72, rot: -136 },
  { id: 'pinky', cx: 704, cy: 653, width: 46, baseLen: 64, rot: -137 },
];

const DEEP_FINGERS: FingerSpec[] = [
  { id: 'index', cx: 358, cy: 504, width: 53, baseLen: 66, rot: -135.5 },
  { id: 'middle', cx: 389, cy: 608, width: 57, baseLen: 72, rot: -135 },
  { id: 'ring', cx: 504, cy: 648, width: 54, baseLen: 72, rot: -134 },
  { id: 'pinky', cx: 668, cy: 632, width: 48, baseLen: 65, rot: -134 },
];

const SKIN_MODELS: ModelPreset[] = [
  {
    id: 'porcelain',
    name: 'Porcelain Ivory',
    hex: '#F3D7C8',
    image: '/src/assets/images/model_hand_fair_1796317274539.jpg',
    filter: 'brightness(1.04) saturate(0.88)',
    fingers: FAIR_FINGERS,
  },
  {
    id: 'alabaster',
    name: 'Warm Alabaster',
    hex: '#E6BEA7',
    image: '/src/assets/images/model_hand_fair_1796317274539.jpg',
    filter: 'none',
    fingers: FAIR_FINGERS,
  },
  {
    id: 'olive',
    name: 'Golden Olive',
    hex: '#C99B7B',
    image: '/src/assets/images/model_hand_medium_1796317274069.jpg',
    filter: 'none',
    fingers: MEDIUM_FINGERS,
  },
  {
    id: 'caramel',
    name: 'Rich Caramel',
    hex: '#9D6A4A',
    image: '/src/assets/images/model_hand_medium_1796317274069.jpg',
    filter: 'brightness(0.92) saturate(1.08) contrast(1.04)',
    fingers: MEDIUM_FINGERS,
  },
  {
    id: 'espresso',
    name: 'Deep Espresso',
    hex: '#643E29',
    image: '/src/assets/images/model_hand_deep_1796317273887.jpg',
    filter: 'none',
    fingers: DEEP_FINGERS,
  },
];

const SHAPES: NailShape[] = ['Almond', 'Oval', 'Square', 'Coffin', 'Stiletto'];
const LENGTHS: NailLength[] = ['Short', 'Medium', 'Long'];
const FINISHES: { id: NailFinish; label: string }[] = [
  { id: 'glossy', label: 'Glass Gloss' },
  { id: 'chrome', label: 'Pearl Chrome' },
  { id: 'velvet', label: 'Velvet Cat-Eye' },
  { id: 'french', label: 'Micro-French' },
  { id: 'matte', label: 'Satin Matte' },
];

function buildRealisticNailPath(
  cx: number,
  cy: number,
  width: number,
  baseLen: number,
  shape: NailShape,
  length: NailLength
): { nailPath: string; frenchTipPath: string; tipY: number; h: number } {
  const half = width / 2;
  const lengthMultiplier =
    length === 'Short' ? 1.0 : length === 'Medium' ? 1.36 : 1.72;
  const h = baseLen * lengthMultiplier;
  const topY = cy - h;

  // Natural U-shaped proximal cuticle fold
  const cuticleCurve = `Q ${cx} ${cy + 11} ${cx - half} ${cy - 4}`;

  let nailPath = '';
  let frenchTipPath = '';

  switch (shape) {
    case 'Square': {
      const r = 8;
      nailPath = `M ${cx - half} ${cy - 4}
        L ${cx - half} ${topY + r}
        Q ${cx - half} ${topY} ${cx - half + r} ${topY}
        L ${cx + half - r} ${topY}
        Q ${cx + half} ${topY} ${cx + half} ${topY + r}
        L ${cx + half} ${cy - 4}
        ${cuticleCurve} Z`;

      const tipH = Math.max(11, h * 0.16);
      frenchTipPath = `M ${cx - half} ${topY + tipH}
        L ${cx - half} ${topY + r}
        Q ${cx - half} ${topY} ${cx - half + r} ${topY}
        L ${cx + half - r} ${topY}
        Q ${cx + half} ${topY} ${cx + half} ${topY + r}
        L ${cx + half} ${topY + tipH}
        Q ${cx} ${topY + tipH - 6} ${cx - half} ${topY + tipH} Z`;
      break;
    }
    case 'Oval': {
      nailPath = `M ${cx - half} ${cy - 4}
        L ${cx - half} ${topY + 24}
        C ${cx - half} ${topY + 4}, ${cx - half * 0.56} ${topY - 2}, ${cx} ${topY - 2}
        C ${cx + half * 0.56} ${topY - 2}, ${cx + half} ${topY + 4}, ${cx + half} ${topY + 24}
        L ${cx + half} ${cy - 4}
        ${cuticleCurve} Z`;

      const tipY = topY + Math.max(15, h * 0.22);
      frenchTipPath = `M ${cx - half} ${tipY}
        C ${cx - half} ${topY + 4}, ${cx - half * 0.56} ${topY - 2}, ${cx} ${topY - 2}
        C ${cx + half * 0.56} ${topY - 2}, ${cx + half} ${topY + 4}, ${cx + half} ${tipY}
        Q ${cx} ${tipY - 9} ${cx - half} ${tipY} Z`;
      break;
    }
    case 'Coffin': {
      const tipHalf = half * 0.48;
      nailPath = `M ${cx - half} ${cy - 4}
        C ${cx - half} ${cy - h * 0.25}, ${cx - half * 0.86} ${cy - h * 0.56}, ${cx - tipHalf} ${topY + 3}
        Q ${cx} ${topY - 1} ${cx + tipHalf} ${topY + 3}
        C ${cx + half * 0.86} ${cy - h * 0.56}, ${cx + half} ${cy - h * 0.25}, ${cx + half} ${cy - 4}
        ${cuticleCurve} Z`;

      const tipY = topY + Math.max(13, h * 0.18);
      const midHalf = tipHalf + (half - tipHalf) * 0.25;
      frenchTipPath = `M ${cx - midHalf} ${tipY}
        L ${cx - tipHalf} ${topY + 3}
        Q ${cx} ${topY - 1} ${cx + tipHalf} ${topY + 3}
        L ${cx + midHalf} ${tipY}
        Q ${cx} ${tipY - 6} ${cx - midHalf} ${tipY} Z`;
      break;
    }
    case 'Stiletto': {
      nailPath = `M ${cx - half} ${cy - 4}
        C ${cx - half} ${cy - h * 0.35}, ${cx - half * 0.62} ${topY + h * 0.24}, ${cx} ${topY - 6}
        C ${cx + half * 0.62} ${topY + h * 0.24}, ${cx + half} ${cy - h * 0.35}, ${cx + half} ${cy - 4}
        ${cuticleCurve} Z`;

      const tipY = topY + Math.max(20, h * 0.26);
      const midHalf = half * 0.48;
      frenchTipPath = `M ${cx - midHalf} ${tipY}
        C ${cx - half * 0.34} ${topY + h * 0.16}, ${cx - 3} ${topY + 1}, ${cx} ${topY - 6}
        C ${cx + 3} ${topY + 1}, ${cx + half * 0.34} ${topY + h * 0.16}, ${cx + midHalf} ${tipY}
        Q ${cx} ${tipY - 6} ${cx - midHalf} ${tipY} Z`;
      break;
    }
    case 'Almond':
    default: {
      nailPath = `M ${cx - half} ${cy - 4}
        C ${cx - half} ${cy - h * 0.42}, ${cx - half * 0.74} ${topY + 12}, ${cx} ${topY - 2}
        C ${cx + half * 0.74} ${topY + 12}, ${cx + half} ${cy - h * 0.42}, ${cx + half} ${cy - 4}
        ${cuticleCurve} Z`;

      const tipY = topY + Math.max(18, h * 0.23);
      const midHalf = half * 0.76;
      frenchTipPath = `M ${cx - midHalf} ${tipY}
        C ${cx - half * 0.56} ${topY + 10}, ${cx - half * 0.22} ${topY - 1}, ${cx} ${topY - 2}
        C ${cx + half * 0.22} ${topY - 1}, ${cx + half * 0.56} ${topY + 10}, ${cx + midHalf} ${tipY}
        Q ${cx} ${tipY - 9} ${cx - midHalf} ${tipY} Z`;
      break;
    }
  }

  return { nailPath, frenchTipPath, tipY: topY, h };
}

export function VirtualTryOn({
  config,
  onChange,
  savedLooks,
  onSaveLook,
  onDeleteSavedLook,
  onBookCustomLook,
}: VirtualTryOnProps) {
  const [lightingMode, setLightingMode] = useState<'daylight' | 'candlelight'>('daylight');
  const [showBarePreview, setShowBarePreview] = useState(false);
  const [customHandPhoto, setCustomHandPhoto] = useState<string | null>(null);
  const [customFingers, setCustomFingers] = useState<FingerSpec[]>(FAIR_FINGERS);
  const [draggingFingerId, setDraggingFingerId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const selectedModel =
    SKIN_MODELS.find((m) => m.hex === config.skinToneHex) || SKIN_MODELS[1];

  const activeFingers = customHandPhoto ? customFingers : selectedModel.fingers;

  const handleReset = () => {
    setCustomHandPhoto(null);
    setCustomFingers(FAIR_FINGERS);
    setShowBarePreview(false);
    onChange({
      label: 'Pearl Chrome Almond',
      skinToneHex: SKIN_MODELS[1].hex,
      skinToneName: SKIN_MODELS[1].name,
      shape: 'Almond',
      length: 'Medium',
      finish: 'chrome',
      shadeHex: '#EED9DF',
      shadeName: 'Opal Milk',
    });
  };

  const handleUploadHand = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomHandPhoto(reader.result);
        setShowBarePreview(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePointerMove = (e: PointerEvent<SVGSVGElement>) => {
    if (!draggingFingerId || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1200;
    const y = ((e.clientY - rect.top) / rect.height) * 896;
    setCustomFingers((prev) =>
      prev.map((f) =>
        f.id === draggingFingerId
          ? {
              ...f,
              cx: Math.max(50, Math.min(1150, Math.round(x))),
              cy: Math.max(60, Math.min(840, Math.round(y))),
            }
          : f
      )
    );
  };

  const isLightShade =
    config.shadeHex.toLowerCase() === '#f3e9e2' ||
    config.shadeHex.toLowerCase() === '#e8cfc8' ||
    config.shadeHex.toLowerCase() === '#eed9df';

  const frenchTipColor = isLightShade ? '#FAF7F5' : config.shadeHex;

  const computedFilter = customHandPhoto
    ? lightingMode === 'candlelight'
      ? 'brightness(0.84) contrast(1.05) sepia(0.12)'
      : 'none'
    : [
        selectedModel.filter !== 'none' ? selectedModel.filter : '',
        lightingMode === 'candlelight' ? 'brightness(0.78) contrast(1.06) sepia(0.14)' : '',
      ]
        .filter(Boolean)
        .join(' ') || 'none';

  return (
    <section id="try-on" className="py-16 md:py-24 bg-[#F2EDE6]/70 border-t border-[#E5DEC9]">
      <div className="max-w-[1280px] mx-auto px-5 md:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7A2E3A] mb-2">
              Interactive Shade Studio
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-medium text-[#1C1917] text-balance leading-tight">
              Virtual Nail Try-On Studio
            </h2>
            <p className="mt-3 text-[15px] text-[#57534E] leading-relaxed">
              Preview sculpted shapes, gel shades, and studio finishes on real editorial hand
              models matched to your skin tone—or upload your own hand photo.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium bg-white border border-[#E5DEC9] rounded-lg text-[#1C1917] hover:bg-[#FAF8F5] transition-colors whitespace-nowrap cursor-pointer">
              <Camera className="w-3.5 h-3.5 text-[#7A2E3A]" aria-hidden="true" />
              {customHandPhoto ? 'Change Hand Photo' : 'Upload Your Hand'}
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadHand}
                className="sr-only"
              />
            </label>
            <button
              type="button"
              onClick={() =>
                setLightingMode(lightingMode === 'daylight' ? 'candlelight' : 'daylight')
              }
              className="px-3.5 py-2 min-h-[40px] text-xs font-medium bg-white border border-[#E5DEC9] rounded-lg text-[#1C1917] hover:bg-[#FAF8F5] transition-colors whitespace-nowrap cursor-pointer"
            >
              Lighting: {lightingMode === 'daylight' ? 'Morning Daylight' : 'Evening Studio'}
            </button>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Reset virtual try-on defaults"
              className="p-2.5 min-h-[40px] min-w-[40px] bg-white border border-[#E5DEC9] rounded-lg text-[#57534E] hover:text-[#1C1917] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Studio Split Frame */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left: Real Editorial Model Hand Canvas */}
          <div className="lg:col-span-6 bg-white border border-[#E5DEC9] rounded-2xl overflow-hidden flex flex-col justify-between">
            <div className="px-6 py-4 border-b border-[#F2EDE6] flex items-center justify-between gap-4 bg-[#FAF8F5]">
              <div>
                <p className="text-xs text-[#57534E]">
                  {config.shape} · {config.length} ·{' '}
                  {FINISHES.find((f) => f.id === config.finish)?.label}
                </p>
                <p className="font-serif text-2xl font-medium text-[#1C1917]">
                  {showBarePreview ? 'Natural Bare Nail' : config.shadeName}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowBarePreview(!showBarePreview)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                  showBarePreview
                    ? 'bg-[#7A2E3A] text-white border-[#7A2E3A]'
                    : 'bg-white text-[#1C1917] border-[#E5DEC9] hover:bg-[#F2EDE6]'
                }`}
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                {showBarePreview ? 'Show Styled' : 'Compare Bare'}
              </button>
            </div>

            {/* Editorial Model Photo + Photographic Nail Compositor */}
            <div className="relative w-full aspect-[1200/896] bg-[#EAE2D6] overflow-hidden select-none">
              <img
                src={customHandPhoto || selectedModel.image}
                alt={`${selectedModel.name} hand model preview for virtual nail try-on`}
                referrerPolicy="no-referrer"
                style={{ filter: computedFilter }}
                className="w-full h-full object-cover transition-[filter] duration-200 pointer-events-none"
              />

              {lightingMode === 'candlelight' && (
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle at 46% 58%, transparent 32%, rgba(20, 14, 12, 0.42) 100%)',
                  }}
                />
              )}

              <svg
                ref={svgRef}
                viewBox="0 0 1200 896"
                onPointerMove={handlePointerMove}
                onPointerUp={() => setDraggingFingerId(null)}
                onPointerLeave={() => setDraggingFingerId(null)}
                className="absolute inset-0 w-full h-full"
                role="img"
                aria-label={`Nail preview in ${config.shadeName} ${config.shape} on ${selectedModel.name} model`}
              >
                <defs>
                  {/* Realistic shadow cast onto travertine/linen underneath free edge */}
                  <filter id="model-cast-shadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow
                      dx="3"
                      dy="5"
                      stdDeviation={config.length === 'Short' ? '2.5' : '4.5'}
                      floodColor="#1B130F"
                      floodOpacity={config.length === 'Short' ? '0.24' : '0.38'}
                    />
                  </filter>

                  {/* Soft feathered outer edge so nail melts naturally into skin folds */}
                  <filter id="nail-edge-feather" x="-10%" y="-10%" width="120%" height="120%">
                    <feGaussianBlur stdDeviation="0.9" />
                  </filter>

                  {/* Soft window reflection blur */}
                  <filter id="window-glare-blur" x="-30%" y="-30%" width="160%" height="160%">
                    <feGaussianBlur stdDeviation="2.1" />
                  </filter>

                  {/* Cuticle contact fold shadow */}
                  <filter id="cuticle-fold-blur" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="1.9" />
                  </filter>

                  {/* 3D Cylindrical C-curve across finger width */}
                  <linearGradient id="model-c-curve" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#140C09" stopOpacity="0.34" />
                    <stop offset="22%" stopColor="#140C09" stopOpacity="0.06" />
                    <stop offset="52%" stopColor="#FFFFFF" stopOpacity="0.05" />
                    <stop offset="80%" stopColor="#140C09" stopOpacity="0.08" />
                    <stop offset="100%" stopColor="#140C09" stopOpacity="0.36" />
                  </linearGradient>

                  {/* Cuticle-to-tip dome light falloff */}
                  <linearGradient id="model-dome-depth" x1="0%" y1="100%" x2="0%" y2="0%">
                    <stop offset="0%" stopColor="#140C09" stopOpacity="0.28" />
                    <stop offset="28%" stopColor="#140C09" stopOpacity="0.0" />
                    <stop offset="86%" stopColor="#FFFFFF" stopOpacity="0.06" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.12" />
                  </linearGradient>

                  {/* Pearl Chrome iridescent reflection */}
                  <linearGradient id="model-chrome-pearl" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FFF7FB" stopOpacity="0.68" />
                    <stop offset="36%" stopColor="#F5DCE9" stopOpacity="0.30" />
                    <stop offset="68%" stopColor="#DCEBF6" stopOpacity="0.44" />
                    <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.62" />
                  </linearGradient>

                  {/* Magnetic Velvet Cat-Eye radiant sweep */}
                  <radialGradient id="model-velvet-sweep" cx="46%" cy="48%" r="54%">
                    <stop offset="0%" stopColor="#FFF3E4" stopOpacity="0.52" />
                    <stop offset="44%" stopColor="#FFFFFF" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#0D0706" stopOpacity="0.40" />
                  </radialGradient>

                  {/* Satin Matte micro-grain */}
                  <filter id="model-matte-grain" x="0%" y="0%" width="100%" height="100%">
                    <feTurbulence
                      type="fractalNoise"
                      baseFrequency="0.9"
                      numOctaves="2"
                      result="noise"
                    />
                    <feColorMatrix
                      type="matrix"
                      values="0 0 0 0 1   0 0 0 0 1   0 0 0 0 1  0 0 0 0.055 0"
                    />
                  </filter>
                </defs>

                {!showBarePreview &&
                  activeFingers.map((finger) => {
                    const { nailPath, frenchTipPath, tipY, h } =
                      buildRealisticNailPath(
                        finger.cx,
                        finger.cy,
                        finger.width,
                        finger.baseLen,
                        config.shape,
                        config.length
                      );

                    const baseColor =
                      config.finish === 'french' ? '#F3DAD3' : config.shadeHex;

                    const clipId = `nail-clip-${finger.id}`;

                    return (
                      <g
                        key={finger.id}
                        transform={`rotate(${finger.rot} ${finger.cx} ${finger.cy})`}
                        onPointerDown={(e) => {
                          if (!customHandPhoto) return;
                          e.currentTarget.setPointerCapture(e.pointerId);
                          setDraggingFingerId(finger.id);
                        }}
                        className={customHandPhoto ? 'cursor-grab active:cursor-grabbing' : ''}
                      >
                        <clipPath id={clipId}>
                          <path d={nailPath} />
                        </clipPath>

                        {/* Cast shadow under nail onto travertine / fingertip */}
                        <path
                          d={nailPath}
                          fill="#1B130F"
                          fillOpacity="0.02"
                          filter="url(#model-cast-shadow)"
                        />

                        {/* Base Gel Coat with slight edge feathering */}
                        <path
                          d={nailPath}
                          fill={baseColor}
                          fillOpacity={config.finish === 'french' ? 0.86 : 0.94}
                          filter="url(#nail-edge-feather)"
                        />

                        {/* Crisp Interior Color & Effects clipped cleanly */}
                        <g clipPath={`url(#${clipId})`}>
                          {config.finish === 'french' && (
                            <path d={frenchTipPath} fill={frenchTipColor} />
                          )}

                          {config.finish === 'chrome' && (
                            <path d={nailPath} fill="url(#model-chrome-pearl)" />
                          )}

                          {config.finish === 'velvet' && (
                            <path d={nailPath} fill="url(#model-velvet-sweep)" />
                          )}

                          {/* 3D C-Curve & Dome Lighting */}
                          <path d={nailPath} fill="url(#model-c-curve)" />
                          <path d={nailPath} fill="url(#model-dome-depth)" />

                          {config.finish === 'matte' && (
                            <path
                              d={nailPath}
                              fill="#FFFFFF"
                              fillOpacity="0.06"
                              filter="url(#model-matte-grain)"
                            />
                          )}

                          {/* Soft Photographic Window Reflection (not a hard cartoon line!) */}
                          {config.finish !== 'matte' && (
                            <g filter="url(#window-glare-blur)">
                              <ellipse
                                cx={finger.cx + finger.width * 0.14}
                                cy={tipY + h * 0.48}
                                rx={finger.width * 0.14}
                                ry={h * 0.30}
                                transform={`rotate(-6 ${finger.cx + finger.width * 0.14} ${
                                  tipY + h * 0.48
                                })`}
                                fill="#FFFFFF"
                                fillOpacity={config.finish === 'chrome' ? 0.56 : 0.38}
                              />
                              <ellipse
                                cx={finger.cx + finger.width * 0.16}
                                cy={tipY + h * 0.34}
                                rx={finger.width * 0.06}
                                ry={h * 0.14}
                                fill="#FFFFFF"
                                fillOpacity={config.finish === 'chrome' ? 0.72 : 0.52}
                              />
                            </g>
                          )}
                        </g>

                        {/* Natural Cuticle Fold Occlusion Shadow */}
                        <path
                          d={`M ${finger.cx - finger.width / 2} ${finger.cy - 4} Q ${finger.cx} ${
                            finger.cy + 11
                          } ${finger.cx + finger.width / 2} ${finger.cy - 4}`}
                          stroke="#261714"
                          strokeOpacity="0.46"
                          strokeWidth="3.2"
                          fill="none"
                          filter="url(#cuticle-fold-blur)"
                        />
                      </g>
                    );
                  })}
              </svg>

              {customHandPhoto && !showBarePreview && (
                <div className="absolute bottom-3 left-3 right-3 bg-[#1C1917]/80 text-[#FAF8F5] text-xs px-3.5 py-2 rounded-lg text-center pointer-events-none">
                  Drag any nail directly onto your fingertips to fine-tune placement
                </div>
              )}
            </div>

            <div className="px-6 py-3.5 border-t border-[#F2EDE6] flex items-center justify-between gap-3 bg-[#FAF8F5]">
              <span className="text-xs text-[#57534E]">
                {customHandPhoto ? 'Custom Hand Photo' : `Model Tone: ${selectedModel.name}`}
              </span>
              <span className="text-xs font-mono text-[#57534E]">
                {config.shadeHex.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Right: Customization Controls */}
          <div className="lg:col-span-6 bg-white border border-[#E5DEC9] rounded-2xl p-6 md:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              {/* 1. Skin Tone */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-medium text-[#1C1917]">1. Model Undertone</span>
                  <span className="text-xs text-[#57534E]">
                    {customHandPhoto ? 'Using uploaded photo' : selectedModel.name}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  {SKIN_MODELS.map((tone) => {
                    const active = tone.hex === config.skinToneHex && !customHandPhoto;
                    return (
                      <button
                        key={tone.id}
                        type="button"
                        onClick={() => {
                          setCustomHandPhoto(null);
                          onChange({
                            ...config,
                            skinToneHex: tone.hex,
                            skinToneName: tone.name,
                          });
                        }}
                        aria-label={`Select ${tone.name} hand model`}
                        className={`w-10 h-10 rounded-full transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A2E3A] ${
                          active
                            ? 'ring-2 ring-[#7A2E3A] ring-offset-2 scale-105'
                            : 'hover:scale-105 border border-black/10'
                        }`}
                        style={{ backgroundColor: tone.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* 2. Nail Shape & Length */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <span className="block text-xs font-medium text-[#1C1917] mb-2">
                    2. Nail Silhouette
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {SHAPES.map((shape) => {
                      const active = config.shape === shape;
                      return (
                        <button
                          key={shape}
                          type="button"
                          onClick={() => onChange({ ...config, shape })}
                          className={`px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#1C1917] text-white'
                              : 'bg-[#F2EDE6] text-[#57534E] hover:text-[#1C1917]'
                          }`}
                        >
                          {shape}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-[#1C1917] mb-2">
                    3. Extension Length
                  </span>
                  <div className="flex gap-1.5">
                    {LENGTHS.map((length) => {
                      const active = config.length === length;
                      return (
                        <button
                          key={length}
                          type="button"
                          onClick={() => onChange({ ...config, length })}
                          className={`flex-1 px-3 py-2 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                            active
                              ? 'bg-[#1C1917] text-white'
                              : 'bg-[#F2EDE6] text-[#57534E] hover:text-[#1C1917]'
                          }`}
                        >
                          {length}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* 3. Polish Shade */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-medium text-[#1C1917]">
                    4. Atelier Gel Shade
                  </span>
                  <label className="inline-flex items-center gap-2 text-xs text-[#57534E] cursor-pointer">
                    <span>Custom Hex</span>
                    <input
                      type="color"
                      value={config.shadeHex}
                      onChange={(e) =>
                        onChange({
                          ...config,
                          shadeHex: e.target.value,
                          shadeName: `Custom (${e.target.value.toUpperCase()})`,
                        })
                      }
                      aria-label="Pick custom polish color"
                      className="w-6 h-6 rounded border border-[#E5DEC9] bg-transparent cursor-pointer"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-5 sm:grid-cols-10 gap-2.5">
                  {SHADE_PALETTE.map((shade) => {
                    const active =
                      shade.hex.toLowerCase() === config.shadeHex.toLowerCase();
                    return (
                      <button
                        key={shade.id}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...config,
                            shadeHex: shade.hex,
                            shadeName: shade.name,
                          })
                        }
                        title={shade.name}
                        aria-label={`Select shade ${shade.name}`}
                        className={`h-9 w-full rounded-lg border transition-transform cursor-pointer ${
                          active
                            ? 'ring-2 ring-[#7A2E3A] ring-offset-2 border-black/20 scale-105'
                            : 'border-black/15 hover:scale-105'
                        }`}
                        style={{ backgroundColor: shade.hex }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* 4. Topcoat & Finish */}
              <div>
                <span className="block text-xs font-medium text-[#1C1917] mb-2">
                  5. Surface Finish
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {FINISHES.map((finish) => {
                    const active = config.finish === finish.id;
                    return (
                      <button
                        key={finish.id}
                        type="button"
                        onClick={() => onChange({ ...config, finish: finish.id })}
                        className={`px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#7A2E3A] text-white'
                            : 'bg-[#F2EDE6] text-[#57534E] hover:text-[#1C1917]'
                        }`}
                      >
                        {finish.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Actions & Saved Looks Tray */}
            <div className="pt-5 border-t border-[#E5DEC9] space-y-4">
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  type="button"
                  onClick={() => onSaveLook(config)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] text-xs font-medium bg-[#F2EDE6] text-[#1C1917] rounded-lg hover:bg-[#E7E0D5] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Bookmark className="w-4 h-4" aria-hidden="true" />
                  Save Custom Look
                </button>
                <button
                  type="button"
                  onClick={() => onBookCustomLook(config)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[44px] text-xs font-medium bg-[#7A2E3A] text-white rounded-lg hover:bg-[#61222C] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Calendar className="w-4 h-4" aria-hidden="true" />
                  Book This Custom Look
                </button>
              </div>

              {savedLooks.length > 0 && (
                <div>
                  <p className="text-xs font-medium text-[#57534E] mb-2">
                    Saved Studio Looks ({savedLooks.length})
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {savedLooks.map((item) => (
                      <div
                        key={item.id}
                        className="inline-flex items-center gap-2 bg-[#FAF8F5] border border-[#E5DEC9] rounded-lg px-2.5 py-1.5 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => onChange(item)}
                          className="inline-flex items-center gap-1.5 text-[#1C1917] hover:text-[#7A2E3A] cursor-pointer"
                        >
                          <span
                            className="w-3 h-3 rounded-full border border-black/15"
                            style={{ backgroundColor: item.shadeHex }}
                          />
                          <span className="max-w-[140px] truncate">{item.shadeName}</span>
                          <span className="text-[#57534E]">· {item.shape}</span>
                        </button>
                        {item.id && (
                          <button
                            type="button"
                            onClick={() => onDeleteSavedLook(item.id!)}
                            aria-label={`Remove saved look ${item.shadeName}`}
                            className="text-[#57534E] hover:text-[#7A2E3A] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
