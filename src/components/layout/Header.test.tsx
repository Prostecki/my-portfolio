import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Header } from './Header'

vi.mock('@/components/mode-toggle', () => ({
  ModeToggle: () => <button type="button">Toggle theme</button>,
}))

describe('Header mobile menu', () => {
  // jsdom sets the `inert` attribute but does not implement its focus
  // semantics, so tabbing cannot be asserted here — only the markup that
  // makes the browser skip the overlay.
  it('marks the closed overlay inert and leaves no manual tabindex behind', () => {
    render(<Header />)

    const overlay = screen.getByTestId('mobile-menu')
    expect(overlay).toHaveAttribute('inert')

    const focusables = overlay.querySelectorAll('a, button')
    expect(focusables.length).toBeGreaterThan(0)
    for (const el of focusables) {
      expect(el).not.toHaveAttribute('tabindex')
    }
  })

  it('makes the overlay reachable once opened', async () => {
    const user = userEvent.setup()
    render(<Header />)

    await user.click(screen.getByRole('button', { name: /open menu/i }))

    const overlay = screen.getByTestId('mobile-menu')
    expect(overlay).not.toHaveAttribute('inert')
  })

  it('marks the menu button state for assistive tech', async () => {
    const user = userEvent.setup()
    render(<Header />)

    const button = screen.getByRole('button', { name: /open menu/i })
    expect(button).toHaveAttribute('aria-expanded', 'false')
    expect(button).toHaveAttribute('aria-controls', 'mobile-menu')

    await user.click(button)
    expect(
      screen.getByRole('button', { name: /close menu/i }),
    ).toHaveAttribute('aria-expanded', 'true')
  })
})

describe('Header scroll listener', () => {
  it('registers the scroll listener as passive', () => {
    const spy = vi.spyOn(window, 'addEventListener')
    render(<Header />)

    const scrollCall = spy.mock.calls.find(([type]) => type === 'scroll')
    expect(scrollCall).toBeDefined()
    expect(scrollCall?.[2]).toMatchObject({ passive: true })

    spy.mockRestore()
  })
})
