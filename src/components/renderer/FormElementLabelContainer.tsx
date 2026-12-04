import * as React from 'react'
import Tooltip from './Tooltip'
import clsx from 'clsx'
import { FormTypes } from '@oneblink/types'
import useReplaceableText from '../../hooks/useReplaceableText'
import QuillHTML from '../QuillHTML'
import { getElementLabelDOMId } from '../../utils/elementDOMIds'

function FormElementLabelContainer({
  className,
  element,
  id,
  required,
  children,
  leading,
  associateLabelWithInput = true,
}: {
  className: string
  element: FormTypes.FormElementBase
  id: string
  required: boolean | undefined
  children: React.ReactNode
  leading?: React.ReactNode
  associateLabelWithInput?: boolean
}) {
  return (
    <div className={clsx('ob-form__element', className)}>
      <div className="label ob-label__container">
        {leading}
        <label
          className={clsx('ob-label', {
            'ob-label__required is-required': required,
          })}
          htmlFor={associateLabelWithInput ? id : undefined}
          id={getElementLabelDOMId(id)}
        >
          {element.label}
        </label>
        {element.hint &&
          (element.hintPosition === 'TOOLTIP' || !element.hintPosition) && (
            <HintTooltip hint={element.hint} inputId={id} />
          )}
      </div>
      {element.hint && element.hintPosition === 'BELOW_LABEL' && (
        <div className="ob-hint-text__container">
          <HintBelowLabel hint={element.hint} inputId={id} />
        </div>
      )}
      {children}
    </div>
  )
}

/**
 * The hint as plain text, for use as the accessible name of the tooltip icon.
 * Links and formatting are dropped, only the text is announced.
 */
function getPlainText(html: string) {
  const doc = new DOMParser().parseFromString(html, 'text/html')
  return (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
}

/**
 * The info icon is the element that elements reference using
 * `aria-describedby`, so its accessible name is the hint text. The tooltip is
 * only rendered while open, so the icon is what makes the hint available to
 * assistive technology at all times.
 */
export function HintTooltip({
  hint,
  inputId,
  hideFromAccessibleName = false,
}: {
  hint: string
  inputId: string
  /**
   * Set to `true` when the tooltip is rendered inside a heading so the hint
   * does not become part of that heading's accessible name. The icon remains
   * referenceable by `aria-describedby` while hidden.
   */
  hideFromAccessibleName?: boolean
}) {
  const html = useReplaceableText(hint)
  const plainText = React.useMemo(() => getPlainText(html), [html])

  return (
    <Tooltip
      title={<QuillHTML html={html} className="ob-hint-tooltip" />}
      arrow
      enterTouchDelay={0}
      leaveTouchDelay={10000}
      id={`${inputId}-hint-tooltip`}
    >
      {/* Tooltip does not work with the MaterialIcon component - it must remain an i tag*/}
      <i
        id={`${inputId}-hint`}
        className="material-icons has-text-grey ob-label__hint"
        role="tooltip"
        aria-label={plainText || 'More information'}
        aria-hidden={hideFromAccessibleName || undefined}
      >
        info
      </i>
    </Tooltip>
  )
}
export function HintBelowLabel({
  hint,
  inputId,
}: {
  hint: string
  inputId: string
}) {
  const html = useReplaceableText(hint)

  return (
    <QuillHTML html={html} className="ob-hint-text" id={`${inputId}-hint`} />
  )
}

export default React.memo(FormElementLabelContainer)
