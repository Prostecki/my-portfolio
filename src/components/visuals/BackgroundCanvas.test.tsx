import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const source = readFileSync(
  resolve(process.cwd(), 'src/components/visuals/BackgroundCanvas.tsx'),
  'utf8',
)

// The star field is a WebGL scene — jsdom cannot run it, so these guard the
// structural mistakes that silently degrade it.
describe('BackgroundCanvas star layers', () => {
  it('gives every animated Points layer its own position buffer', () => {
    const buffers = [...source.matchAll(/<Points[^>]*positions=\{(\w+)\}/g)].map(
      (m) => m[1],
    )

    expect(buffers.length).toBeGreaterThan(1)
    expect(new Set(buffers).size).toBe(buffers.length)
  })

  it('animates every Points layer instead of leaving static duplicates', () => {
    const layers = [...source.matchAll(/<Points([^>]*)>/g)].map((m) => m[1])

    expect(layers.length).toBeGreaterThan(1)
    for (const layer of layers) {
      expect(layer).toMatch(/ref=\{/)
    }
  })

  it('does not pin the render loop to "always"', () => {
    expect(source).not.toMatch(/frameloop="always"/)
  })
})

describe('BackgroundCanvas render loop', () => {
  it('unmounts the canvas when the hero is scrolled out of view', () => {
    expect(source).toMatch(/IntersectionObserver/)
    expect(source).toMatch(/inView\s*&&/)
  })
})
