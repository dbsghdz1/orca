import { expect, it, vi } from 'vitest'

const state = vi.hoisted(() => {
  const holder: { actionState: unknown } = { actionState: null }
  return holder
})
vi.mock('../actions/browser-extension-action-icon', () => ({}))
vi.mock('../actions/browser-extension-action-registry', () => ({
  getBrowserExtensionActionState: () => state.actionState,
  notifyBrowserExtensionActionsChanged: vi.fn()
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

it('rejects badge text over 100 bytes and keeps the text before it, as Chrome does', () => {
  const actionState = new BrowserExtensionActionState(readManifestActionDefaults({}, 'Notes'))
  state.actionState = actionState
  registerActionNamespace()
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: setBadgeText reads only the extension and the profile id.
  const caller = {
    extension: { id: 'a'.repeat(32), manifest: {} },
    browserProfileId: 'profile'
  } as unknown as BrowserExtensionCaller
  const setBadgeText = (text: string): unknown =>
    getBrowserExtensionNamespace('action')?.methods.setBadgeText.invoke(caller, [{ text }])

  setBadgeText('9'.repeat(100))
  expect(() => setBadgeText('9'.repeat(101))).toThrow(
    'Badge text size is 101 bytes which exceeds the limit of 100 bytes.'
  )
  expect(() => setBadgeText('é'.repeat(51))).toThrow(
    'Badge text size is 102 bytes which exceeds the limit of 100 bytes.'
  )

  expect(actionState.get().badgeText).toBe('9'.repeat(100))
})
