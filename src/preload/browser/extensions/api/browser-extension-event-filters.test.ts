import { describe, expect, it } from 'vitest'
import { passesBrowserExtensionEventFilter } from './browser-extension-event-filters'

function passes(url: string, filter: Record<string, unknown>): boolean {
  return passesBrowserExtensionEventFilter('webNavigation', [{ url }], { url: [filter] })
}

describe('passesBrowserExtensionEventFilter', () => {
  it('applies originAndPathMatches to the URL without its query and fragment', () => {
    const filter = { originAndPathMatches: '^https://example\\.com/app/[0-9]+$' }
    expect(passes('https://example.com/app/42?tab=files#top', filter)).toBe(true)
    expect(passes('https://example.com/settings', filter)).toBe(false)
    expect(passes('https://other.test/app/42', filter)).toBe(false)
  })

  it('keeps matching the full URL with urlMatches', () => {
    const filter = { urlMatches: 'tab=files$' }
    expect(passes('https://example.com/app/42?tab=files#top', filter)).toBe(true)
    expect(passes('https://example.com/app/42', filter)).toBe(false)
  })
})
