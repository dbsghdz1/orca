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

it('rejects a fully transparent badge text color and keeps the one before it, as Chrome does', () => {
  const actionState = new BrowserExtensionActionState(readManifestActionDefaults({}, 'Notes'))
  state.actionState = actionState
  registerActionNamespace()
  // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: setBadgeTextColor reads only the extension and the profile id.
  const caller = {
    extension: { id: 'a'.repeat(32), manifest: {} },
    browserProfileId: 'profile'
  } as unknown as BrowserExtensionCaller
  const setBadgeTextColor = (color: unknown): unknown =>
    getBrowserExtensionNamespace('action')?.methods.setBadgeTextColor.invoke(caller, [{ color }])

  setBadgeTextColor('#ffffff')
  expect(() => setBadgeTextColor([255, 255, 255, 0])).toThrow(
    'The color specification could not be parsed.'
  )
  expect(() => setBadgeTextColor('#0000')).toThrow('The color specification could not be parsed.')

  expect(actionState.get().badgeTextColor).toEqual([255, 255, 255, 255])
})
