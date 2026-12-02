import { describe, expect, it } from 'vitest'
import { passesBrowserExtensionEventFilter } from './browser-extension-event-filters'

function passes(url: string, urls: string[]): boolean {
  return passesBrowserExtensionEventFilter('webRequest', [{ url, type: 'xmlhttprequest' }], {
    urls
  })
}

describe('passesBrowserExtensionEventFilter webRequest url patterns', () => {
  it('matches a /* pattern against its directory without the trailing slash', () => {
    expect(passes('https://api.example.com/v1', ['https://api.example.com/v1/*'])).toBe(true)
    expect(passes('https://api.example.com/v1/users', ['https://api.example.com/v1/*'])).toBe(true)
  })

  it('still rejects other paths that only share the prefix', () => {
    expect(passes('https://api.example.com/v10', ['https://api.example.com/v1/*'])).toBe(false)
    expect(passes('https://api.example.com/v1?page=2', ['https://api.example.com/v1/*'])).toBe(
      false
    )
  })
})
