import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { siteConfig } from './site-config'

const FILES = [
  'src/app/layout.tsx',
  'src/app/sitemap.ts',
  'src/app/robots.ts',
  'src/app/opengraph-image.tsx',
]

describe('siteConfig', () => {
  it('exposes an absolute production origin without a trailing slash', () => {
    expect(siteConfig.url).toMatch(/^https:\/\//)
    expect(siteConfig.url).not.toMatch(/\/$/)
  })

  it('is the single source of the origin — no file hardcodes it', () => {
    for (const file of FILES) {
      const source = readFileSync(resolve(process.cwd(), file), 'utf8')
      expect(source, `${file} hardcodes the origin`).not.toContain(
        'marktaratynov.dev',
      )
    }
  })

  it('builds absolute URLs for metadata consumers', () => {
    expect(siteConfig.absoluteUrl('/')).toBe(siteConfig.url)
    expect(siteConfig.absoluteUrl('/sitemap.xml')).toBe(
      `${siteConfig.url}/sitemap.xml`,
    )
    expect(siteConfig.absoluteUrl('sitemap.xml')).toBe(
      `${siteConfig.url}/sitemap.xml`,
    )
  })
})
