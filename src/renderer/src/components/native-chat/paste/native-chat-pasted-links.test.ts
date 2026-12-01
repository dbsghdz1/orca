// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import { withPastedLinks } from './native-chat-pasted-links'

it('keeps a link whose label runs into Korean or Japanese text', () => {
  expect(
    withPastedLinks(
      '설치 가이드는 GitHub에서 볼 수 있습니다',
      '<a href="https://example.com/guide">설치 가이드</a>는 <a href="https://github.com/">GitHub</a>에서 볼 수 있습니다'
    )
  ).toBe(
    '[설치 가이드](https://example.com/guide)는 [GitHub](https://github.com/)에서 볼 수 있습니다'
  )
  expect(
    withPastedLinks(
      '詳しくはドキュメントを参照',
      '詳しくは<a href="https://example.com/docs">ドキュメント</a>を参照'
    )
  ).toBe('詳しくは[ドキュメント](https://example.com/docs)を参照')
  expect(withPastedLinks('Docs', '<a href="https://example.com/">Doc</a>s')).toBe('Docs')
})
