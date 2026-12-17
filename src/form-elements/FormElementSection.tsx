import * as React from 'react'
import clsx from 'clsx'
import { Collapse } from '@mui/material'
import Tooltip from '../components/renderer/Tooltip'
import { FormTypes } from '@oneblink/types'
import useBooleanState from '../hooks/useBooleanState'
import OneBlinkFormElements, {
  Props,
} from '../components/renderer/OneBlinkFormElements'
import { checkSectionValidity } from '../services/form-validation/validators'
import {
  FormElementLookupHandler,
  UpdateFormElementsHandler,
  ExecutedLookups,
  SectionState,
} from '../types/form'
import {
  HintBelowLabel,
  HintTooltip,
} from '../components/renderer/FormElementLabelContainer'
import useValidationClass from '../hooks/useValidationClass'
import MaterialIcon from '../components/MaterialIcon'
import { ELEMENTS_COLUMNS_CLASS_NAME, hasColumns } from '../utils/column-span'
import { IsSectionExpandedProvider } from '../hooks/useIsSectionExpanded'

function sectionStateToBoolean(state: 'COLLAPSED' | 'EXPANDED') {
  if (state === 'COLLAPSED') {
    return true
  }
  return false
}

const EMPTY_SECTION_STATE: NonNullable<SectionState> = []

