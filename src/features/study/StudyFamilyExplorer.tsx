import { useMemo, useState } from 'react'
import { Lightbulb, ShieldAlert, TriangleAlert } from 'lucide-react'
import { STUDY_FAMILIES } from './studyFamilies'
import { StudyVisual } from './StudyVisual'
import { classify } from '../../domain/classification'
import { CANONICAL_ELEMENTS } from '../../domain/canonical'

/**
 * Element family explorer inside the Chapter 1 periodic-table lessons (v7.48.0, Study v7.52.0).
 * The 10 families from the main table legend, same colours, tap a family
 * card to learn it: definition, members, properties, reactivity, uses,
 * safety, real example — with a 3D-style mini table highlighting where
 * the family sits plus a representative atom. No extra sections.
 */
export function StudyFamilyExplorer() {
  const [selectedId, setSelectedId] = useState(STUDY_FAMILIES[0]!.id)
  const family = STUDY_FAMILIES.find((f) => f.id === selectedId) ?? STUDY_FAMILIES[0]!

  const members = useMemo(
    () =>
      CANONICAL_ELEMENTS.map(([symbol, name], i) => ({ symbol, name, z: i + 1 }))
        .filter((e) => classify(e.z).category === family.id),
    [family.id],
  )

  return (
    <section aria-label="Element families explorer" className="mt-7">
      <h4 className="text-base font-bold">The 10 element families — tap one to learn it</h4>
      <p className="mt-1 text-sm leading-relaxed text-muted">
        Every element belongs to one family. Families are like relatives: members share the same
        outer-electron pattern, so they behave in similar ways. Colours match the main table.
      </p>

      <div className="mt-3.5 flex flex-wrap gap-2" role="tablist" aria-label="Element families">
        {STUDY_FAMILIES.map((f) => (
          <button
            key={f.id}
            type="button"
            role="tab"
            aria-selected={f.id === family.id}
            onClick={() => setSelectedId(f.id)}
            className={`inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 text-sm font-bold transition-colors ${
              f.id === family.id
                ? 'border-transparent text-ink'
                : 'border-line bg-panel text-text hover:border-accent'
            }`}
            data-cat={f.id}
            style={f.id === family.id ? { backgroundColor: 'var(--cat)' } : undefined}
          >
            <span
              aria-hidden="true"
              className="h-3 w-3 flex-none rounded"
              data-cat={f.id}
              style={{ backgroundColor: 'var(--cat)' }}
            />
            {f.label}
            <span className={f.id === family.id ? 'opacity-70' : 'text-muted'}>{f.count}</span>
          </button>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-line bg-panel/60 p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h5 className="text-xl font-bold" data-cat={family.id} style={{ color: 'var(--cat)' }}>
            {family.label}
          </h5>
          <span className="text-sm font-semibold text-muted">
            {family.count} elements · {family.where}
          </span>
        </div>
        <p className="mt-2.5 leading-relaxed">{family.definition}</p>

        <div className="mt-4">
          <StudyVisual
            kind="family"
            family={family}
            caption={`Mini table: ${family.label.toLowerCase()} highlighted where they sit. Right: a ${family.representative.name.toLowerCase()} atom. ${family.representative.note}`}
          />
        </div>

        <h6 className="mt-5 text-sm font-bold uppercase tracking-wide text-muted">
          Members ({members.length})
        </h6>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {members.map((m) => (
            <span
              key={m.z}
              title={`${m.name} · atomic number ${m.z}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line/80 bg-ink/50 px-2 py-1 text-xs font-semibold"
            >
              <span aria-hidden="true" data-cat={family.id} className="h-2 w-2 rounded-sm" style={{ backgroundColor: 'var(--cat)' }} />
              {m.symbol}
              <span className="font-normal text-muted">{m.name}</span>
            </span>
          ))}
        </div>

        <h6 className="mt-5 text-sm font-bold uppercase tracking-wide text-muted">Properties</h6>
        <ul className="mt-2 space-y-2">
          {family.properties.map((pt) => (
            <li key={pt} className="flex gap-2.5 rounded-xl border border-line/70 bg-ink/40 px-3.5 py-2.5 text-sm leading-relaxed sm:text-base">
              <span aria-hidden="true" data-cat={family.id} className="mt-2 h-1.5 w-1.5 flex-none rounded-full" style={{ backgroundColor: 'var(--cat)' }} />
              <span>{pt}</span>
            </li>
          ))}
        </ul>

        <div className="mt-4 space-y-3 text-sm leading-relaxed sm:text-base">
          <p><strong>Reactivity:</strong> {family.reactivity}</p>
          <p><strong>Uses:</strong> {family.uses}</p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-line bg-ink/40 p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-accent">
              <Lightbulb size={16} aria-hidden="true" /> Real example
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-text/90">{family.example}</p>
          </div>
          <div className="rounded-2xl border border-amber-400/40 bg-amber-400/10 p-4">
            <p className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <TriangleAlert size={16} aria-hidden="true" /> Remember
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-text/90">{family.remember}</p>
          </div>
        </div>
        <p className="mt-3 flex gap-2 rounded-2xl border border-red-400/40 bg-red-400/10 p-4 text-sm leading-relaxed text-text/90">
          <ShieldAlert size={18} aria-hidden="true" className="mt-0.5 flex-none text-red-300" />
          <span><strong>Safety:</strong> {family.safety}</span>
        </p>
      </div>
    </section>
  )
}
