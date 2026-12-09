import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { Skills } from './Skills'
import { SKILL_LINKS } from './skill-links'

describe('Skills badges', () => {
  it('renders every badge as an external documentation link', () => {
    const { container } = render(<Skills />)
    const badges = Array.from(container.querySelectorAll('[data-slot="badge"]'))
    expect(badges.length).toBeGreaterThan(0)

    for (const badge of badges) {
      expect(badge.tagName, badge.textContent ?? '').toBe('A')
      const href = badge.getAttribute('href') ?? ''
      expect(href, badge.textContent ?? '').toMatch(/^https:\/\//)
      expect(badge.getAttribute('target')).toBe('_blank')
      expect(badge.getAttribute('rel')).toContain('noopener')
    }
  })

  it('has no unused entries in the link map', () => {
    const { container } = render(<Skills />)
    const labels = new Set(
      Array.from(container.querySelectorAll('[data-slot="badge"]')).map(
        (b) => b.textContent,
      ),
    )
    for (const key of Object.keys(SKILL_LINKS)) {
      expect(labels.has(key), `unused link: ${key}`).toBe(true)
    }
  })
})
