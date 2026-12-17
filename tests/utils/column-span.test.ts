import { describe, expect, test } from 'vitest'
import { FormTypes } from '@oneblink/types'
import {
  getColumnSpanClassName,
  getLastRow,
  hasColumns,
} from '../../src/utils/column-span'

const text = (
  columnSpan?: FormTypes.FormElementColumnSpan,
): FormTypes.FormElement => ({
  id: 'text',
  name: 'text',
  label: 'text',
  type: 'text',
  conditionallyShow: false,
  readOnly: false,
  required: false,
  isDataLookup: false,
  isElementLookup: false,
  columnSpan,
})

const section = (
  columnSpan?: FormTypes.FormElementColumnSpan,
): FormTypes.FormElement => ({
  id: 'section',
  label: 'section',
  type: 'section',
  conditionallyShow: false,
  isCollapsed: false,
  elements: [text(4)],
  columnSpan,
})

describe('getColumnSpanClassName', () => {
  test.each([
    [4, 'ob-element__column-span-one-third'],
    [6, 'ob-element__column-span-one-half'],
    [8, 'ob-element__column-span-two-thirds'],
    [undefined, undefined],
  ] as const)('a span of %s has the class %s', (columnSpan, expected) => {
    expect(getColumnSpanClassName(text(columnSpan))).toBe(expected)
  })

  test.each(['section', 'repeatableSet', 'form', 'infoPage', 'page'] as const)(
    '%s ignores a saved span',
    (type) => {
      expect(
        getColumnSpanClassName({
          type,
          columnSpan: 4,
        } as FormTypes.FormElement),
      ).toBeUndefined()
    },
  )
})

describe('hasColumns', () => {
  test('false when all elements are full width', () => {
    expect(hasColumns([text(), section(4)])).toBe(false)
  })

  test('true when any element is narrower than full width', () => {
    expect(hasColumns([text(), text(8)])).toBe(true)
  })

  test('false without elements', () => {
    expect(hasColumns(undefined)).toBe(false)
  })
})

describe('getLastRow', () => {
  test.each([
    { name: 'full width element', spans: [6, undefined], expected: 1 },
    { name: 'two elements that fit', spans: [undefined, 6, 6], expected: 2 },
    { name: 'three elements that fit', spans: [4, 4, 4], expected: 3 },
    {
      name: 'elements that leave space',
      spans: [undefined, 4, 4],
      expected: 2,
    },
    { name: 'element that wrapped', spans: [8, 6], expected: 1 },
    { name: 'element left over', spans: [6, 4, 4], expected: 1 },
    { name: 'no elements', spans: [], expected: 0 },
  ] as const)('$name: $spans', ({ spans, expected }) => {
    const elements = spans.map((span) => text(span))
    expect(getLastRow(elements)).toEqual(
      elements.slice(elements.length - expected),
    )
    expect(getLastRow(elements)).toHaveLength(expected)
  })

  test('elements that must be full width are on their own row', () => {
    const last = section(4)
    expect(getLastRow([text(4), last])).toEqual([last])
  })
})
