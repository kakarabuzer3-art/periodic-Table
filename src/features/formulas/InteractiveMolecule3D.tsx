import { useState } from 'react'
import type { EverydayFormula } from '../../domain/formulas.ts'

interface Props {
  formula: EverydayFormula
}

/** CPK element color palette with 3D gradient shading metadata */
const ELEMENT_CPK: Record<
  string,
  { primary: string; specular: string; shadow: string; radius: number; textColor: string }
> = {
  H: { primary: '#f1f5f9', specular: '#ffffff', shadow: '#94a3b8', radius: 10, textColor: '#0f172a' },
  C: { primary: '#334155', specular: '#94a3b8', shadow: '#0f172a', radius: 16, textColor: '#ffffff' },
  N: { primary: '#2563eb', specular: '#93c5fd', shadow: '#1e3a8a', radius: 15, textColor: '#ffffff' },
  O: { primary: '#dc2626', specular: '#fca5a5', shadow: '#7f1d1d', radius: 14, textColor: '#ffffff' },
  F: { primary: '#10b981', specular: '#a7f3d0', shadow: '#064e3b', radius: 13, textColor: '#ffffff' },
  Na: { primary: '#7c3aed', specular: '#c4b5fd', shadow: '#4c1d95', radius: 18, textColor: '#ffffff' },
  Mg: { primary: '#059669', specular: '#6ee7b7', shadow: '#064e3b', radius: 17, textColor: '#ffffff' },
  Al: { primary: '#94a3b8', specular: '#e2e8f0', shadow: '#475569', radius: 17, textColor: '#0f172a' },
  Si: { primary: '#d97706', specular: '#fde68a', shadow: '#78350f', radius: 18, textColor: '#ffffff' },
  S: { primary: '#eab308', specular: '#fef08a', shadow: '#713f12', radius: 17, textColor: '#000000' },
  Cl: { primary: '#16a34a', specular: '#86efac', shadow: '#14532d', radius: 17, textColor: '#ffffff' },
  K: { primary: '#6d28d9', specular: '#ddd6fe', shadow: '#4c1d95', radius: 20, textColor: '#ffffff' },
  Ca: { primary: '#0284c7', specular: '#7dd3fc', shadow: '#075985', radius: 19, textColor: '#ffffff' },
  Fe: { primary: '#ea580c', specular: '#fdba74', shadow: '#7c2d12', radius: 18, textColor: '#ffffff' },
  Zn: { primary: '#475569', specular: '#cbd5e1', shadow: '#1e293b', radius: 17, textColor: '#ffffff' },
}

interface AtomCoord {
  id: string
  symbol: string
  x: number
  y: number
  z: number
}

interface BondCoord {
  from: string
  to: string
  order?: number
}