function FormElementSection<T extends FormTypes._NestedElementsElement>({
  element,
  childrenReadOnly,
  onLookup,
  displayValidationMessages,
  onUpdateFormElements,
  sectionHeaderId,
  sectionState = EMPTY_SECTION_STATE,
  ...props
}: Omit<Props<T>, 'elements' | 'readOnly'> & {
  element: FormTypes.SectionElement
  /**
   * Lock to apply to nested fields. True when the whole form is read-only or a
   * parent is read-only. A child included in `editableFormElementIds` can stay
   * editable.
   */
  childrenReadOnly: boolean
  sectionHeaderId: string
  sectionState?: SectionState
}) {
  const sectionStateEntry = sectionState.find(
    (section) => section.id === `${props['idPrefix']}${element.id}`,
  )
  const isCollapsedFromState = sectionStateEntry?.state
    ? sectionStateToBoolean(sectionStateEntry.state)
    : element.isCollapsed

  const [isCollapsed, , , toggle] = useBooleanState(isCollapsedFromState)

  const handleToggle = React.useCallback(() => {
    // trigger onChange to update the sectionState
    props.onChange(
      element,
      {
        executedLookups: undefined,
        sectionState,
      },
      props['idPrefix'],
    )
    toggle()
  }, [element, props, sectionState, toggle])

  const [isDisplayingError, setIsDisplayingError] = React.useState(isCollapsed)
  const headerRef = React.useRef<HTMLDivElement>(null)
  const id = `${props['idPrefix']}${element.id}`

  React.useEffect(() => {
    if (isCollapsed && !isDisplayingError) {
      setIsDisplayingError(true)
    }
  }, [isCollapsed, isDisplayingError])

  const displayValidationMessage =
    displayValidationMessages || isDisplayingError

  const isValid = React.useMemo(
    () => !checkSectionValidity(element, props.formElementsValidation),
    [element, props.formElementsValidation],
  )

  const { validationClassName, valid } = useValidationClass({
    formElementsValid: isValid,
    displayInvalidClassName: displayValidationMessage,
    validClassName: 'ob-section__valid',
    invalidClassName: 'ob-section__invalid',
  })

  const handleLookup = React.useCallback<FormElementLookupHandler>(
    (mergeLookupResults, options) => {
      onLookup((currentFormSubmission) => {
        let model = currentFormSubmission.submission
        let newExecutedLookups: ExecutedLookups = {}
        const elements = currentFormSubmission.elements.map((formElement) => {
          if (formElement.type === 'section' && formElement.id === element.id) {
            const { elements, submission, executedLookups } =
              mergeLookupResults({
                elements: formElement.elements,
                submission: currentFormSubmission.submission,
                lastElementUpdated: currentFormSubmission.lastElementUpdated,
                executedLookups: currentFormSubmission.executedLookups,
                sectionState: currentFormSubmission.sectionState,
              })
            model = submission
            newExecutedLookups = executedLookups
            return {
              ...formElement,
              elements,
            }
          }
          return formElement
        })

        return {
          elements,
          submission: model,
          lastElementUpdated: currentFormSubmission.lastElementUpdated,
          executedLookups: newExecutedLookups,
          sectionState: currentFormSubmission.sectionState,
        }
      }, options)
    },
    [element.id, onLookup],
  )

  const handleUpdateNestedFormElements =
    React.useCallback<UpdateFormElementsHandler>(
      (setter) => {
        onUpdateFormElements((formElements) => {
          return formElements.map((formElement) => {
            if (
              formElement.id === element.id &&
              formElement.type === 'section'
            ) {
              return {
                ...formElement,
                elements: setter(formElement.elements),
              }
            }
            return formElement
          })
        })
      },
      [element.id, onUpdateFormElements],
    )

  const handleClickBottomCollapseButton = React.useCallback(() => {
    handleToggle()
    headerRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
      inline: 'nearest',
    })
  }, [handleToggle])

  return (
    <div className={clsx('ob-section', validationClassName)}>
      <div
        className={clsx('ob-section__header cypress-section-header', {
          'ob-section__header-filled': element.canCollapseFromBottom,
        })}
        onClick={handleToggle}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            handleToggle()
          }
        }}
        ref={headerRef}
      >
        <h3 className="ob-section__header-text title is-3" id={sectionHeaderId}>
          {element.label}
          {element.hint &&
            (element.hintPosition === 'TOOLTIP' || !element.hintPosition) && (
              <HintTooltip hint={element.hint} inputId={id} />
            )}
        </h3>
        <div className="ob-section__header-icon-container">
          {!valid && displayValidationMessage && (
            <Tooltip title="Section has errors">
              <MaterialIcon className="has-text-danger cypress-section-invalid-icon section-invalid-icon fade-in">
                warning
              </MaterialIcon>
            </Tooltip>
          )}
          <MaterialIcon
            className={clsx('ob-section__header-icon', {
              'is-rotated': !isCollapsed,
            })}
          >
            expand_more
          </MaterialIcon>
        </div>
        {element.hint && element.hintPosition === 'BELOW_LABEL' && (
          <div className="ob-section__hint-text-container">
            <HintBelowLabel hint={element.hint} inputId={id} />
          </div>
        )}
      </div>
      {!element.canCollapseFromBottom && <hr className="ob-section__divider" />}
      <Collapse
        in={!isCollapsed}
        classes={{
          root: 'ob-section__content',
          entered: 'ob-section__expanded',
          hidden: 'ob-section__collapsed',
          // Elements are rendered in another container when they can be
          // collapsed from the bottom
          wrapperInner: clsx({
            [ELEMENTS_COLUMNS_CLASS_NAME]:
              !element.canCollapseFromBottom && hasColumns(element.elements),
          }),
        }}
      >
        <SectionElementsWrapper
          element={element}
          onCollapse={handleClickBottomCollapseButton}
        >
          <IsSectionExpandedProvider isExpanded={!isCollapsed}>
            <OneBlinkFormElements
              {...props}
              readOnly={childrenReadOnly}
              displayValidationMessages={displayValidationMessage}
              onLookup={handleLookup}
              elements={element.elements}
              onUpdateFormElements={handleUpdateNestedFormElements}
              sectionState={sectionState}
            />
          </IsSectionExpandedProvider>
        </SectionElementsWrapper>
      </Collapse>
    </div>
  )
}

export default React.memo(FormElementSection)

const SectionElementsWrapper = ({
  children,
  element,
  onCollapse,
}: {
  children: React.ReactNode
  element: FormTypes.SectionElement
  onCollapse: () => void
}) => {
  return element.canCollapseFromBottom ? (
    <div
      className={clsx('ob-section__collapsible-content-container', {
        [ELEMENTS_COLUMNS_CLASS_NAME]: hasColumns(element.elements),
      })}
    >
      {children}

      <button
        type="button"
        className="button is-rounded is-light ob-section__bottom-collapse-button"
        onClick={onCollapse}
      >
        <span className="icon">
          <MaterialIcon>expand_less</MaterialIcon>
        </span>
        <span>Collapse</span>
      </button>
    </div>
  ) : (
    <>{children}</>
  )
}
