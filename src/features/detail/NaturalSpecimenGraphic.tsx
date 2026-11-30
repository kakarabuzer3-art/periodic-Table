import type { ElementSpecimen } from '../../domain/elementSpecimens.ts'
import type { ElementRecord } from '../../domain/schema.ts'

interface Props {
  element: ElementRecord
  specimen: ElementSpecimen
  size?: 'normal' | 'compact' | 'large'
  simulatedPhase?: 'Solid' | 'Liquid' | 'Gas' | 'Unknown'
  tempK?: number
}

/**
 * High-fidelity visual component rendering authentic physical states of chemical elements:
 * - Raw natural nuggets & jagged mineral rocks (Gold, Carbon anthracite, Silver dendrites, Sulfur)
 * - Pooling liquid metal droplets with surface tension & chrome specular sheen (Mercury, Gallium)
 * - Sealed liquid ampoules with fuming vapors (Bromine)
 * - Luminous gas discharge tubes with authentic spectral plasma emission (Helium, Neon, Argon, Hydrogen)
 * - Submerged alkali metal chunks in protective mineral oil (Sodium, Potassium)
 * - Pure crystalline metal nodes & refined crystals (Iron, Titanium, Bismuth)
 * - Particle accelerator target chambers for transuranics (Oganesson, Californium)
 */
