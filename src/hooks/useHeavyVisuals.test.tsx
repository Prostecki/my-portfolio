import { describe, it, expect, afterEach, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useHeavyVisuals } from './useHeavyVisuals'

type Listener = () => void

function mockMatchMedia(matches: Record<string, boolean>) {
  const listeners = new Map<string, Set<Listener>>()
  window.matchMedia = ((query: string) => ({
    get matches() {
      return matches[query] ?? false
    },
    media: query,
    onchange: null,
    addEventListener: (_: string, cb: Listener) => {
      if (!listeners.has(query)) listeners.set(query, new Set())
      listeners.get(query)!.add(cb)
    },
    removeEventListener: (_: string, cb: Listener) => {
      listeners.get(query)?.delete(cb)
    },
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia

  return (query: string, value: boolean) => {
    matches[query] = value
    act(() => listeners.get(query)?.forEach((cb) => cb()))
  }
}

const TOUCH = '(hover: none) and (pointer: coarse)'
const REDUCED = '(prefers-reduced-motion: reduce)'

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('useHeavyVisuals', () => {
  it('allows WebGL on a pointer device with no constraints', () => {
    mockMatchMedia({ [TOUCH]: false, [REDUCED]: false })
    const { result } = renderHook(() => useHeavyVisuals())
    expect(result.current).toBe(true)
  })

  it('blocks WebGL on touch devices — it costs bandwidth and battery there', () => {
    mockMatchMedia({ [TOUCH]: true, [REDUCED]: false })
    const { result } = renderHook(() => useHeavyVisuals())
    expect(result.current).toBe(false)
  })

  it('blocks WebGL when the user asked for reduced motion', () => {
    mockMatchMedia({ [TOUCH]: false, [REDUCED]: true })
    const { result } = renderHook(() => useHeavyVisuals())
    expect(result.current).toBe(false)
  })

  it('blocks WebGL when the browser reports Save-Data', () => {
    mockMatchMedia({ [TOUCH]: false, [REDUCED]: false })
    vi.stubGlobal('navigator', { ...navigator, connection: { saveData: true } })
    const { result } = renderHook(() => useHeavyVisuals())
    expect(result.current).toBe(false)
  })

  it('reacts when the device switches to a coarse pointer', () => {
    const set = mockMatchMedia({ [TOUCH]: false, [REDUCED]: false })
    const { result } = renderHook(() => useHeavyVisuals())
    expect(result.current).toBe(true)
    set(TOUCH, true)
    expect(result.current).toBe(false)
  })

  it('returns false during SSR so the server never renders a canvas', () => {
    expect(useHeavyVisuals.serverSnapshot).toBe(false)
  })
})
