import { describe, expect, it } from 'vitest'
import {
  containsBrowserExtensionPermissions,
  planBrowserExtensionPermissionRequest
} from './browser-extension-permission-grants'

const NO_GRANTS = { grantedPermissions: [], grantedOrigins: [] }

describe('extension origin permissions ignore the path, as Chrome does', () => {
  it('lets an extension request an origin under an optional pattern written without /*', () => {
    const manifest = { optional_permissions: ['http://*/', 'https://*/'] }
    expect(
      planBrowserExtensionPermissionRequest(manifest, NO_GRANTS, {
        origins: ['https://example.com/*']
      })
    ).toEqual({ kind: 'prompt', add: { permissions: [], origins: ['https://example.com/*'] } })
  })

  it('reports a host permission as held whatever path the question names', () => {
    const manifest = { host_permissions: ['https://www.google.com/'] }
    expect(
      containsBrowserExtensionPermissions(manifest, NO_GRANTS, {
        origins: ['https://www.google.com/*']
      })
    ).toBe(true)
    expect(
      containsBrowserExtensionPermissions(manifest, NO_GRANTS, {
        origins: ['https://www.google.com/maps']
      })
    ).toBe(true)
  })

  it('keeps refusing origins on another host or scheme', () => {
    const manifest = {
      host_permissions: ['https://www.google.com/'],
      optional_host_permissions: ['https://*.example.com/']
    }
    expect(
      planBrowserExtensionPermissionRequest(manifest, NO_GRANTS, {
        origins: ['https://example.org/*']
      })
    ).toEqual({
      kind: 'invalid',
      error: 'Only permissions specified in the manifest may be requested.'
    })
    expect(
      containsBrowserExtensionPermissions(manifest, NO_GRANTS, {
        origins: ['http://www.google.com/*']
      })
    ).toBe(false)
    expect(
      containsBrowserExtensionPermissions(manifest, NO_GRANTS, {
        origins: ['https://mail.example.com/*']
      })
    ).toBe(false)
  })
})
