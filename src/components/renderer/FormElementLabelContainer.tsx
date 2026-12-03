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
 * The tooltip is only rendered while open, so the hint is also rendered
 * visually hidden to allow elements to reference it using aria-describedby
 */
export function HintScreenReaderText({
  hint,
  inputId,
}: {
  hint: string
  inputId: string
}) {
  const html = useReplaceableText(hint)

  return <ScreenReaderHint html={html} id={`${inputId}-hint`} />
}

/**
 * Hints can contain links. Because this content is visually hidden, any
 * focusable descendants (e.g. links) are removed from the tab order so
 * keyboard users cannot land on an invisible control. The text remains
 * available to assistive technology via `aria-describedby`.
 */
function ScreenReaderHint({ html, id }: { html: string; id: string }) {
  const ref = React.useRef<HTMLDivElement>(null)

  React.useLayoutEffect(() => {
    ref.current
      ?.querySelectorAll('a, button, input, select, textarea, [tabindex]')
      .forEach((element) => {
        element.setAttribute('tabindex', '-1')
      })
  }, [html])

  return (
    <div ref={ref} className="is-sr-only" id={id}>
      <QuillHTML html={html} />
    </div>
  )
}

export function HintTooltip({
  hint,
  inputId,
  renderScreenReaderText = true,
}: {
  hint: string
  inputId: string
  /**
   * Set to `false` when the tooltip is rendered inside a heading (or any other
   * element that provides an accessible name) so the hint does not become part
   * of that name. Render `HintScreenReaderText` outside of it instead.
   */
  renderScreenReaderText?: boolean
}) {
  const html = useReplaceableText(hint)

  return (
    <>
      <Tooltip
        title={<QuillHTML html={html} className="ob-hint-tooltip" />}
        arrow
        enterTouchDelay={0}
        leaveTouchDelay={10000}
        id={`${inputId}-hint-tooltip`}
      >
        {/* Tooltip does not work with the MaterialIcon component - it must remain an i tag*/}
        <i
          className="material-icons has-text-grey ob-label__hint"
          role="tooltip"
          aria-label="More information"
        >
          info
        </i>
      </Tooltip>
      {renderScreenReaderText && (
        <ScreenReaderHint html={html} id={`${inputId}-hint`} />
      )}
    </>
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
