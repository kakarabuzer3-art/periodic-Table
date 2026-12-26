import { ArrowLeft, Beaker, CheckCircle2, Eye, FlaskConical, HelpCircle, Lightbulb, LineChart, Target } from 'lucide-react'
import { useState } from 'react'
import type { ChemicalEntry } from '../../data/acidBaseChemicals.ts'

const STEPS = [
  { id: 'observation', label: 'Observation', icon: Eye, simple: 'Look first. What do you see?', example: 'The Periodic Table and the Chemistry Lab were separate. A chemical could be read about, but it could not be taken into the Lab.' },
  { id: 'question', label: 'Question', icon: HelpCircle, simple: 'Ask one clear question.', example: 'Can a chemical move from a panel, into a tray, then into a beaker — with the right amount and the right pH?' },
  { id: 'hypothesis', label: 'Hypothesis', icon: Lightbulb, simple: 'Give a possible answer. It is not proved yet.', example: 'Yes — if the chemical keeps its real state, amount and concentration, the panel → tray → beaker path will work without fake results.' },
  { id: 'prediction', label: 'Prediction', icon: Target, simple: 'Write the expected result before the test.', example: '25 mL of 0.1 M HCl should read pH 1.00. Adding the same moles of NaOH should bring it to about pH 7.00.' },
  { id: 'experiment', label: 'Experiment', icon: FlaskConical, simple: 'Test small first. Do not build everything at once.', example: 'Only a few chemicals were tested first: HCl, NaOH pellets, vinegar, NaCl and oxygen.' },
  { id: 'analysis', label: 'Analysis', icon: LineChart, simple: 'Compare the real result with the prediction.', example: 'HCl read pH 1.00, neutralisation read pH 7.00, NaOH solution read pH 13.00, and weak vinegar read pH 2.88 — not a fake strong-acid pH.' },
  { id: 'conclusion', label: 'Conclusion', icon: CheckCircle2, simple: 'Keep what passed. Fix or remove what failed.', example: 'The small test passed, so the idea could grow slowly. If it had failed, the honest answer would be to fix the theory or remove the idea.' },
] as const

const PREDICTIONS = [
  ['25 mL · 0.1 M HCl in a beaker', 'pH 1.00'],
  ['Add the same moles of NaOH', 'about pH 7.00'],
  ['0.40 g NaOH pellets in 100 mL water', 'pH 13.00'],
  ['0.1 M acetic acid (vinegar acid)', 'about pH 2.88'],
] as const

export function ScientificMethodSection({ onBack }: { onBack: () => void }) {
  const [active, setActive] = useState<(typeof STEPS)[number]['id']>('observation')
  const step = STEPS.find((s) => s.id === active) ?? STEPS[0]
  const StepIcon = step.icon
  return (
    <article aria-label="Scientific Method section" className="mx-auto w-full max-w-[1200px] px-4 pb-10 sm:px-6">
      <div className="sticky top-0 z-20 -mx-4 border-b border-line/70 bg-ink/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <button type="button" onClick={onBack} className="inline-flex min-h-11 items-center gap-1.5 rounded-lg border border-accent bg-accent/15 px-4 text-sm font-bold text-accent transition-colors hover:bg-accent/25 focus-visible:outline-2 focus-visible:outline-accent">
          <ArrowLeft size={14} aria-hidden="true" /> Back to compounds
        </button>
      </div>
      <header className="mt-6">
        <p className="text-xs font-bold uppercase tracking-widest text-accent">Observation · Theory · Experiment</p>
        <h3 className="mt-1 text-3xl font-bold text-text sm:text-4xl">Scientific Method</h3>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted">
          Scientists do not guess and then call it true. They look, ask, make a theory, write a prediction,
          test small, check the result, and only then decide. Tap each step.
        </p>
      </header>

      <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Scientific Method steps">
        {STEPS.map((s, i) => {
          const Icon = s.icon
          const selected = active === s.id
          return (
            <button key={s.id} type="button" role="tab" aria-selected={selected} onClick={() => setActive(s.id)}
              className={`flex min-h-11 flex-none items-center gap-2 rounded-full border px-3.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent ${selected ? 'border-accent bg-accent/15 text-text' : 'border-line bg-panel-2 text-muted hover:border-accent'}`}>
              <span className="text-xs text-accent">{i + 1}</span><Icon size={16} aria-hidden="true" />{s.label}
            </button>
          )
        })}
      </div>

      <section className="mt-4 rounded-xl border border-accent/40 bg-accent/10 p-5 text-sm leading-relaxed text-muted" aria-live="polite">
        <h4 className="flex items-center gap-2 text-lg font-bold text-text"><StepIcon size={20} aria-hidden="true" className="text-accent" />{step.label}</h4>
        <p className="mt-1 font-semibold text-text">{step.simple}</p>
        <p className="mt-2"><strong className="text-text">Real example — panel, tray, beaker:</strong> {step.example}</p>
      </section>

      <section className="mt-5 rounded-xl border border-line bg-panel p-5 text-sm leading-relaxed text-muted">
        <h4 className="flex items-center gap-2 font-bold text-text"><Beaker size={18} aria-hidden="true" className="text-accent" />Predictions written before the experiment</h4>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {PREDICTIONS.map(([test, expected]) => (
            <div key={test} className="rounded-lg border border-line bg-panel-2 p-3">
              <p>{test}</p><p className="mt-1 font-bold text-text">Expected: {expected}</p>
            </div>
          ))}
        </div>
        <p className="mt-3">Honest rule: a prediction is not proof. The experiment decides. A wrong result is not hidden — it tells us the theory needs fixing.</p>
      </section>
    </article>
  )
}

