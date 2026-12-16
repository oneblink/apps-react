import { describe, expect, test } from 'vitest'
import { FormTypes } from '@oneblink/types'
import {
  getColumnSpan,
  getColumnSpanClassName,
  hasColumns,
  isColumnSpanAllowed,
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
  elements: [],
  columnSpan,
})

describe('isColumnSpanAllowed', () => {
  test.each([
    ['text', true],
    ['section', false],
    ['repeatableSet', false],
    ['form', false],
    ['infoPage', false],
    ['page', false],
  ] as const)('%s allowed: %s', (type, expected) => {
    expect(isColumnSpanAllowed({ type } as FormTypes.FormElement)).toBe(
      expected,
    )
  })
})

describe('getColumnSpan', () => {
  test('elements without a span are full width', () => {
    expect(getColumnSpan(text())).toBe(3)
  })

  test('elements with a span use it', () => {
    expect(getColumnSpan(text(1.5))).toBe(1.5)
  })

  test('elements that must be full width ignore a stored span', () => {
    expect(getColumnSpan(section(1))).toBe(3)
  })
})

describe('getColumnSpanClassName', () => {
  test.each([
    [1, 'ob-element__column-span-one-third'],
    [1.5, 'ob-element__column-span-one-half'],
    [2, 'ob-element__column-span-two-thirds'],
    [3, undefined],
    [undefined, undefined],
  ] as const)('a span of %s has the class %s', (columnSpan, expected) => {
    expect(getColumnSpanClassName(text(columnSpan))).toBe(expected)
  })
})

describe('hasColumns', () => {
  test('false when all elements are full width', () => {
    expect(hasColumns([text(), text(3), section(1)])).toBe(false)
  })

  test('true when any element is narrower than full width', () => {
    expect(hasColumns([text(), text(2)])).toBe(true)
  })

  test('false without elements', () => {
    expect(hasColumns(undefined)).toBe(false)
  })
})
