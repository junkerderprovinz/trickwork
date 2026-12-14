/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const dir = new URL('./art/', import.meta.url)
const KINDS = ['crop', 'history', 'import', 'preview', 'queue']
const ROLES = new Set(['accent', 'accent-shade', 'stone', 'stone-shade', 'deep', 'detail', 'cut', 'ok', 'ok-shade'])
const PAYOFFS = new Set(['glim-art-pop', 'glim-art-turn', 'glim-art-draw', 'glim-art-burst'])

const files = readdirSync(dir).filter((f) => f.endsWith('.svg'))
const source = (f: string) => readFileSync(new URL(f, dir), 'utf8')

interface Tag {
  name: string
  attrs: string
  parent: Tag | undefined
}

// The opening tags of a picture, each with the element it sits in.
function tags(svg: string): Tag[] {
  const out: Tag[] = []
  const open: Tag[] = []
  for (const [, close, name, attrs, self] of svg.matchAll(/<(\/?)([\w:-]+)([^>]*?)(\/?)>/g)) {
    if (close) {
      open.pop()
      continue
    }
    const tag = { name: name as string, attrs: attrs as string, parent: open.at(-1) }
    out.push(tag)
    if (!self) open.push(tag)
  }
  return out
}

const classes = (t: Tag) => t.attrs.match(/\sclass="([^"]*)"/)?.[1]?.split(/\s+/) ?? []
const isPart = (t: Tag | undefined) => !!t && /\sdata-part="/.test(t.attrs)

describe('house pictures', () => {
  it('has a picture for every empty place', () => {
    expect(files.map((f) => f.replace(/^empty-|\.svg$/g, '')).sort()).toEqual(KINDS)
  })

  it('draws each as a GlimStone scene in a 4:3 box', () => {
    for (const f of files) {
      const [root] = tags(source(f))
      expect(root?.name, f).toBe('svg')
      const [, , w, h] = (root?.attrs.match(/\sviewBox="([^"]+)"/)?.[1] ?? '').split(' ').map(Number)
      expect(Math.abs((w as number) / (h as number) - 4 / 3), f).toBeLessThan(0.01)
      expect(root?.attrs, f).toMatch(/\sclass="glim-art glim-art-scene"/)
      expect(root?.attrs, f).toMatch(/\saria-hidden="true"/)
    }
  })

  it('keeps parts side by side, each carrying only its layer', () => {
    for (const f of files) {
      const all = tags(source(f))
      expect(all.some(isPart), f).toBe(true)
      for (const t of all.filter(isPart)) {
        for (let up = t.parent; up; up = up.parent) expect(isPart(up), `${f}: a part inside a part`).toBe(false)
        for (const c of classes(t)) expect(c, f).toMatch(/^glim-art-l[1-7]$/)
      }
    }
  })

  it('wraps a payoff inside a part and nests no picture in another', () => {
    for (const f of files) {
      const all = tags(source(f))
      expect(all.filter((t) => t.name === 'svg').length, f).toBe(1)
      for (const t of all.filter((t) => classes(t).some((c) => PAYOFFS.has(c)))) {
        expect(t.name, f).toBe('g')
        expect(isPart(t.parent), `${f}: a payoff outside a part`).toBe(true)
      }
    }
  })

  it('paints in the palette roles only', () => {
    for (const f of files) {
      const svg = source(f)
      expect(svg, f).not.toMatch(/\s(fill|stroke)="#/)
      for (const t of tags(svg)) {
        for (const c of classes(t)) {
          const role = c.match(/^glim-art-(?:fill|stroke)-(.+)$/)?.[1]
          if (role) expect(ROLES.has(role), `${f}: ${c}`).toBe(true)
        }
      }
    }
  })

  it('gives every picture its own ids, so any two can share a page', () => {
    const seen = new Map<string, string>()
    for (const f of files) {
      for (const [, id] of source(f).matchAll(/\sid="([^"]+)"/g)) {
        expect(seen.has(id as string), `${id} in ${f} and ${seen.get(id as string)}`).toBe(false)
        seen.set(id as string, f)
      }
    }
  })

  it('draws no outline round a body', () => {
    for (const f of files) {
      for (const t of tags(source(f))) {
        const closed = /\sd="[^"]*Z"/.test(t.attrs) || ['rect', 'circle'].includes(t.name)
        expect(closed && /\sfill="none"/.test(t.attrs), `${f}: ${t.attrs.trim().slice(0, 60)}`).toBe(false)
      }
    }
  })

  it('lays no ring of the ground round a body', () => {
    const num = (t: Tag, a: string) => Number(t.attrs.match(new RegExp(`\\s${a}="([^"]+)"`))?.[1])
    for (const f of files) {
      const all = tags(source(f))
      all.forEach((t, k) => {
        const next = all[k + 1]
        if (!next || !classes(t).includes('glim-art-fill-deep') || next.name !== t.name) return
        const ring =
          t.name === 'circle'
            ? num(t, 'cx') === num(next, 'cx') && num(t, 'cy') === num(next, 'cy') && num(t, 'r') > num(next, 'r')
            : t.name === 'rect' && num(t, 'x') < num(next, 'x') && num(t, 'y') < num(next, 'y') &&
              num(t, 'x') + num(t, 'width') > num(next, 'x') + num(next, 'width')
        expect(ring, `${f}: a ${t.name} of the ground behind a body`).toBe(false)
      })
    }
  })
})