export function NaturalSpecimenGraphic({
  element: e,
  specimen,
  size = 'normal',
  simulatedPhase,
  tempK,
}: Props) {
  const { colors, specimenType } = specimen
  const z = e.number
  const effectivePhase = (simulatedPhase ? simulatedPhase.toLowerCase() : (e.phase ?? 'solid').toLowerCase())
  const isMolten = simulatedPhase === 'Liquid' && tempK !== undefined && tempK >= 700

  // Dimensions based on size prop
  const isCompact = size === 'compact'
  const isLarge = size === 'large'
  const svgWidth = isCompact ? 160 : isLarge ? 260 : 210
  const svgHeight = isCompact ? 110 : isLarge ? 170 : 140

  // 1. LIQUID METAL DROPLET (Mercury, Gallium, or melted metals via temperature simulation)
  if (
    effectivePhase === 'liquid' ||
    z === 80 ||
    z === 31 ||
    specimenType === 'liquid-droplet'
  ) {
    if (z === 35 && !simulatedPhase) {
      // Bromine ampoule handled below
    } else {
      const liquidPrimary = isMolten ? '#f97316' : colors.primary || '#94a3b8'
      const liquidSecondary = isMolten ? '#fef08a' : colors.secondary || '#f1f5f9'
      const liquidShadow = isMolten ? '#7c2d12' : colors.shadow || '#334155'

      return (
        <div
          className="relative flex w-full flex-col items-center justify-center overflow-hidden text-center"
          aria-label={`Liquid droplet specimen of ${e.name}`}
        >
          <svg
            viewBox="0 0 240 160"
            width={svgWidth}
            height={svgHeight}
            className="max-w-full h-auto drop-shadow-2xl transition-transform duration-300 hover:scale-105"
            role="img"
            aria-hidden="true"
          >
            <defs>
              {/* Molten thermal radiant glow if high temperature */}
              {isMolten && (
                <radialGradient id={`molten-heat-${z}`} cx="50%" cy="50%" r="50%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8" />
                  <stop offset="50%" stopColor="#ea580c" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                </radialGradient>
              )}

              {/* Mirror pooling liquid metal gradient */}
              <radialGradient id={`hg-grad-${z}`} cx="45%" cy="35%" r="65%">
                <stop offset="0%" stopColor={isMolten ? '#ffffff' : '#ffffff'} />
                <stop offset="25%" stopColor={liquidSecondary} />
                <stop offset="60%" stopColor={liquidPrimary} />
                <stop offset="85%" stopColor={liquidShadow} />
                <stop offset="100%" stopColor="#0f172a" />
              </radialGradient>

              {/* Specular highlight glint */}
              <linearGradient id={`hg-sheen-${z}`} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
                <stop offset="40%" stopColor="#ffffff" stopOpacity="0.4" />
                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
              </linearGradient>

              {/* Shadow beneath liquid droplet */}
              <radialGradient id={`hg-shadow-${z}`} cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#000000" stopOpacity="0.8" />
                <stop offset="70%" stopColor="#000000" stopOpacity="0.3" />
                <stop offset="100%" stopColor="transparent" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Thermal heat aura if molten */}
            {isMolten && (
              <ellipse cx="120" cy="85" rx="105" ry="48" fill={`url(#molten-heat-${z})`} />
            )}

            {/* Liquid droplet pooling shadow */}
            <ellipse cx="120" cy="128" rx="95" ry="24" fill={`url(#hg-shadow-${z})`} />

            {/* Organic pooling droplet contour with surface tension lobes (Like User Image 2) */}
            <path
              d="M 52,90 C 35,70 42,42 70,36 C 105,30 118,48 145,44 C 180,39 210,56 205,85 C 200,114 165,124 130,121 C 95,118 68,110 52,90 Z"
              fill={`url(#hg-grad-${z})`}
              stroke={isMolten ? '#fbbf24' : '#e2e8f0'}
              strokeWidth="1.5"
              strokeOpacity="0.8"
            />

            {/* Secondary smaller mercury bead droplet */}
            <ellipse
              cx="205"
              cy="115"
              rx="14"
              ry="11"
              fill={`url(#hg-grad-${z})`}
              stroke={isMolten ? '#fbbf24' : '#cbd5e1'}
              strokeWidth="1"
            />
            <ellipse cx="202" cy="112" rx="5" ry="3" fill="#ffffff" opacity="0.8" />

            {/* Third tiny satellite droplet */}
            <circle
              cx="38"
              cy="98"
              r="6"
              fill={`url(#hg-grad-${z})`}
              stroke={isMolten ? '#fbbf24' : '#cbd5e1'}
              strokeWidth="0.8"
            />
            <circle cx="36" cy="96" r="2" fill="#ffffff" opacity="0.85" />

            {/* Convex curvature specular sheen reflection */}
            <path
              d="M 68,48 C 95,40 120,54 150,50 C 172,47 185,58 180,72 C 160,56 128,52 95,54 C 78,55 70,52 68,48 Z"
              fill={`url(#hg-sheen-${z})`}
            />

            {/* Bright pin-point specular glints */}
            <ellipse cx="78" cy="46" rx="8" ry="4" fill="#ffffff" transform="rotate(-15 78 46)" />
            <ellipse cx="162" cy="55" rx="12" ry="5" fill="#ffffff" transform="rotate(10 162 55)" />
          </svg>
          <span className="mt-1 text-[0.7rem] font-semibold tracking-wider text-muted uppercase">
            {isMolten ? 'Molten Liquid Phase · High Incandescent Heat' : 'Cohesive Liquid Bead · Surface Tension'}
          </span>
        </div>
      )
    }
  }

  // 2. FUMING LIQUID AMPOULE (Bromine Z=35)
  if (z === 35 || specimenType === 'liquid-ampoule') {
    return (
      <div className="relative flex w-full flex-col items-center justify-center overflow-hidden text-center" aria-label={`Fuming liquid ampoule of ${e.name}`}>
        <svg
          viewBox="0 0 240 160"
          width={svgWidth}
          height={svgHeight}
          className="max-w-full h-auto drop-shadow-2xl transition-transform duration-300 hover:scale-105"
          role="img"
          aria-hidden="true"
        >
          <defs>
            {/* Dark red-brown liquid bromine */}
            <linearGradient id={`br-liquid-${z}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#7f1d1d" />
              <stop offset="40%" stopColor="#450a0a" />
              <stop offset="100%" stopColor="#1c0505" />
            </linearGradient>
            {/* Dense red-orange bromine vapor */}
            <radialGradient id={`br-vapor-${z}`} cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#ea580c" stopOpacity="0.85" />
              <stop offset="70%" stopColor="#b45309" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#78350f" stopOpacity="0.1" />
            </radialGradient>
            {/* Glass reflection */}
            <linearGradient id={`glass-glare-${z}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.5" />
              <stop offset="15%" stopColor="#ffffff" stopOpacity="0.1" />
              <stop offset="85%" stopColor="#ffffff" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0.4" />
            </linearGradient>
          </defs>

          {/* Ampoule glass body */}
          <path
            d="M 120,15 C 114,15 110,22 110,32 L 110,48 C 88,58 75,78 75,102 C 75,128 95,145 120,145 C 145,145 165,128 165,102 C 165,78 152,58 130,48 L 130,32 C 130,22 126,15 120,15 Z"
            fill="#090d14"
            stroke="#94a3b8"
            strokeWidth="2"
          />

          {/* Fuming orange vapor in upper bulb */}
          <path
            d="M 112,48 C 88,58 77,75 77,100 L 163,100 C 163,75 152,58 128,48 Z"
            fill={`url(#br-vapor-${z})`}
          />

          {/* Dark red-brown pooling liquid in bottom bulb */}
          <path
            d="M 77,100 C 77,126 96,143 120,143 C 144,143 163,126 163,100 Z"
            fill={`url(#br-liquid-${z})`}
          />
          {/* Liquid meniscus curve */}
          <ellipse cx="120" cy="100" rx="43" ry="5" fill="#991b1b" stroke="#ef4444" strokeWidth="0.8" />

          {/* Glass glare highlight */}
          <path
            d="M 85,95 C 83,115 95,135 115,140 C 95,136 86,120 87,95 Z"
            fill="#ffffff"
            opacity="0.35"
          />
          <path
            d="M 115,22 L 115,45"
            stroke="#ffffff"
            strokeWidth="1.5"
            opacity="0.6"
          />
        </svg>
        <span className="mt-1 text-[0.7rem] font-semibold tracking-wider text-muted uppercase">
          Sealed Borosilicate Ampoule &middot; Heavy Fuming Vapor
        </span>
      </div>
    )
  }

  // 3. GAS DISCHARGE PLASMA TUBE (Noble gases, H, N, O, halogens, or vaporized elements)
  if (effectivePhase === 'gas' || specimenType === 'gas-discharge') {
    // Authentic gas emission glow colors
    const gasGlows: Record<number, { core: string; glow: string; label: string }> = {
      1: { core: '#f472b6', glow: '#ec4899', label: 'Hydrogen Pink-Violet Balmer Glow' },
      2: { core: '#fed7aa', glow: '#f97316', label: 'Helium Peach-Pink Glow' },
      7: { core: '#c084fc', glow: '#7c3aed', label: 'Nitrogen Purple Glow' },
      8: { core: '#bae6fd', glow: '#0284c7', label: 'Oxygen Pale Sky Glow' },
      9: { core: '#fef08a', glow: '#84cc16', label: 'Fluorine Pale Greenish Gas' },
      10: { core: '#ffedd5', glow: '#ef4444', label: 'Neon Iconic Crimson-Orange Glow' },
      17: { core: '#d9f99d', glow: '#65a30d', label: 'Chlorine Chartreuse Gas' },
      18: { core: '#e9d5ff', glow: '#9333ea', label: 'Argon Violet-Lavender Glow' },
      36: { core: '#f3e8ff', glow: '#a855f7', label: 'Krypton Brilliant White-Violet' },
      54: { core: '#cffafe', glow: '#06b6d4', label: 'Xenon Electric Cyan-Blue Glow' },
      86: { core: '#a7f3d0', glow: '#059669', label: 'Radon Radioactive Glow' },
    }
    const currentGas = gasGlows[z] ?? { core: colors.primary, glow: colors.glow ?? colors.primary, label: 'Gas Discharge Glow' }

    return (
      <div className="relative flex w-full flex-col items-center justify-center overflow-hidden text-center" aria-label={`Gas discharge tube of ${e.name}`}>
        <svg
          viewBox="0 0 240 160"
          width={svgWidth}
          height={svgHeight}
          className="max-w-full h-auto drop-shadow-2xl transition-transform duration-300 hover:scale-105"
          role="img"
          aria-hidden="true"
        >
          <defs>
            {/* Intense plasma discharge core */}
            <linearGradient id={`plasma-grad-${z}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={currentGas.glow} stopOpacity="0.4" />
              <stop offset="35%" stopColor={currentGas.core} stopOpacity="0.95" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="65%" stopColor={currentGas.core} stopOpacity="0.95" />
              <stop offset="100%" stopColor={currentGas.glow} stopOpacity="0.4" />
            </linearGradient>

            {/* Radial glow aura */}
            <radialGradient id={`plasma-aura-${z}`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={currentGas.glow} stopOpacity="0.75" />
              <stop offset="60%" stopColor={currentGas.glow} stopOpacity="0.25" />
              <stop offset="100%" stopColor="transparent" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Atmospheric plasma emission glow aura */}
          <ellipse cx="120" cy="80" rx="95" ry="42" fill={`url(#plasma-aura-${z})`} />

          {/* Glass discharge tube body */}
          <rect
            x="30"
            y="62"
            width="180"
            height="36"
            rx="18"
            fill="#090d14"
            fillOpacity="0.85"
            stroke="#94a3b8"
            strokeWidth="2"
          />

          {/* Left & Right tungsten electrode pins */}
          <rect x="22" y="74" width="16" height="12" rx="2" fill="#64748b" stroke="#334155" strokeWidth="1" />
          <rect x="202" y="74" width="16" height="12" rx="2" fill="#64748b" stroke="#334155" strokeWidth="1" />

          {/* Luminous plasma central discharge beam */}
          <rect
            x="40"
            y="72"
            width="160"
            height="16"
            rx="8"
            fill={`url(#plasma-grad-${z})`}
            filter="drop-shadow(0 0 8px currentColor)"
            style={{ color: currentGas.glow }}
          />

          {/* Ultra-hot central white spark stream */}
          <line x1="48" y1="80" x2="192" y2="80" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.95" />

          {/* Glass tube reflections */}
          <rect x="42" y="65" width="156" height="4" rx="2" fill="#ffffff" opacity="0.45" />
          <rect x="42" y="91" width="156" height="2" rx="1" fill="#ffffff" opacity="0.2" />
        </svg>
        <span className="mt-1 text-[0.7rem] font-semibold tracking-wider text-muted uppercase">
          {currentGas.label}
        </span>
      </div>
    )
  }

  // 4. NATURAL RAW NUGGET & JAGGED MINERAL CHUNK
  // Specifically crafted for Carbon (Anthracite Rock, Image 1), Gold (Raw Nugget, Image 3), Silver, Copper, Sulfur, Silicon, etc.
  const isGold = z === 79
  const isCarbon = z === 6
  const isSulfur = z === 16
  const isBismuth = z === 83
  const isSilver = z === 47
  const isCopper = z === 29

  // Distinctive natural mineral silhouettes & facet networks
  return (
    <div
      className="relative flex w-full flex-col items-center justify-center overflow-hidden text-center"
      aria-label={`Natural physical specimen of ${e.name}`}
    >
      <svg
        viewBox="0 0 240 160"
        width={svgWidth}
        height={svgHeight}
        className="max-w-full h-auto drop-shadow-2xl transition-transform duration-300 hover:scale-105"
        role="img"
        aria-hidden="true"
      >
        <defs>
          {/* Natural rock & mineral multi-stop texture gradients */}
          <linearGradient id={`rock-base-${z}`} x1="15%" y1="10%" x2="85%" y2="90%">
            <stop offset="0%" stopColor={colors.secondary || '#f8fafc'} />
            <stop offset="35%" stopColor={colors.primary || '#cbd5e1'} />
            <stop offset="70%" stopColor={colors.shadow || '#475569'} />
            <stop offset="100%" stopColor="#090d14" />
          </linearGradient>

          {/* Darker mineral shadow for crevices and depth */}
          <linearGradient id={`rock-crevice-${z}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#0f172a" stopOpacity="0.2" />
          </linearGradient>

          {/* Specular mineral crest highlight */}
          <linearGradient id={`rock-glint-${z}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </linearGradient>

          {/* Ground contact shadow */}
          <radialGradient id={`rock-ground-${z}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.75" />
            <stop offset="70%" stopColor="#000000" stopOpacity="0.25" />
            <stop offset="100%" stopColor="transparent" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Ambient ground shadow */}
        <ellipse cx="120" cy="138" rx="88" ry="18" fill={`url(#rock-ground-${z})`} />

        {isCarbon ? (
          /* CARBON (Z=6): Raw Anthracite Chunk with sharp rock fractures (Image 1) */
          <g>
            {/* Primary rugged anthracite rock silhouette */}
            <polygon
              points="60,115 45,78 68,45 105,32 152,38 188,62 195,98 172,128 120,135 75,130"
              fill="#1e293b"
              stroke="#475569"
              strokeWidth="1.8"
            />

            {/* Fractured mineral facet 1 (top-left) */}
            <polygon points="68,45 105,32 122,65 78,72" fill="#334155" />
            {/* Mineral crest ridge 2 */}
            <polygon points="105,32 152,38 142,82 122,65" fill="#475569" />
            {/* Steeper fracture slope 3 (top-right) */}
            <polygon points="152,38 188,62 165,95 142,82" fill="#1e293b" />
            {/* Center lustrous cleavage plane */}
            <polygon points="78,72 122,65 135,108 85,112" fill="#0f172a" />
            {/* Right dark shadow facet */}
            <polygon points="142,82 165,95 195,98 172,128 135,108" fill="#090d14" />
            {/* Bottom fractured base */}
            <polygon points="60,115 78,72 85,112 120,135 75,130" fill="#1e293b" />

            {/* Sharp crystalline specular crest lines */}
            <polyline points="105,32 122,65 142,82 165,95" stroke="#94a3b8" strokeWidth="1.2" fill="none" opacity="0.8" />
            <polyline points="122,65 135,108 120,135" stroke="#94a3b8" strokeWidth="1" fill="none" opacity="0.6" />
            <line x1="68" y1="45" x2="78" y2="72" stroke="#cbd5e1" strokeWidth="1" opacity="0.75" />
          </g>
        ) : isGold ? (
          /* GOLD (Z=79): Rugged Natural Gold Nugget with organic crevices (Image 3) */
          <g>
            {/* Ambient golden aura */}
            <circle cx="120" cy="85" r="70" fill="url(#rock-ground-79)" opacity="0.4" />

            {/* Organic bumpy gold nugget silhouette (Like User Image 3) */}
            <path
              d="M 68,122 C 45,105 48,72 65,52 C 85,32 115,28 142,35 C 168,42 195,65 190,95 C 185,125 158,135 125,134 C 95,133 78,130 68,122 Z"
              fill="url(#rock-base-79)"
              stroke="#fef08a"
              strokeWidth="2"
            />

            {/* Natural mineral pits & bumpy nugget crevices */}
            <path d="M 85,55 Q 110,65 125,50 Q 140,75 160,70" stroke="#713f12" strokeWidth="3" fill="none" opacity="0.8" />
            <path d="M 75,82 Q 105,95 130,85 Q 155,105 175,98" stroke="#854d0e" strokeWidth="2.5" fill="none" opacity="0.7" />
            <path d="M 95,110 Q 120,122 145,112" stroke="#713f12" strokeWidth="2" fill="none" opacity="0.75" />

            {/* Bumpy gold crest highlights (24K radiant sheen) */}
            <ellipse cx="108" cy="46" rx="14" ry="7" fill="#ffffff" opacity="0.65" transform="rotate(-12 108 46)" />
            <ellipse cx="148" cy="62" rx="18" ry="8" fill="#ffffff" opacity="0.55" transform="rotate(15 148 62)" />
            <ellipse cx="88" cy="74" rx="12" ry="6" fill="#fef08a" opacity="0.6" transform="rotate(-20 88 74)" />
            <ellipse cx="138" cy="98" rx="16" ry="7" fill="#fef08a" opacity="0.5" />

            {/* Sparkling pinpoint mineral glitter glints */}
            <circle cx="102" cy="42" r="2.5" fill="#ffffff" />
            <circle cx="156" cy="58" r="2" fill="#ffffff" />
            <circle cx="78" cy="68" r="2" fill="#ffffff" />
          </g>
        ) : isBismuth ? (
          /* BISMUTH (Z=83): Stepped Rainbow Hopper Crystals */
          <g>
            <rect x="75" y="45" width="90" height="90" fill="#0284c7" stroke="#38bdf8" strokeWidth="2" />
            <rect x="85" y="55" width="70" height="70" fill="#eab308" stroke="#fde047" strokeWidth="2" />
            <rect x="95" y="65" width="50" height="50" fill="#ec4899" stroke="#f472b6" strokeWidth="2" />
            <rect x="105" y="75" width="30" height="30" fill="#a855f7" stroke="#c084fc" strokeWidth="2" />
            <rect x="113" y="83" width="14" height="14" fill="#10b981" stroke="#34d399" strokeWidth="2" />
          </g>
        ) : isCopper ? (
          /* COPPER (Z=29): Branching Salmon-Red Dendritic Native Copper */
          <g>
            <path
              d="M 110,132 L 104,95 L 82,78 L 62,68 M 104,95 L 122,68 L 146,48 M 122,68 L 116,40 M 104,95 L 144,92 L 175,74 M 144,92 L 166,112"
              stroke={colors.primary || '#b87333'}
              strokeWidth="12"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            <path
              d="M 110,132 L 104,95 L 82,78 L 62,68 M 104,95 L 122,68 L 146,48 M 122,68 L 116,40 M 104,95 L 144,92 L 175,74"
              stroke={colors.secondary || '#fdba74'}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
              opacity="0.85"
            />
            <circle cx="62" cy="68" r="7" fill={colors.secondary || '#fdba74'} />
            <circle cx="146" cy="48" r="8" fill={colors.secondary || '#fdba74'} />
            <circle cx="116" cy="40" r="6" fill="#fed7aa" />
            <circle cx="175" cy="74" r="7" fill={colors.primary || '#b87333'} />
          </g>
        ) : isSulfur ? (
          /* SULFUR (Z=16): Bright Canary-Yellow Orthorhombic Crystal Cluster */
          <g>
            <polygon points="88,125 65,78 88,42 110,72 104,125" fill="#eab308" stroke="#fef08a" strokeWidth="1.5" />
            <polygon points="108,128 96,58 124,24 148,54 134,128" fill="#facc15" stroke="#fef9c3" strokeWidth="1.8" />
            <polygon points="124,24 148,54 134,128 124,80" fill="#ca8a04" opacity="0.65" />
            <polygon points="134,126 146,66 172,46 184,88 158,128" fill="#facc15" stroke="#fef08a" strokeWidth="1.5" />
            <polygon points="56,122 44,94 64,74 82,98 76,124" fill="#ca8a04" stroke="#fde047" strokeWidth="1.2" />
            <line x1="124" y1="24" x2="124" y2="80" stroke="#ffffff" strokeWidth="1.4" opacity="0.8" />
          </g>
        ) : specimenType === 'oil-submerged' ? (
          /* ALKALI METALS (Li, Na, K, Rb, Cs): Gleaming Metal Submerged in Protective Mineral Oil */
          <g>
            {/* Outer glass jar */}
            <rect x="64" y="26" width="112" height="108" rx="14" fill="rgba(148, 163, 184, 0.1)" stroke="#94a3b8" strokeWidth="2" />
            {/* Amber protective mineral oil */}
            <rect x="68" y="48" width="104" height="82" rx="10" fill="rgba(245, 158, 11, 0.22)" />
            <ellipse cx="120" cy="48" rx="52" ry="7" fill="rgba(253, 230, 138, 0.35)" stroke="#fbbf24" strokeWidth="1" />
            {/* Freshly cut alkali metal chunks inside oil */}
            <polygon
              points="86,118 82,82 108,70 132,84 126,118"
              fill={`url(#rock-base-${z})`}
              stroke={colors.secondary || '#f8fafc'}
              strokeWidth="1.5"
            />
            <polygon
              points="126,118 134,90 156,82 162,114 144,122"
              fill={colors.primary || '#cbd5e1'}
              stroke={colors.secondary || '#ffffff'}
              strokeWidth="1.3"
            />
            {/* Jar rim & specular glass highlight */}
            <rect x="78" y="18" width="84" height="12" rx="4" fill="#334155" stroke="#64748b" strokeWidth="1.5" />
            <line x1="74" y1="36" x2="74" y2="122" stroke="#ffffff" strokeWidth="2.5" opacity="0.45" strokeLinecap="round" />
          </g>
        ) : specimenType === 'bullion-bar' || isSilver ? (
          /* PRECIOUS BULLION BAR (Ag, Pt, Pd, Rh, etc.) */
          <g>
            {/* 3D Beveled Bullion Ingot */}
            <polygon
              points="46,118 68,54 172,54 194,118"
              fill={colors.shadow || '#475569'}
              stroke={colors.secondary || '#f8fafc'}
              strokeWidth="1.8"
            />
            <polygon
              points="62,102 78,44 162,44 178,102"
              fill={`url(#rock-base-${z})`}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
            {/* Top specular sheen */}
            <polygon points="78,44 162,44 150,62 90,62" fill={colors.secondary || '#ffffff'} opacity="0.55" />
            {/* Side bevels */}
            <polygon points="46,118 62,102 178,102 194,118" fill={colors.primary || '#94a3b8'} opacity="0.85" />
            <line x1="78" y1="44" x2="162" y2="44" stroke="#ffffff" strokeWidth="2" opacity="0.85" />
          </g>
        ) : specimenType === 'metallic-ingot' ? (
          /* MACHINED CRYSTAL BAR & 1 CM³ ELEMENT CUBE (Fe, Ti, Al, Cr, Ni, W, etc.) */
          <g>
            {/* 3D Machined Cylinder Billet / Crystal Bar */}
            <rect
              x="44"
              y="62"
              width="98"
              height="62"
              rx="10"
              fill={`url(#rock-base-${z})`}
              stroke={colors.secondary || '#e2e8f0'}
              strokeWidth="1.6"
            />
            <ellipse cx="93" cy="62" rx="49" ry="12" fill={colors.secondary || '#f1f5f9'} stroke="#ffffff" strokeWidth="1.2" opacity="0.9" />
            {/* Companion 1 cm³ Reference Cube on Right */}
            <polygon points="154,124 154,84 184,74 184,114" fill={colors.primary || '#94a3b8'} stroke={colors.secondary || '#e2e8f0'} strokeWidth="1.2" />
            <polygon points="184,114 184,74 204,84 204,124" fill={colors.shadow || '#334155'} stroke={colors.secondary || '#cbd5e1'} strokeWidth="1.2" />
            <polygon points="154,84 174,64 204,84 184,74" fill={colors.secondary || '#ffffff'} opacity="0.85" />
          </g>
        ) : specimenType === 'crystal-cluster' ? (
          /* MULTI-PRISM CRYSTALLINE CLUSTER (Si, Ge, B, Se, Te, I, etc.) */
          <g>
            <polygon points="74,126 56,74 78,42 98,74 92,126" fill={colors.primary || '#64748b'} stroke={colors.secondary || '#e2e8f0'} strokeWidth="1.4" />
            <polygon points="96,130 88,58 118,22 146,56 132,130" fill={`url(#rock-base-${z})`} stroke="#ffffff" strokeWidth="1.6" />
            <polygon points="118,22 146,56 132,130 118,78" fill={colors.shadow || '#1e293b'} opacity="0.55" />
            <polygon points="134,128 148,66 176,42 186,88 160,128" fill={colors.primary || '#64748b'} stroke={colors.secondary || '#e2e8f0'} strokeWidth="1.4" />
            <polygon points="48,124 40,94 58,76 74,98 68,124" fill={colors.shadow || '#334155'} stroke={colors.secondary || '#cbd5e1'} strokeWidth="1.2" />
            <line x1="118" y1="22" x2="118" y2="78" stroke="#ffffff" strokeWidth="1.5" opacity="0.85" />
          </g>
        ) : specimenType === 'pellet-cask' ? (
          /* NUCLEAR ACTINIDE FUEL PELLET & SHIELDED CASK (U, Th, Pu, Am, Cm, Cf) */
          <g>
            {/* Outer Cherenkov / Radioactive Aura */}
            <circle cx="120" cy="82" r="56" fill={colors.glow || 'rgba(56, 189, 248, 0.22)'} />
            {/* Shielded Cask Base */}
            <rect x="64" y="42" width="112" height="86" rx="12" fill="#1e293b" stroke={colors.secondary || '#94a3b8'} strokeWidth="2" />
            <rect x="74" y="54" width="92" height="62" rx="8" fill="#0f172a" stroke={colors.primary || '#38bdf8'} strokeWidth="1.5" />
            {/* Glowing Actinide Pellet Core */}
            <ellipse cx="120" cy="85" rx="26" ry="18" fill={`url(#rock-base-${z})`} stroke={colors.secondary || '#bae6fd'} strokeWidth="2" />
            <ellipse cx="120" cy="79" rx="18" ry="8" fill="#ffffff" opacity="0.45" />
          </g>
        ) : specimenType === 'target-chamber' ? (
          /* SUPERHEAVY ACCELERATOR TARGET FOIL RING (Rf–Og, Z=104–118) */
          <g>
            <circle cx="120" cy="82" r="54" fill={colors.glow || 'rgba(168, 85, 247, 0.25)'} />
            <circle cx="120" cy="82" r="46" fill="#0f172a" stroke={colors.secondary || '#c084fc'} strokeWidth="4" />
            <circle cx="120" cy="82" r="34" fill={`url(#rock-base-${z})`} stroke={colors.primary || '#a855f7'} strokeWidth="1.5" />
            <circle cx="120" cy="82" r="10" fill="#ffffff" opacity="0.9" />
            <circle cx="120" cy="82" r="18" fill="none" stroke="#ffffff" strokeWidth="1.2" strokeDasharray="4 4" opacity="0.7" />
          </g>
        ) : (
          /* NATURAL MINERAL ORE / RAW METALLOID CHUNK */
          <g>
            {/* Multi-faceted crystalline chunk silhouette */}
            <polygon
              points="65,120 48,82 72,48 118,34 168,46 195,78 185,116 138,135 88,130"
              fill={`url(#rock-base-${z})`}
              stroke={colors.secondary || '#e2e8f0'}
              strokeWidth="1.8"
            />
            {/* Primary facet plane 1 */}
            <polygon points="72,48 118,34 135,75 88,85" fill={colors.secondary || '#f1f5f9'} opacity="0.35" />
            {/* Facet plane 2 */}
            <polygon points="118,34 168,46 155,92 135,75" fill="#ffffff" opacity="0.2" />
            {/* Shadow facet plane 3 */}
            <polygon points="168,46 195,78 185,116 155,92" fill="#000000" opacity="0.45" />
            {/* Bottom facet plane 4 */}
            <polygon points="88,85 135,75 155,92 138,135 88,130" fill="#000000" opacity="0.25" />

            {/* Crystalline ridge lines */}
            <line x1="118" y1="34" x2="135" y2="75" stroke="#ffffff" strokeWidth="1.5" opacity="0.8" />
            <line x1="135" y1="75" x2="155" y2="92" stroke="#ffffff" strokeWidth="1.2" opacity="0.7" />
            <line x1="88" y1="85" x2="135" y2="75" stroke="#ffffff" strokeWidth="1.2" opacity="0.7" />
            <line x1="135" y1="75" x2="138" y2="135" stroke="#ffffff" strokeWidth="1.2" opacity="0.6" />
          </g>
        )}
      </svg>

      {/* Natural Specimen Identity Label (Without false 1 KG stamping) */}
      <span className="mt-1 px-2 text-center text-[0.7rem] font-semibold tracking-wider text-muted uppercase leading-snug">
        {isGold
          ? 'Natural Native Gold Nugget (Placer Gold)'
          : isCarbon
            ? 'Natural Anthracite Mineral Lump (Raw Carbon)'
            : isSulfur
              ? 'Volcanic Crystalline Sulfur Chunk'
              : isSilver
                ? 'Natural Native Silver Crystal Dendrite'
                : isCopper
                  ? 'Native Branching Copper Mineral Nodule'
                  : `${e.name} Natural Physical Specimen`}
      </span>
    </div>
  )
}
