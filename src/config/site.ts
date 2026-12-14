/**
 * Site-wide configuration.
 *
 * Social links are optional: leave a value as `undefined` (or an empty string)
 * and the footer hides that link. Nothing here is invented — fill in only what
 * you actually want to publish.
 */
export const site = {
  name: 'Chris Quinn',
  title: 'Chris Quinn’s playground',
  description:
    'Chris Quinn’s playground, not a portfolio: things he builds to find out what happens when an idea becomes code, and a small game you can play.',
  url: 'https://chrisquinn.ie',
  path: '~/chrisquinn/playground',
  year: 2026,
  links: {
    github: 'https://github.com/chris-88',
    linkedin: undefined as string | undefined,
    email: undefined as string | undefined,
  },
  build: {
    version: __APP_VERSION__,
    sha: __COMMIT_SHA__,
    date: __BUILD_DATE__,
  },
} as const

export type SiteLinks = typeof site.links
