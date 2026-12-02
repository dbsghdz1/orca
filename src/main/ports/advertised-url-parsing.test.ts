import { expect, it } from 'vitest'
import { classifyHost, extractUrlCandidates } from './advertised-url-parsing'

it('keeps the closing bracket of IPv6 hosts while trimming trailing punctuation', () => {
  expect(
    extractUrlCandidates(
      'http://[::1] (http://[::1]). [https://[::1]] http://localhost] http://[::1]/x]'
    ).map(String)
  ).toEqual([
    'http://[::1]/',
    'http://[::1]/',
    'https://[::1]/',
    'http://localhost/',
    'http://[::1]/x'
  ])
})

it('treats every 127.0.0.0/8 address as loopback, not as a public IP', () => {
  expect(['127.0.0.1', '127.0.1.1', '127.0.0.2', '127.255.255.254'].map(classifyHost)).toEqual([
    'loopback',
    'loopback',
    'loopback',
    'loopback'
  ])
  expect(classifyHost('128.0.0.1')).toBe('public-ip')
  expect(classifyHost('127.example.com')).toBe('custom')
})
