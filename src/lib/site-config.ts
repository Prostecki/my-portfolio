const DEFAULT_URL = 'https://marktaratynov.dev'

function normalize(url: string) {
  return url.replace(/\/+$/, '')
}

const url = normalize(process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_URL)

export const siteConfig = {
  url,
  name: 'Mark Taratynov',
  title: 'Mark Taratynov | Fullstack Software Engineer',
  description:
    'Fullstack Software Engineer in Stockholm. React, TypeScript, Python, and GCP. GCP ACE certified — view projects and get in touch.',
  shortDescription:
    'Fullstack Software Engineer in Stockholm. React, TypeScript, Python, and GCP. GCP ACE certified.',
  absoluteUrl(path: string) {
    if (!path || path === '/') return url
    return `${url}/${path.replace(/^\/+/, '')}`
  },
} as const
