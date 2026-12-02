import { describe, expect, it } from 'vitest'
import {
  browserExtensionHostWarning,
  newBrowserExtensionWarnings
} from './browser-extension-permission-warnings'

describe('browser extension host warnings', () => {
  it('does not read a file:// pattern as access to every website', () => {
    expect(browserExtensionHostWarning(['file:///*', 'https://docs.example.com/*'])).toEqual({
      kind: 'sites',
      hosts: ['docs.example.com']
    })
    expect(browserExtensionHostWarning(['file:///*'])).toBeNull()
  })

  it('holds an update that adds a site when the installed version also matched file:// pages', () => {
    const granted = {
      permissions: [],
      hostPermissions: ['file:///*', 'https://docs.example.com/*']
    }
    const candidate = {
      permissions: [],
      hostPermissions: [...granted.hostPermissions, 'https://bank.example.com/*']
    }
    expect(newBrowserExtensionWarnings(candidate, granted)).toEqual({
      permissions: [],
      hostPermissions: ['https://bank.example.com/*']
    })
  })

  it('does not hold an update that only adds a file:// pattern', () => {
    const granted = { permissions: [], hostPermissions: ['https://docs.example.com/*'] }
    const candidate = {
      permissions: [],
      hostPermissions: ['file:///*', 'https://docs.example.com/*']
    }
    expect(newBrowserExtensionWarnings(candidate, granted)).toEqual({
      permissions: [],
      hostPermissions: []
    })
  })
})
