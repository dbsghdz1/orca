import { expect, it, vi } from 'vitest'

const state = vi.hoisted(() => {
  const holder: { actionState: unknown } = { actionState: null }
  return holder
})
vi.mock('../actions/browser-extension-action-icon', () => ({}))
vi.mock('../actions/browser-extension-action-registry', () => ({
  getBrowserExtensionActionState: () => state.actionState
}))
vi.mock('../tabs-and-windows/browser-extension-tab-model', () => ({}))
vi.mock('../actions/browser-extension-toolbar-pins', () => ({}))
vi.mock('../actions/browser-extension-popup-request', () => ({}))
vi.mock('../tabs-and-windows/browser-extension-agent-caller', () => ({}))

import {
  BrowserExtensionActionState,
  readManifestActionDefaults
} from '../actions/browser-extension-action-state'
import {
  getBrowserExtensionNamespace,
  type BrowserExtensionCaller
} from '../api-runtime/browser-extension-namespace-registry'
import { registerActionNamespace } from './action'

const EXTENSION_ID = 'a'.repeat(32)

function readPopup(defaultPopup: string): unknown {
  const manifest = { action: { default_popup: defaultPopup } }
  state.actionState = new BrowserExtensionActionState(readManifestActionDefaults(manifest, 'Notes'))
  registerActionNamespace()
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: getPopup reads only the extension's id and the profile id.
  const caller = {
    extension: { id: EXTENSION_ID, manifest },
    browserProfileId: 'profile'
  } as unknown as BrowserExtensionCaller
  return getBrowserExtensionNamespace('action')?.methods.getPopup.invoke(caller, [{}])
}

it('reports a manifest popup written with a leading slash as one extension URL, as Chrome does', () => {
  expect(readPopup('/popup/index.html')).toBe(`chrome-extension://${EXTENSION_ID}/popup/index.html`)
  expect(readPopup('popup/index.html')).toBe(`chrome-extension://${EXTENSION_ID}/popup/index.html`)
})
