import { describe, expect, it } from 'vitest'
import { describeBrowserExtensionAccess } from './browser-extension-permission-messages'

const english = (_key: string, fallback: string): string => fallback

describe('describeBrowserExtensionAccess', () => {
  it('lists the history warning once when an extension asks to read and to change history', () => {
    expect(describeBrowserExtensionAccess(['tabs', 'history'], [], english)).toEqual([
      'Read and change your browsing history'
    ])
    expect(describeBrowserExtensionAccess(['history', 'webNavigation'], [], english)).toEqual([
      'Read and change your browsing history'
    ])
  })

  it('keeps the read warning when nothing asks to change history', () => {
    expect(describeBrowserExtensionAccess(['tabs', 'downloads'], [], english)).toEqual([
      'Read your browsing history',
      'Manage your downloads'
    ])
  })
})
