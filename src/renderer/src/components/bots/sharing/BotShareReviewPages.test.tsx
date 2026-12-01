// @vitest-environment happy-dom

import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { BotShareReview } from '../../../../../shared/bots/bot-share-received'
import {
  BotShareReviewList,
  BotShareReviewOverview,
  type BotShareReviewContext
} from './BotShareReviewPages'

afterEach(cleanup)

function contextFor(files: { path: string; text: string }[]): BotShareReviewContext {
  const review: BotShareReview = {
    reviewId: 'review-1',
    shareId: 'share-1',
    versionId: 'version-1',
    publisher: 'Example Studio',
    publishedAt: '2026-11-08T00:00:00.000Z',
    bot: {
      schemaVersion: 1,
      name: 'Release notes',
      purpose: 'Writes the release notes.',
      agentHint: 'claude',
      skills: [{ name: 'changelog-style' }, { name: 'release-tone' }],
      tools: [],
      connectors: [],
      schedules: [],
      eventSuggestions: [],
      memory: []
    },
    files: files.map((file) => ({ ...file, flags: [] })),
    flags: [],
    leftOut: [],
    avatarDataUrl: null
  }
  return { review, spots: [], open: () => {}, consent: null }
}

describe('BotShareReviewList', () => {
  it('counts a skill with a single file as "1 file"', () => {
    render(
      <BotShareReviewList
        list="skills"
        ctx={contextFor([
          { path: 'skills/changelog-style/SKILL.md', text: '# Changelog style\n' },
          { path: 'skills/release-tone/SKILL.md', text: '# Release tone\n' },
          { path: 'skills/release-tone/examples.md', text: '# Examples\n' }
        ])}
      />
    )

    expect(screen.getByText('1 file')).toBeTruthy()
    expect(screen.queryByText('1 files')).toBeNull()
    expect(screen.getByText('2 files')).toBeTruthy()
  })
})

describe('BotShareReviewOverview', () => {
  it('counts a one-line SOUL.md as "1 line"', () => {
    render(
      <BotShareReviewOverview
        ctx={contextFor([{ path: 'SOUL.md', text: 'Writes the release notes.\n' }])}
      />
    )

    expect(screen.getByText('1 line')).toBeTruthy()
    expect(screen.queryByText('1 lines')).toBeNull()
  })

  it('keeps the plural for a longer SOUL.md', () => {
    render(
      <BotShareReviewOverview
        ctx={contextFor([
          { path: 'SOUL.md', text: 'Writes the release notes.\nKeeps them short.\n' }
        ])}
      />
    )

    expect(screen.getByText('2 lines')).toBeTruthy()
  })
})
