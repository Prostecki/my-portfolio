import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import config from '../../next.config'

type HeaderEntry = { key: string; value: string }

async function headersFor(path: string): Promise<HeaderEntry[]> {
  const groups = (await config.headers?.()) ?? []
  return groups
    .filter((group) => new RegExp(group.source.replace('(.*)', '.*')).test(path))
    .flatMap((group) => group.headers as HeaderEntry[])
}

describe('image security', () => {
  it('sandboxes SVGs, since dangerouslyAllowSVG is enabled', () => {
    expect(config.images?.dangerouslyAllowSVG).toBe(true)
    expect(config.images?.contentSecurityPolicy).toBeDefined()
    expect(config.images?.contentSecurityPolicy).toContain("script-src 'none'")
    expect(config.images?.contentSecurityPolicy).toContain('sandbox')
  })
})

describe('response headers', () => {
  it('keeps the existing hardening headers', async () => {
    const headers = await headersFor('/')
    const keys = headers.map((h) => h.key)
    expect(keys).toEqual(
      expect.arrayContaining([
        'X-Frame-Options',
        'X-Content-Type-Options',
        'Referrer-Policy',
        'Permissions-Policy',
      ]),
    )
  })

  it('sends a Content-Security-Policy', async () => {
    const headers = await headersFor('/')
    const csp = headers.find((h) => h.key === 'Content-Security-Policy')
    expect(csp).toBeDefined()
    expect(csp!.value).toContain("default-src 'self'")
    expect(csp!.value).toContain("frame-ancestors 'none'")
    // The contact form posts to Telegram from the server, but the page itself
    // must be able to reach its own API route.
    expect(csp!.value).toContain("connect-src 'self'")
  })
})

describe('app router error boundaries', () => {
  it('ships an error boundary and a 404 page', () => {
    expect(existsSync(resolve(process.cwd(), 'src/app/error.tsx'))).toBe(true)
    expect(existsSync(resolve(process.cwd(), 'src/app/not-found.tsx'))).toBe(true)
  })
})
