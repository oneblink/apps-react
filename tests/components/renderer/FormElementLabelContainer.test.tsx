import { describe, expect, test } from 'vitest'
import { getPlainText } from '../../../src/components/renderer/FormElementLabelContainer'

describe('getPlainText', () => {
  test('separates paragraphs', () => {
    expect(getPlainText('<p>One</p><p>Two</p>')).toBe('One Two')
  })

  test('separates list items', () => {
    expect(getPlainText('<ul><li>One</li><li>Two</li></ul>')).toBe('One Two')
  })

  test('separates text from a nested list', () => {
    expect(
      getPlainText('<ul><li>One<ul><li>Two</li></ul></li><li>Three</li></ul>'),
    ).toBe('One Two Three')
  })

  test('separates text from a following block', () => {
    expect(getPlainText('<div>One<p>Two</p></div>')).toBe('One Two')
  })

  test('converts line breaks to spaces', () => {
    expect(getPlainText('One<br>Two<br/>Three')).toBe('One Two Three')
  })

  test('keeps link text and inline formatting without extra spaces', () => {
    expect(getPlainText('<p>See <a href="#x">the <b>guide</b></a>.</p>')).toBe(
      'See the guide.',
    )
  })

  test('drops content from tags that are not allowed', () => {
    expect(getPlainText('<p>Hint</p><script>alert(1)</script>')).toBe('Hint')
  })

  test('returns an empty string for empty hints', () => {
    expect(getPlainText('')).toBe('')
  })
})