/** Pre-computed 3D-projected coordinates for famous everyday molecules */
function getMolecularModel(id: string, formula: EverydayFormula): { atoms: AtomCoord[]; bonds: BondCoord[] } {
  switch (id) {
    case 'water':
      return {
        atoms: [
          { id: 'O1', symbol: 'O', x: 80, y: 55, z: 5 },
          { id: 'H1', symbol: 'H', x: 45, y: 78, z: 0 },
          { id: 'H2', symbol: 'H', x: 115, y: 78, z: 0 },
        ],
        bonds: [
          { from: 'O1', to: 'H1' },
          { from: 'O1', to: 'H2' },
        ],
      }
    case 'carbon-dioxide':
    case 'dry-ice':
      return {
        atoms: [
          { id: 'C1', symbol: 'C', x: 80, y: 60, z: 5 },
          { id: 'O1', symbol: 'O', x: 30, y: 60, z: 0 },
          { id: 'O2', symbol: 'O', x: 130, y: 60, z: 0 },
        ],
        bonds: [
          { from: 'C1', to: 'O1', order: 2 },
          { from: 'C1', to: 'O2', order: 2 },
        ],
      }
    case 'methane':
      return {
        atoms: [
          { id: 'C1', symbol: 'C', x: 80, y: 60, z: 10 },
          { id: 'H1', symbol: 'H', x: 80, y: 25, z: -5 },
          { id: 'H2', symbol: 'H', x: 45, y: 82, z: 0 },
          { id: 'H3', symbol: 'H', x: 115, y: 82, z: 0 },
          { id: 'H4', symbol: 'H', x: 80, y: 68, z: 20 },
        ],
        bonds: [
          { from: 'C1', to: 'H1' },
          { from: 'C1', to: 'H2' },
          { from: 'C1', to: 'H3' },
          { from: 'C1', to: 'H4' },
        ],
      }
    case 'ammonia':
      return {
        atoms: [
          { id: 'N1', symbol: 'N', x: 80, y: 50, z: 10 },
          { id: 'H1', symbol: 'H', x: 48, y: 75, z: -5 },
          { id: 'H2', symbol: 'H', x: 112, y: 75, z: -5 },
          { id: 'H3', symbol: 'H', x: 80, y: 85, z: 15 },
        ],
        bonds: [
          { from: 'N1', to: 'H1' },
          { from: 'N1', to: 'H2' },
          { from: 'N1', to: 'H3' },
        ],
      }
    case 'sodium-chloride':
      return {
        atoms: [
          { id: 'Na1', symbol: 'Na', x: 55, y: 60, z: 10 },
          { id: 'Cl1', symbol: 'Cl', x: 105, y: 60, z: -5 },
        ],
        bonds: [{ from: 'Na1', to: 'Cl1' }],
      }
    case 'hydrogen-peroxide':
      return {
        atoms: [
          { id: 'O1', symbol: 'O', x: 65, y: 60, z: 5 },
          { id: 'O2', symbol: 'O', x: 95, y: 60, z: -5 },
          { id: 'H1', symbol: 'H', x: 42, y: 40, z: 10 },
          { id: 'H2', symbol: 'H', x: 118, y: 80, z: -10 },
        ],
        bonds: [
          { from: 'H1', to: 'O1' },
          { from: 'O1', to: 'O2' },
          { from: 'O2', to: 'H2' },
        ],
      }
    case 'ozone':
      return {
        atoms: [
          { id: 'O1', symbol: 'O', x: 80, y: 45, z: 5 },
          { id: 'O2', symbol: 'O', x: 45, y: 75, z: 0 },
          { id: 'O3', symbol: 'O', x: 115, y: 75, z: 0 },
        ],
        bonds: [
          { from: 'O1', to: 'O2', order: 1.5 },
          { from: 'O1', to: 'O3', order: 1.5 },
        ],
      }
    case 'hydrochloric-acid':
      return {
        atoms: [
          { id: 'H1', symbol: 'H', x: 55, y: 60, z: 5 },
          { id: 'Cl1', symbol: 'Cl', x: 105, y: 60, z: 0 },
        ],
        bonds: [{ from: 'H1', to: 'Cl1' }],
      }
    case 'bleach':
      return {
        atoms: [
          { id: 'Na1', symbol: 'Na', x: 40, y: 60, z: 0 },
          { id: 'O1', symbol: 'O', x: 80, y: 60, z: 5 },
          { id: 'Cl1', symbol: 'Cl', x: 120, y: 60, z: 0 },
        ],
        bonds: [
          { from: 'Na1', to: 'O1' },
          { from: 'O1', to: 'Cl1' },
        ],
      }
    default: {
      // Dynamic generative 3D ring/cluster layout for organic and multi-element formulas
      const atoms: AtomCoord[] = []
      const bonds: BondCoord[] = []
      const elList = formula.elements
      let curX = 40
      const spacing = 100 / Math.max(1, elList.length)

      elList.forEach((el, idx) => {
        const idStr = `${el.symbol}${idx}`
        const yOffset = idx % 2 === 0 ? 55 : 68
        atoms.push({
          id: idStr,
          symbol: el.symbol,
          x: curX,
          y: yOffset,
          z: (idx % 3) * 5,
        })
        const prevEl = elList[idx - 1]
        if (idx > 0 && prevEl) {
          bonds.push({ from: `${prevEl.symbol}${idx - 1}`, to: idStr })
        }
        curX += spacing
      })
      return { atoms, bonds }
    }
  }
}

