import { describe, expect, it } from 'vitest'
import { isFilePathCodeSpan } from './markdown-file-path-detection'

describe('isFilePathCodeSpan', () => {
  it('reads a bare file name with a known extension as a file', () => {
    expect(isFilePathCodeSpan('notes.md')).toBe(true)
    expect(isFilePathCodeSpan('app.config.ts:12')).toBe(true)
  })

  it('reads a bare file name written outside ASCII as a file', () => {
    expect(isFilePathCodeSpan('회의록.md')).toBe(true)
    expect(isFilePathCodeSpan('회의록.md'.normalize('NFD'))).toBe(true)
    expect(isFilePathCodeSpan('résumé.md'.normalize('NFD'))).toBe(true)
    expect(isFilePathCodeSpan('設計メモ_v2.txt:3')).toBe(true)
  })

  it('leaves a glob, a placeholder and an unknown extension as code', () => {
    expect(isFilePathCodeSpan('*.md')).toBe(false)
    expect(isFilePathCodeSpan('<이름>.md')).toBe(false)
    expect(isFilePathCodeSpan('회의록.hwp')).toBe(false)
  })
})
