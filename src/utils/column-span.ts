import { FormTypes } from '@oneblink/types'

/** Elements without a `columnSpan` span the full width of their parent */
const FULL_COLUMN_SPAN: FormTypes.FormElementColumnSpan = 3

/**
 * Element types that are always full width. Their child elements can still be
 * narrower
 */
const FULL_WIDTH_ELEMENT_TYPES: FormTypes.FormElement['type'][] = [
  'section',
  'repeatableSet',
  'form',
  'infoPage',
  'page',
]

const COLUMN_SPAN_CLASS_NAMES: Record<FormTypes.FormElementColumnSpan, string> =
  {
    1: 'ob-element__column-span-one-third',
    1.5: 'ob-element__column-span-one-half',
    2: 'ob-element__column-span-two-thirds',
    3: '',
  }

/**
 * Class name for the parent of elements when any of them are narrower than full
 * width
 */
export const ELEMENTS_COLUMNS_CLASS_NAME = 'ob-elements__columns'

/**
 * Whether an element can be narrower than full width
 *
 * @param element
 * @returns
 */
export function isColumnSpanAllowed(element: FormTypes.FormElement) {
  return !FULL_WIDTH_ELEMENT_TYPES.includes(element.type)
}

/**
 * An element's `columnSpan` (out of 3). Elements that must be full width ignore
 * any stored `columnSpan`.
 *
 * @param element
 * @returns
 */
export function getColumnSpan(element: FormTypes.FormElement) {
  return isColumnSpanAllowed(element)
    ? (element.columnSpan ?? FULL_COLUMN_SPAN)
    : FULL_COLUMN_SPAN
}

/**
 * Class name for an element's width, or `undefined` if it is full width
 *
 * @param element
 * @returns
 */
export function getColumnSpanClassName(element: FormTypes.FormElement) {
  return COLUMN_SPAN_CLASS_NAMES[getColumnSpan(element)] || undefined
}

/**
 * Whether any elements are narrower than full width, so their parent needs to
 * lay them out in columns. Based on the definition rather than which elements
 * are currently shown, so the layout does not change as elements are hidden.
 *
 * @param elements
 * @returns
 */
export function hasColumns(elements: FormTypes.FormElement[] | undefined) {
  return !!elements?.some(
    (element) => getColumnSpan(element) < FULL_COLUMN_SPAN,
  )
}