export function InteractiveMolecule3D({ formula }: Props) {
  const [tilt, setTilt] = useState<{ rx: number; ry: number }>({ rx: 0, ry: 0 })
  const model = getMolecularModel(formula.id, formula)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    setTilt({
      rx: (-y / rect.height) * 28,
      ry: (x / rect.width) * 28,
    })
  }

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0 })
  }

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="group relative flex flex-col items-center justify-center rounded-xl border border-line bg-gradient-to-b from-[#0a101d] via-[#080d17] to-[#04070d] p-3 shadow-inner transition-transform duration-200"
      style={{
        perspective: 600,
      }}
      aria-label={`3D Ball-and-Stick Molecular Model of ${formula.commonName}`}
    >
      <div
        className="transition-transform duration-150 ease-out"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        <svg
          viewBox="0 0 160 120"
          width="150"
          height="110"
          className="drop-shadow-md select-none"
          role="img"
          aria-hidden="true"
        >
          <defs>
            {/* 3D Cylindrical Bond Shading */}
            <linearGradient id={`bond-grad-${formula.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#94a3b8" />
              <stop offset="50%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1e293b" />
            </linearGradient>

            {/* CPK Sphere Shading for each present element */}
            {formula.elements.map((el) => {
              const cpk = ELEMENT_CPK[el.symbol] ?? {
                primary: '#64748b',
                specular: '#e2e8f0',
                shadow: '#1e293b',
                radius: 15,
                textColor: '#ffffff',
              }
              return (
                <radialGradient
                  key={el.symbol}
                  id={`cpk-sphere-${formula.id}-${el.symbol}`}
                  cx="35%"
                  cy="32%"
                  r="65%"
                >
                  <stop offset="0%" stopColor={cpk.specular} />
                  <stop offset="35%" stopColor={cpk.primary} />
                  <stop offset="75%" stopColor={cpk.shadow} />
                  <stop offset="100%" stopColor="#000000" />
                </radialGradient>
              )
            })}
          </defs>

          {/* Render 3D Covalent Bonds */}
          {model.bonds.map((bond, bIdx) => {
            const a1 = model.atoms.find((a) => a.id === bond.from)
            const a2 = model.atoms.find((a) => a.id === bond.to)
            if (!a1 || !a2) return null

            if (bond.order === 2) {
              // Double bond rendering
              return (
                <g key={bIdx}>
                  <line
                    x1={a1.x}
                    y1={a1.y - 3}
                    x2={a2.x}
                    y2={a2.y - 3}
                    stroke={`url(#bond-grad-${formula.id})`}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                  <line
                    x1={a1.x}
                    y1={a1.y + 3}
                    x2={a2.x}
                    y2={a2.y + 3}
                    stroke={`url(#bond-grad-${formula.id})`}
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </g>
              )
            }

            return (
              <line
                key={bIdx}
                x1={a1.x}
                y1={a1.y}
                x2={a2.x}
                y2={a2.y}
                stroke={`url(#bond-grad-${formula.id})`}
                strokeWidth="4"
                strokeLinecap="round"
              />
            )
          })}

          {/* Render 3D CPK Spheres (sorted by Z depth so front spheres occlude back) */}
          {[...model.atoms]
            .sort((a, b) => a.z - b.z)
            .map((atom) => {
              const cpk = ELEMENT_CPK[atom.symbol] ?? {
                primary: '#64748b',
                specular: '#e2e8f0',
                shadow: '#1e293b',
                radius: 15,
                textColor: '#ffffff',
              }
              return (
                <g key={atom.id} className="transition-transform duration-200">
                  {/* Sphere drop shadow */}
                  <ellipse
                    cx={atom.x + 2}
                    cy={atom.y + cpk.radius * 0.85}
                    rx={cpk.radius * 0.75}
                    ry={cpk.radius * 0.3}
                    fill="#000000"
                    opacity="0.45"
                  />

                  {/* 3D CPK Atom Sphere */}
                  <circle
                    cx={atom.x}
                    cy={atom.y}
                    r={cpk.radius}
                    fill={`url(#cpk-sphere-${formula.id}-${atom.symbol})`}
                    stroke={cpk.shadow}
                    strokeWidth="0.8"
                  />

                  {/* Chemical Symbol Label */}
                  <text
                    x={atom.x}
                    y={atom.y + 3.5}
                    textAnchor="middle"
                    fill={cpk.textColor}
                    fontSize={cpk.radius > 14 ? '9' : '7.5'}
                    fontWeight="800"
                    fontFamily="monospace"
                    className="pointer-events-none select-none drop-shadow"
                  >
                    {atom.symbol}
                  </text>
                </g>
              )
            })}
        </svg>
      </div>

      <div className="mt-1 flex items-center justify-between w-full text-[0.68rem] text-muted font-medium">
        <span className="capitalize">{formula.appearance}</span>
        <span className="text-[0.62rem] text-accent/80 font-mono">3D Ball &amp; Stick</span>
      </div>
    </div>
  )
}
