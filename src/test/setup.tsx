import '@testing-library/jest-dom'
import { vi } from 'vitest'

// jsdom has no matchMedia — useTouchDevice and useReducedMotion rely on it.
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

// jsdom has no IntersectionObserver — the projects carousel registers one per card.
if (!('IntersectionObserver' in window)) {
  class MockIntersectionObserver implements IntersectionObserver {
    readonly root = null
    readonly rootMargin = ''
    readonly thresholds: ReadonlyArray<number> = []
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords(): IntersectionObserverEntry[] {
      return []
    }
  }
  const ctor = MockIntersectionObserver as unknown as typeof IntersectionObserver
  ;(window as Window & typeof globalThis).IntersectionObserver = ctor
  globalThis.IntersectionObserver = ctor
}

// next/image needs a real Next runtime; render a plain img in tests.
vi.mock('next/image', () => ({
  default: ({
    src,
    alt,
    ...props
  }: {
    src: string
    alt: string
    [key: string]: unknown
  }) => {
    const { fill, priority, sizes, ...rest } = props as Record<string, unknown>
    void fill
    void priority
    void sizes
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} {...rest} />
  },
}))
