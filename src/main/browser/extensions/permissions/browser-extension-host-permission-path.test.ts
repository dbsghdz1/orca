import { describe, expect, it } from 'vitest'
import { hasBrowserExtensionHostPermission } from './browser-extension-permission-grants'

describe('hasBrowserExtensionHostPermission', () => {
  it('covers every path on the host, since Chrome ignores the path of a host permission', () => {
    const patterns = ['https://api.example.com/', '*://*.example.org/app/*']
    expect(
      hasBrowserExtensionHostPermission(patterns, 'https://api.example.com/v1/session?id=1')
    ).toBe(true)
    expect(hasBrowserExtensionHostPermission(patterns, 'https://api.example.com/')).toBe(true)
    expect(hasBrowserExtensionHostPermission(patterns, 'http://mail.example.org/inbox')).toBe(true)
  })

  it('keeps refusing other hosts and schemes', () => {
    const patterns = ['https://api.example.com/', '*://*.example.org/app/*']
    expect(hasBrowserExtensionHostPermission(patterns, 'https://example.com/v1/session')).toBe(
      false
    )
    expect(hasBrowserExtensionHostPermission(patterns, 'http://api.example.com/v1/session')).toBe(
      false
    )
    expect(hasBrowserExtensionHostPermission(patterns, 'https://badexample.org/app/')).toBe(false)
  })

  it('keeps matching <all_urls> and patterns that already end in /*', () => {
    expect(hasBrowserExtensionHostPermission(['<all_urls>'], 'https://example.com/a/b')).toBe(true)
    expect(hasBrowserExtensionHostPermission(['https://*/*'], 'https://example.com/a/b')).toBe(true)
    expect(hasBrowserExtensionHostPermission([], 'https://example.com/a/b')).toBe(false)
  })
})
