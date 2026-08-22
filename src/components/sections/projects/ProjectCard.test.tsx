import { describe, it, expect } from 'vitest'
import { createRef } from 'react'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ProjectCard } from './ProjectCard'
import type { Project } from './data'

const project: Project = {
  title: 'Test Project',
  description: 'A project used for testing card interaction.',
  image: '/test.webp',
  tags: ['React', 'TypeScript'],
  link: 'https://example.com',
  github: 'https://github.com/example/repo',
}

function renderCard(overrides: Partial<Project> = {}) {
  return render(
    <ProjectCard
      project={{ ...project, ...overrides }}
      priority={false}
      inView
      cardRef={createRef<HTMLElement>()}
      reduceMotion
    />,
  )
}

describe('ProjectCard keyboard access', () => {
  it('keeps focus inside the card when tabbing into it', async () => {
    const user = userEvent.setup()
    renderCard()

    await user.tab()

    expect(document.activeElement).not.toBe(document.body)
    const card = screen.getByRole('article')
    expect(card.contains(document.activeElement)).toBe(true)
  })

  it('exposes the project and github links to the keyboard', async () => {
    const user = userEvent.setup()
    renderCard()

    const reached = new Set<string>()
    for (let i = 0; i < 6; i++) {
      await user.tab()
      const active = document.activeElement
      if (active instanceof HTMLAnchorElement) reached.add(active.href)
      if (!screen.getByRole('article').contains(active)) break
    }

    expect(reached).toContain('https://example.com/')
    expect(reached).toContain('https://github.com/example/repo')
  })

  it('does not leave unreachable tabIndex=-1 anchors in the card', () => {
    renderCard()

    const anchors = Array.from(
      screen.getByRole('article').querySelectorAll('a'),
    )
    expect(anchors.length).toBeGreaterThan(0)
    for (const anchor of anchors) {
      expect(anchor.tabIndex).toBeGreaterThanOrEqual(0)
    }
  })
})
