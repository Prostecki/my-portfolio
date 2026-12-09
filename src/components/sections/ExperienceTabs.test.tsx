import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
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

describe('ExperienceTabs accordion', () => {
  const headers = () =>
    screen
      .getAllByRole('button', { expanded: undefined })
      .filter((b) => b.hasAttribute('aria-expanded'))

  it('opens only the most recent role by default', () => {
    render(<ExperienceTabs experiences={experiences} education={education} />)
    const states = headers().map((b) => b.getAttribute('aria-expanded'))
    expect(states).toEqual(['true', 'false', 'false', 'false'])
  })

  it('closes the open card when another one is opened', async () => {
    const user = userEvent.setup()
    render(<ExperienceTabs experiences={experiences} education={education} />)

    await user.click(headers()[2])

    const states = headers().map((b) => b.getAttribute('aria-expanded'))
    expect(states).toEqual(['false', 'false', 'true', 'false'])
  })

  it('lets the open card be collapsed, leaving none open', async () => {
    const user = userEvent.setup()
    render(<ExperienceTabs experiences={experiences} education={education} />)

    await user.click(headers()[0])

    const states = headers().map((b) => b.getAttribute('aria-expanded'))
    expect(states).toEqual(['false', 'false', 'false', 'false'])
  })

  it('makes collapsed panels inert so their links leave the tab order', () => {
    render(<ExperienceTabs experiences={experiences} education={education} />)
    const panels = headers().map((b) =>
      document.getElementById(b.getAttribute('aria-controls')!),
    )
    expect(panels.map((p) => p!.hasAttribute('inert'))).toEqual([
      false,
      true,
      true,
      true,
    ])
  })
})
