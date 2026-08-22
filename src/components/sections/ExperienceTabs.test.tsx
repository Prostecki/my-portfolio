import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { render, screen } from '@testing-library/react'
import { ExperienceTabs } from './ExperienceTabs'
import { experiences, education } from './experience-data'

const source = readFileSync(
  resolve(process.cwd(), 'src/components/sections/ExperienceTabs.tsx'),
  'utf8',
)

describe('ExperienceTabs logos', () => {
  it('serves logos through next/image instead of a raw <img>', () => {
    expect(source).not.toMatch(/<img\b/)
    expect(source).toMatch(/from ["']next\/image["']/)
  })

  it('gives the logo intrinsic dimensions so it reserves layout space', () => {
    expect(source).toMatch(/width=\{\d+\}/)
    expect(source).toMatch(/height=\{\d+\}/)
  })

  it('still renders a labelled logo for every company that has one', () => {
    render(<ExperienceTabs experiences={experiences} education={education} />)
    const withLogos = experiences.filter((e) => e.logo)
    expect(withLogos.length).toBeGreaterThan(0)
    for (const exp of withLogos) {
      expect(
        screen.getAllByAltText(`${exp.company} logo`).length,
      ).toBeGreaterThan(0)
    }
  })
})
