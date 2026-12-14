/// <reference types="node" />
// The motion engine's promises, read from the stylesheets themselves. The bare
// :root carries subtle and declares every dial. Off and storm declare every dial
// too, so neither inherits subtle's numbers, while wild may lean on the calm
// root where the two agree. Storm leaves the press alone: GlimStone keeps it
// inside the reduced-motion gate, so under reduced motion no button gives at
// any level. No rule keys off subtle, since a page without the attribute would
// miss it.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const pinned = readFileSync(new URL('../../node_modules/@glimstone/core/tokens.css', import.meta.url), 'utf8')
const art = readFileSync(new URL('./glimstone-art.css', import.meta.url), 'utf8')
const tokens = pinned + art
const style = readFileSync(new URL('./style.css', import.meta.url), 'utf8')

const LEVELS = ['wild', 'off', 'storm'] as const
const SELF_CONTAINED = ['off', 'storm'] as const
const LEFT_TO_THE_GATE: Record<(typeof SELF_CONTAINED)[number], string[]> = { off: [], storm: ['--motion-press-scale'] }
const DIAL = /(--(?:motion|drag)-[a-z-]+)\s*:/g

/** The dials declared in every rule whose selector is exactly `selector`. */
function declared(css: string, selector: string): Set<string> {
  const names = new Set<string>()
  // Innermost rules only: a selector and a body without braces.
  for (const rule of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (rule[1]?.trim() !== selector) continue
    for (const dial of (rule[2] ?? '').matchAll(DIAL)) names.add(dial[1] as string)
  }
  return names
}

describe('motion levels', () => {
  const byLevel = Object.fromEntries(LEVELS.map((l) => [l, declared(tokens, `:root[data-motion='${l}']`)]))
  // A dial is whatever some level sets; the calm default is the bare :root.
  const dials = new Set(LEVELS.flatMap((l) => [...(byLevel[l] ?? [])]))

  it('finds the dials at all', () => {
    expect(dials.size).toBeGreaterThanOrEqual(15)
  })

  for (const level of SELF_CONTAINED) {
    it(`${level} declares every dial`, () => {
      const missing = [...dials].filter((d) => !byLevel[level]?.has(d) && !LEFT_TO_THE_GATE[level].includes(d))
      expect(missing).toEqual([])
    })
  }

  it('the calm default declares every dial', () => {
    const root = declared(tokens, ':root')
    expect([...dials].filter((d) => !root.has(d))).toEqual([])
  })

  it('no rule keys off the subtle level', () => {
    for (const css of [tokens, style]) {
      expect(css).not.toMatch(/data-motion=['"]subtle['"]/)
    }
  })
})

describe('the picture engine', () => {
  it('is loaded right after the tokens', () => {
    expect(style).toMatch(/^@import '@glimstone\/core\/tokens\.css';\s+@import '\.\/glimstone-art\.css';/)
  })

  it('answers every art dial at every level', () => {
    const lively = [...declared(art, ":root[data-motion='wild']")].sort()
    expect(lively.length).toBeGreaterThanOrEqual(6)
    for (const level of [':root', ":root[data-motion='off']", ":root[data-motion='storm']"]) {
      expect([...declared(art, level)].sort(), level).toEqual(lively)
    }
  })

  it('paints every colour role the pictures use', () => {
    const pictures = Object.values(import.meta.glob<string>('./art/*.svg', { query: '?raw', import: 'default', eager: true }))
    const roles = new Set(pictures.flatMap((svg) => [...svg.matchAll(/glim-art-(?:fill|stroke)-[a-z-]+/g)].map((m) => m[0])))
    expect(roles.size).toBeGreaterThan(0)
    for (const role of roles) expect(art, role).toMatch(new RegExp(`\\.${role} \\{`))
  })

  it('moves a picture only where the system allows motion', () => {
    const gate = art.search(/@media \(prefers-reduced-motion: no-preference\) \{\s*\/\*/)
    expect(gate).toBeGreaterThan(0)
    expect(art.slice(0, gate)).not.toMatch(/animation:/)
  })
})
