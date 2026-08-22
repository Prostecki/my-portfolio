import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const hero = readFileSync(
  resolve(process.cwd(), 'src/components/sections/Hero.tsx'),
  'utf8',
)

// Three.js plus its react-three wrappers are ~350 KB gzipped and ~1.8 MB
// parsed. A statically imported BackgroundCanvas drags all of it into the
// first-load chunk for a decorative background.
describe('Hero first-load cost', () => {
  it('loads the WebGL background lazily', () => {
    expect(hero).not.toMatch(
      /^import\s*\{\s*BackgroundCanvas\s*\}\s*from/m,
    )
    expect(hero).toMatch(/dynamic\(/)
    expect(hero).toMatch(/BackgroundCanvas/)
  })

  it('keeps the lazy background out of the server render', () => {
    expect(hero).toMatch(/ssr:\s*false/)
  })
})

describe('Hero WebGL gating', () => {
  it('gates the dynamic import so the chunk is never fetched when unwanted', () => {
    // The chunk downloads when the component renders, so the gate has to sit
    // around <BackgroundCanvas />, not inside it.
    expect(hero).toMatch(/useHeavyVisuals/)
    expect(hero).toMatch(/\{\s*\w+\s*&&\s*<BackgroundCanvas/)
  })
})
