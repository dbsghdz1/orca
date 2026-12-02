import { describe, expect, it } from 'vitest'
import type { StoredContextMenuItem } from '../profile-storage/browser-extension-profile-state-store'
import {
  contextMenuTargetForChecks,
  visibleContextMenuTree,
  type ContextMenuParamsLike
} from './browser-extension-context-menu-target'

const PAGE_URL = 'https://news.example/front'

function menuItem(properties: Partial<StoredContextMenuItem>): StoredContextMenuItem {
  return {
    id: 'item',
    type: 'normal',
    title: 'Item',
    contexts: ['page'],
    enabled: true,
    visible: true,
    ...properties
  }
}

function shown(item: StoredContextMenuItem, params: ContextMenuParamsLike): boolean {
  const target = contextMenuTargetForChecks(params, PAGE_URL, false)
  return visibleContextMenuTree([item], target).length === 1
}

describe('extension menu item targetUrlPatterns', () => {
  const linkedImage: ContextMenuParamsLike = {
    linkURL: 'https://video.example/watch?v=1',
    srcURL: 'https://thumbnails.example/1.jpg',
    mediaType: 'image'
  }

  it('checks a link item against the link, not the image inside it', () => {
    const item = menuItem({ contexts: ['link'], targetUrlPatterns: ['https://video.example/*'] })
    expect(shown(item, linkedImage)).toBe(true)
    expect(shown(item, { linkURL: 'https://video.example/watch?v=1' })).toBe(true)
    expect(shown(item, { linkURL: 'https://other.example/' })).toBe(false)
  })

  it('checks an image item against the image, not the link around it', () => {
    const item = menuItem({
      contexts: ['image'],
      targetUrlPatterns: ['https://thumbnails.example/*']
    })
    expect(shown(item, linkedImage)).toBe(true)
    expect(shown(item, { srcURL: 'https://other.example/2.jpg', mediaType: 'image' })).toBe(false)
  })

  it('hides a link and image item only when neither target matches', () => {
    const item = menuItem({
      contexts: ['link', 'image'],
      targetUrlPatterns: ['https://thumbnails.example/*']
    })
    expect(shown(item, linkedImage)).toBe(true)
    expect(shown(item, { ...linkedImage, srcURL: 'https://other.example/2.jpg' })).toBe(false)
  })

  it('does not apply targetUrlPatterns to contexts without a target URL', () => {
    const item = menuItem({
      contexts: ['selection'],
      targetUrlPatterns: ['https://video.example/*']
    })
    expect(shown(item, { selectionText: 'orca', linkURL: 'https://other.example/' })).toBe(true)
    expect(shown(item, { linkURL: 'https://video.example/watch?v=1' })).toBe(false)
  })
})
