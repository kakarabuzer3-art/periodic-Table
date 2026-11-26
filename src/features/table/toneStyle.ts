import type { CSSProperties } from 'react'
import type { Tone } from '../../lib/tableModes.ts'

/** CSS custom properties for a tone. React types do not know custom properties, hence the cast. */
export function toneStyle(tone: Tone | null): CSSProperties {
  if (!tone) return {}
  const vars: Record<string, string> = {}
  if (tone.color) vars['--cat'] = tone.color
  if (tone.heat) {
    vars['--heat-bg'] = tone.heat.bg
    vars['--heat-fg'] = tone.heat.fg
  }
  return vars as CSSProperties
}
