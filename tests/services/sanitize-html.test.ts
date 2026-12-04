import sanitizeHtml from 'sanitize-html'
import { describe, expect, test } from 'vitest'
import sanitizeHtmlStandard, {
  tagDisplay,
} from '../../src/services/sanitize-html'

describe('allowlist', () => {
  test('matches the sanitize-html defaults plus the product additions', () => {
    // If this fails after upgrading sanitize-html, review the new default tags
    // and add them to tagDisplay (with a display value) if they should be allowed.
    const expected = new Set([
      ...sanitizeHtml.defaults.allowedTags,
      'u',
      'span',
      'h1',
      'h2',
      'img',
    ])
    expect(Object.keys(tagDisplay).sort()).toEqual([...expected].sort())
  })

  test('strips tags that are not allowed', () => {
    expect(sanitizeHtmlStandard('<p>Hi</p><iframe src="x"></iframe>')).toBe(
      '<p>Hi</p>',
    )
  })
})
