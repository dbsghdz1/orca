import { expect, it } from 'vitest'
import { buildMimeMessage } from './gmail-mime-message'

it("percent-encodes ' ( ) * in a non-ASCII attachment name, as RFC 8187 requires", () => {
  const message = buildMimeMessage(
    {
      to: [],
      cc: [],
      bcc: [],
      subject: 'Report',
      body: 'Attached.',
      attachments: [
        { name: '보고서(최종)*.pdf', data: Buffer.from('x') },
        { name: "l'été.pdf", data: Buffer.from('x') }
      ]
    },
    'b'
  )
  expect(message).toContain(
    "filename*=UTF-8''%EB%B3%B4%EA%B3%A0%EC%84%9C%28%EC%B5%9C%EC%A2%85%29%2A.pdf"
  )
  expect(message).toContain("filename*=UTF-8''l%27%C3%A9t%C3%A9.pdf")
})