const LAB_PREDICTION: Record<string, string> = {
  'hydrochloric-acid': 'Lab prediction: 25 mL of 0.1 M HCl reads pH 1.00. Adding the same moles of NaOH brings it to about pH 7.00.',
  'sodium-hydroxide': 'Lab prediction: 0.40 g NaOH pellets in 100 mL water reads pH 13.00.',
  'acetic-acid': 'Lab prediction: 0.1 M acetic acid reads about pH 2.88. It is a weak acid, so it must not read like strong HCl at pH 1.00.',
}

export function CompoundScienceTabs({ entry, hasPhoto, strength }: { entry: ChemicalEntry; hasPhoto: boolean; strength: string }) {
  const [tab, setTab] = useState<'observation' | 'theory' | 'experiment'>('observation')
  const tabs = [
    ['observation', '1 · Observation'],
    ['theory', '2 · Theory'],
    ['experiment', '3 · Experiment'],
  ] as const
  return (
    <section className="mt-5 rounded-xl border border-line bg-panel p-5 text-sm leading-relaxed text-muted" aria-label={`Observation, theory and experiment for ${entry.name}`}>
      <h4 className="font-bold text-text">Observation → Theory → Experiment</h4>
      <div className="mt-3 flex flex-wrap gap-2" role="tablist" aria-label="Compound science tabs">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}
            className={`min-h-11 rounded-full border px-3.5 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-accent ${tab === id ? 'border-accent bg-accent/15 text-text' : 'border-line bg-panel-2 text-muted hover:border-accent'}`}>
            {label}
          </button>
        ))}
      </div>
      <div className="mt-3" aria-live="polite">
        {tab === 'observation' && (
          <>
            <p><strong className="text-text">What it is:</strong> {entry.what}</p>
            <p className="mt-1"><strong className="text-text">Where you meet it:</strong> {entry.where}</p>
            <p className="mt-1">{hasPhoto ? 'A verified real-world photo is shown on this page.' : 'No verified real photo yet — this page says so honestly instead of showing a fake picture.'}</p>
          </>
        )}
        {tab === 'theory' && (
          <>
            <p><strong className="text-text">Formula:</strong> {entry.formula ?? 'No single formula — this is not one pure compound, so inventing one formula would be fake.'}</p>
            <p className="mt-1"><strong className="text-text">Type:</strong> {entry.typeLabel}. <strong className="text-text">Strength:</strong> {strength}.</p>
            <p className="mt-1">{entry.ph ? <><strong className="text-text">pH:</strong> {entry.ph}</> : 'No pH value is given for this entry — no number is invented.'}</p>
            {entry.reaction && <p className="mt-1"><strong className="text-text">Example reaction:</strong> {entry.reaction}</p>}
          </>
        )}
        {tab === 'experiment' && (
          <>
            <p>{LAB_PREDICTION[entry.id] ?? 'No Lab prediction yet for this entry. That is stated honestly — a result is not guessed before it is tested.'}</p>
            <p className="mt-1"><strong className="text-text">Safety first:</strong> {entry.safety}</p>
          </>
        )}
      </div>
    </section>
  )
}
