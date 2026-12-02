import { expect, it } from 'vitest'
import { detectFilePathSegments } from './markdown-file-path-detection'

function linkedPaths(text: string): string[] {
  return detectFilePathSegments(text).flatMap((segment) =>
    segment.type === 'file' ? [segment.path] : []
  )
}

it('does not link the tail of a path after a folder written in brackets', () => {
  expect(linkedPaths('Updated mobile/app/h/[hostId]/index.tsx today')).toEqual([])
  expect(linkedPaths('See src/routes/(auth)/login/page.svelte')).toEqual([])
  expect(linkedPaths('Open {workspace}/src/main.ts')).toEqual([])
})

it('still links a path that follows an opening bracket or a space', () => {
  expect(linkedPaths('(src/a.ts) and [docs/guide.md]')).toEqual(['src/a.ts', 'docs/guide.md'])
  expect(linkedPaths('at /abs/path/a.ts:12')).toEqual(['/abs/path/a.ts:12'])
})
