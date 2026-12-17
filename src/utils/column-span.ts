import { FormTypes } from '@oneblink/types'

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
    4: 'ob-element__column-span-one-third',
    6: 'ob-element__column-span-one-half',
    8: 'ob-element__column-span-two-thirds',
  }

/**
 * Class name for the parent of elements when any of them are narrower than full
 * width
 */
export const ELEMENTS_COLUMNS_CLASS_NAME = 'ob-elements__columns'

/**
 * Class name for elements in the last row, which have nothing below them to be
 * spaced from
 */
export const LAST_ROW_CLASS_NAME = 'ob-element__last-row'

/** Elements without a `columnSpan` span all of the columns */
const FULL_COLUMN_SPAN = 12

/** Elements that must be full width ignore any saved `columnSpan` */
function getColumnSpan(element: FormTypes.FormElement) {
  return FULL_WIDTH_ELEMENT_TYPES.includes(element.type)
    ? undefined
    : element.columnSpan
}

/**
 * Class name for an element's width, or `undefined` if it is full width
 *
 * @param element
 * @returns
 */
export function getColumnSpanClassName(element: FormTypes.FormElement) {
  const columnSpan = getColumnSpan(element)
  return columnSpan && COLUMN_SPAN_CLASS_NAMES[columnSpan]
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
  return !!elements?.some((element) => !!getColumnSpan(element))
}

/**
 * The elements that end up in the last row. An element starts a new row when it
 * does not fit in the space left on the current one, so this depends on the
 * widths of all the elements before it.
 *
 * @param visibleElements
 * @returns
 */
export function getLastRow(visibleElements: FormTypes.FormElement[]) {
  let row: FormTypes.FormElement[] = []
  let rowColumnSpan = 0
  for (const element of visibleElements) {
    const columnSpan = getColumnSpan(element) ?? FULL_COLUMN_SPAN
    if (rowColumnSpan + columnSpan > FULL_COLUMN_SPAN) {
      row = []
      rowColumnSpan = 0
    }
    row.push(element)
    rowColumnSpan += columnSpan
  }
  return row
}
