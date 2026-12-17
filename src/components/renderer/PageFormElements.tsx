import * as React from 'react'
import clsx from 'clsx'
import { FormTypes, SubmissionTypes } from '@oneblink/types'
import OneBlinkFormElements from './OneBlinkFormElements'
import {
  ELEMENTS_COLUMNS_CLASS_NAME,
  hasColumns,
} from '../../utils/column-span'
import useFormDefinition from '../../hooks/useFormDefinition'
import {
  FormElementLookupHandler,
  FormElementsConditionallyShown,
  FormElementsValidation,
  NestedFormElementValueChangeHandler,
  SetFormSubmission,
  UpdateFormElementsHandler,
  SectionState,
} from '../../types/form'
import { IsPageVisibleProvider } from '../../hooks/useIsPageVisible'
import { useMarkFormDirty } from '../../hooks/useFormIsDirty'
import useFormAudience from '../../hooks/useFormAudience'
import isElementHiddenForAudience from '../../services/isElementHiddenForAudience'

export type Props = {
  formId: number
  isActive: boolean
  pageElement: FormTypes.PageElement
  displayValidationMessages: boolean
  model: SubmissionTypes.S3SubmissionData['submission']
  formElementsConditionallyShown: FormElementsConditionallyShown | undefined
  formElementsValidation: FormElementsValidation | undefined
  sectionState?: SectionState
  onChange: NestedFormElementValueChangeHandler
  setFormSubmission: SetFormSubmission
}

function PageFormElements({
  formId,
  isActive,
  pageElement,
  model,
  displayValidationMessages,
  formElementsConditionallyShown,
  formElementsValidation,
  sectionState,
  onChange,
  setFormSubmission,
}: Props) {
  const markFormDirty = useMarkFormDirty()
  const handleLookup = React.useCallback<FormElementLookupHandler>(
    (mergeLookupResults, options) => {
      if (!options?.isDerivedChange) {
        markFormDirty()
      }
      setFormSubmission((currentFormSubmission) => {
        if (pageElement.id === formId.toString()) {
          const { submission, elements, executedLookups } = mergeLookupResults({
            elements: currentFormSubmission.definition.elements,
            submission: currentFormSubmission.submission,
            lastElementUpdated: currentFormSubmission.lastElementUpdated,
            executedLookups: currentFormSubmission.executedLookups,
            sectionState: currentFormSubmission.sectionState,
          })

          return {
            submission,
            definition: {
              ...currentFormSubmission.definition,
              elements: elements,
            },
            lastElementUpdated: currentFormSubmission.lastElementUpdated,
            executedLookups,
            sectionState: currentFormSubmission.sectionState,
          }
        }

        return currentFormSubmission.definition.elements.reduce<
          typeof currentFormSubmission
        >(
          (memo: typeof currentFormSubmission, formElement) => {
            if (
              formElement.id === pageElement.id &&
              formElement.type === 'page'
            ) {
              const { submission, executedLookups, elements } =
                mergeLookupResults({
                  elements: formElement.elements,
                  submission: currentFormSubmission.submission,
                  lastElementUpdated: currentFormSubmission.lastElementUpdated,
                  executedLookups: currentFormSubmission.executedLookups,
                  sectionState: currentFormSubmission.sectionState,
                })
              memo.submission = submission
              memo.executedLookups = executedLookups
              memo.definition.elements.push({
                ...formElement,
                elements,
              })
            } else {
              memo.definition.elements.push(formElement)
            }

            return memo
          },
          {
            ...currentFormSubmission,
            definition: {
              ...currentFormSubmission.definition,
              elements: [],
            },
          },
        )
      }, options)
    },
    [formId, markFormDirty, pageElement.id, setFormSubmission],
  )

  const form = useFormDefinition()
  const audience = useFormAudience()
  const isHiddenFromAudience = isElementHiddenForAudience(
    pageElement,
    audience,
  )
  const isPageVisible = isActive && !isHiddenFromAudience

  const handleUpdateFormElements = React.useCallback<UpdateFormElementsHandler>(
    (updateFormElements) => {
      setFormSubmission((currentFormSubmission) => {
        const definition = {
          ...currentFormSubmission.definition,
        }

        if (pageElement.id === formId.toString()) {
          definition.elements = updateFormElements(
            currentFormSubmission.definition.elements,
          )
        } else {
          definition.elements = currentFormSubmission.definition.elements.map(
            (formElement) => {
              if (
                formElement.id === pageElement.id &&
                formElement.type === 'page'
              ) {
                return {
                  ...formElement,
                  elements: updateFormElements(formElement.elements),
                }
              } else {
                return formElement
              }
            },
          )
        }

        return {
          ...currentFormSubmission,
          definition,
        }
      })
    },
    [formId, pageElement.id, setFormSubmission],
  )

  return (
    <IsPageVisibleProvider isPageVisible={isPageVisible}>
      <div>
        <div
          id={pageElement.id}
          key={pageElement.id}
          className={clsx('ob-page step-content cypress-page', {
            [ELEMENTS_COLUMNS_CLASS_NAME]: hasColumns(pageElement.elements),
            'is-active': !isHiddenFromAudience,
            'is-invisible': !isActive && !isHiddenFromAudience,
            'is-hidden': isHiddenFromAudience,
          })}
          hidden={isHiddenFromAudience}
          aria-label={pageElement.label}
          role="region"
          tabIndex={-1}
        >
          <OneBlinkFormElements
            formId={formId}
            model={model}
            parentElement={form}
            formElementsConditionallyShown={formElementsConditionallyShown}
            formElementsValidation={formElementsValidation}
            displayValidationMessages={displayValidationMessages}
            elements={pageElement.elements}
            onChange={onChange}
            onLookup={handleLookup}
            onUpdateFormElements={handleUpdateFormElements}
            idPrefix=""
            sectionState={sectionState}
          />
        </div>
      </div>
    </IsPageVisibleProvider>
  )
}

export default React.memo(PageFormElements)
