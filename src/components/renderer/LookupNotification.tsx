import * as React from 'react'
import clsx from 'clsx'
import { generateHeaders } from '../../apps/services/fetch'
import { Sentry, formService } from '../../apps'
import { FormTypes, SubmissionTypes } from '@oneblink/types'

import useIsOffline from '../../hooks/useIsOffline'
import OnLoading from './OnLoading'
import generateDefaultData from '../../services/generate-default-data'
import {
  LookupNotificationContext,
  LookupNotificationContextValue,
} from '../../hooks/useLookupNotification'
import useFormDefinition from '../../hooks/useFormDefinition'
import useInjectPages from '../../hooks/useInjectPages'
import useFormSubmissionModel from '../../hooks/useFormSubmissionModelContext'
import useIsMounted from '../../hooks/useIsMounted'
import useFormElementLookups from '../../hooks/useFormElementLookups'
import mergeExecutedLookups from '../../utils/merge-executed-lookups'
import useAreLookupsDisallowed from '../../hooks/useAreLookupsDisallowed'

import { FormElementLookupHandler, ExecutedLookups } from '../../types/form'
import ErrorMessage from '../messages/ErrorMessage'
import MaterialIcon from '../MaterialIcon'

type FetchLookupPayload = {
  element: FormTypes.LookupFormElement
  definition?: FormTypes.Form
  submission: SubmissionTypes.S3SubmissionData['submission']
}
type Props = {
  autoLookupValue?: unknown
  stringifyAutoLookupValue?: (autoLookupValue: unknown) => string
  element: FormTypes.LookupFormElement
  onLookup: FormElementLookupHandler
  children: React.ReactNode
}

function LookupNotificationComponent({
  autoLookupValue,
  stringifyAutoLookupValue,
  element,
  onLookup,
  children,
}: Props) {
  const isMounted = useIsMounted()
  const isOffline = useIsOffline()
  const definition = useFormDefinition()
  const injectPagesAfter = useInjectPages()
  const { isLoading, formElementLookups, loadError, onTryAgain } =
    useFormElementLookups()

  const [onCancelLookup, setOnCancelLookup] = React.useState<
    (() => void) | undefined
  >(undefined)
  const [isLookingUp, setIsLookingUp] = React.useState(false)
  const [hasLookupFailed, setHasLookupFailed] = React.useState(false)
  const [hasLookupSucceeded, setHasLookupSucceeded] = React.useState(false)
  const [isCancellable, setIsCancellable] = React.useState(false)
  const [isLookupRequestInFlight, setIsLookupRequestInFlight] =
    React.useState(false)
  const [lookupErrorHTML, setLookupErrorHTML] = React.useState<string | null>(
    null,
  )
  const { formSubmissionModel: model } = useFormSubmissionModel()
  // Definition-level `readOnly` must not suppress lookups for a submitter:
  // prefills and defaults still need to populate related fields, and a locked
  // field can still be the input to a chained lookup. Approver locks and a
  // fully read-only form are different: re-running a lookup from an existing
  // submitted value could overwrite persisted answers merely by opening the
  // review.
  const areLookupsDisallowed = useAreLookupsDisallowed(element)

  const formElementElementLookup = React.useMemo(() => {
    return formElementLookups.find(
      ({ id }) => element.isElementLookup && id === element.elementLookupId,
    )
  }, [element.elementLookupId, element.isElementLookup, formElementLookups])

  const formElementDataLookup = React.useMemo(() => {
    return formElementLookups.find(
      ({ id }) => element.isDataLookup && id === element.dataLookupId,
    )
  }, [element.dataLookupId, element.isDataLookup, formElementLookups])

  const runLookupOnClear = React.useMemo<boolean>(() => {
    return !!(
      formElementDataLookup?.runLookupOnClear ||
      formElementElementLookup?.runLookupOnClear
    )
  }, [
    formElementDataLookup?.runLookupOnClear,
    formElementElementLookup?.runLookupOnClear,
  ])

  const excludeDefinition = React.useMemo(() => {
    return !!(
      (formElementDataLookup?.type !== 'STATIC_DATA' &&
        formElementDataLookup?.excludeDefinition) ||
      (formElementElementLookup?.type !== 'STATIC_DATA' &&
        formElementElementLookup?.excludeDefinition)
    )
  }, [formElementDataLookup, formElementElementLookup])

  const mergeLookupData = React.useCallback(
    ({
      newValue,
      dataLookupResult,
      elementLookupResult,
      executedLookup,
      isDerivedChange,
    }: {
      newValue: unknown
      dataLookupResult:
        | SubmissionTypes.S3SubmissionData['submission']
        | undefined
      elementLookupResult: FormTypes.FormElement[] | undefined
      executedLookup: ExecutedLookups
      isDerivedChange?: boolean
    }) => {
      const executedLookupResult = executedLookup?.[element.name]
      if (elementLookupResult && executedLookupResult !== false) {
        if (elementLookupResult[0] && elementLookupResult[0].type === 'page') {
          injectPagesAfter(
            element,
            elementLookupResult as FormTypes.PageElement[],
            dataLookupResult,
            { isDerivedChange },
          )
          return
        }
      }

      onLookup(
        ({ submission, elements, executedLookups }) => {
          let allElements: FormTypes.FormElement[] = elements
          if (
            Array.isArray(elementLookupResult) &&
            executedLookupResult !== false
          ) {
            const indexOfElement = elements.findIndex(
              ({ id }) => id === element.id,
            )
            if (indexOfElement === -1) {
              console.log('Could not find element', element)
            } else {
              // Filter out already injected elements if lookup was successful
              allElements = elements.filter(
                // @ts-expect-error Sorry typescript, we need to check a property you don't approve of :(
                (e) => e.injectedByElementId !== element.id,
              )
              allElements.splice(
                indexOfElement + 1,
                0,
                ...elementLookupResult.map((e) => {
                  // @ts-expect-error Sorry typescript, we need to check a property you don't approve of :(
                  e.injectedByElementId = element.id
                  return e
                }),
              )
            }
          }

          return {
            elements: allElements,
            submission: generateDefaultData(allElements, {
              ...submission,
              [element.name]: newValue,
              ...dataLookupResult,
            }),
            executedLookups: mergeExecutedLookups({
              dataLookupResult,
              currentSubmission: submission,
              executedLookups: {
                ...executedLookups,
                ...executedLookup,
              },
            }),
          }
        },
        { isDerivedChange },
      )
    },
    [element, injectPagesAfter, onLookup],
  )

  const isNotStaticLookup = React.useMemo(() => {
    return (
      (formElementDataLookup && formElementDataLookup.type !== 'STATIC_DATA') ||
      (formElementElementLookup &&
        formElementElementLookup.type !== 'STATIC_DATA')
    )
  }, [formElementDataLookup, formElementElementLookup])

  const triggerLookup = React.useCallback<
    LookupNotificationContextValue['onLookup']
  >(
    async ({
      newValue,
      abortController,
      continueLookupOnAbort,
      isDerivedChange,
    }) => {
      if (areLookupsDisallowed) {
        return
      }

      setIsLookingUp(true)

      if (isOffline && isNotStaticLookup) {
        setHasLookupFailed(true)
        return
      }

      setIsLookupRequestInFlight(true)
      setIsCancellable(false)
      setHasLookupFailed(false)
      setHasLookupSucceeded(false)
      setLookupErrorHTML(null)
      setOnCancelLookup(() => () => {
        if (isMounted.current) {
          setIsLookingUp(false)
        }
        abortController.abort()
      })

      // After certain amount of time, show the cancel button
      const isCancellableTimeout = setTimeout(() => {
        setIsCancellable(!abortController.signal.aborted)
      }, 5000)

      const payload: FetchLookupPayload = {
        element,
        definition: !excludeDefinition ? definition : undefined,
        submission: {
          ...model,
          [element.name]: newValue,
        },
      }

      try {
        const [dataLookupResult, elementLookupResult] = await Promise.all([
          fetchLookup(formElementDataLookup, payload, abortController.signal),
          fetchLookup(
            formElementElementLookup,
            payload,
            abortController.signal,
          ),
        ])

        mergeLookupData({
          newValue,
          dataLookupResult: dataLookupResult as
            | SubmissionTypes.S3SubmissionData['submission']
            | undefined,
          elementLookupResult: elementLookupResult as
            | FormTypes.FormElement[]
            | undefined,
          executedLookup: { [element.name]: true },
          isDerivedChange,
        })

        if (isMounted.current) {
          setHasLookupSucceeded(true)
        }

        // After certain amount of time, hide the lookup succeeded message
        setTimeout(() => {
          if (isMounted.current) {
            setIsLookingUp(false)
          }
        }, 750)
      } catch (error) {
        if (!isMounted.current) {
          return
        }

        if (abortController.signal.aborted) {
          console.log('Fetch aborted')
          if (!continueLookupOnAbort) {
            setIsLookingUp(false)
          }
          return
        }

        setHasLookupFailed(true)
        mergeLookupData({
          newValue: newValue,
          dataLookupResult: {},
          elementLookupResult: [],
          executedLookup: { [element.name]: false },
          isDerivedChange,
        })
        setLookupErrorHTML(
          typeof error === 'string'
            ? error
            : 'It looks like something went wrong.<br/>Please try again.<br />If the issue continues, please contact support.',
        )
      } finally {
        clearTimeout(isCancellableTimeout)
        if (isMounted.current) {
          setIsLookupRequestInFlight(false)
          setOnCancelLookup(undefined)
        }
      }
    },
    [
      definition,
      element,
      excludeDefinition,
      formElementDataLookup,
      formElementElementLookup,
      areLookupsDisallowed,
      isMounted,
      isNotStaticLookup,
      isOffline,
      mergeLookupData,
      model,
    ],
  )

  // For certain elements, do not add click event
  // instead, watch model for changes and trigger lookup function.
  // We add this stringify function here to allow the value to be
  // an object which may have a reference change, but the values
  // have not changed. e.g. the 'location' element's value
  const autoLookupValueString = React.useMemo(() => {
    if (stringifyAutoLookupValue) {
      return stringifyAutoLookupValue(autoLookupValue)
    } else {
      return autoLookupValue
    }
  }, [autoLookupValue, stringifyAutoLookupValue])

  const hasLookupRan = hasLookupFailed || hasLookupSucceeded
  const lookupWillRun = willStartAutoLookup({
    isLoading,
    loadError,
    areLookupsDisallowed,
    autoLookupValue,
    runLookupOnClear,
    hasLookupRan,
  })
  // `isLookingUp` is otherwise set in the effect below, which runs after
  // paint. A required auto-lookup element is invalid until that lookup
  // finishes ("Lookup is required"), and the message is an alert. VoiceOver
  // announces an alert that is painted for a single frame when an option is
  // selected. Updating during render makes React discard this pass and retry
  // before paint, so the alert is never committed. Only the effect's
  // dependencies are tracked: those are the renders on which the effect will
  // actually start the lookup.
  const [trackedAutoLookup, setTrackedAutoLookup] = React.useState({
    value: autoLookupValueString,
    isLoading,
  })
  if (
    autoLookupValueString !== trackedAutoLookup.value ||
    isLoading !== trackedAutoLookup.isLoading
  ) {
    setTrackedAutoLookup({
      value: autoLookupValueString,
      isLoading,
    })
    if (lookupWillRun) {
      setIsLookingUp(true)
    }
  }

  React.useEffect(() => {
    if (isLoading || loadError) {
      return
    }

    // For lookups configured with `runLookupOnClear` set to true, we want to
    // allow empty values for `autoLookupValue`, but only if the lookup has
    // been ran previously. This prevents the lookup running on load with an empty value.
    if (
      (autoLookupValue === undefined || autoLookupValue === null) &&
      (!runLookupOnClear || !hasLookupRan)
    ) {
      setIsLookingUp(false)
      return
    }
    const abortController = new AbortController()
    triggerLookup({
      newValue: autoLookupValue,
      abortController,
      continueLookupOnAbort: true,
      isDerivedChange: true,
    })
    return () => {
      abortController.abort()
    }
    // Wants to use "triggerLookup" as a dependency,
    // however, this will change on any change made on any
    // element. Checking if "value" has changed is enough
    // to trigger a lookup when the correct dependencies change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoLookupValueString, isLoading])

  const retryLookup = React.useCallback(() => {
    const abortController = new AbortController()
    triggerLookup({
      newValue: autoLookupValue,
      abortController,
      continueLookupOnAbort: true,
    })
  }, [autoLookupValue, triggerLookup])

  const contextValue = React.useMemo(
    () => ({
      isLookup: true,
      isLookupRequestInFlight,
      isLoading,
      onLookup: triggerLookup,
      allowLookupOnEmptyValue: runLookupOnClear,
      isLookingUp,
      areLookupsDisallowed,
    }),
    [
      isLookupRequestInFlight,
      isLoading,
      runLookupOnClear,
      triggerLookup,
      isLookingUp,
      areLookupsDisallowed,
    ],
  )

  return (
    <LookupNotificationContext.Provider value={contextValue}>
      {children}

      {loadError && (
        <ErrorMessage
          title="Error Loading Configuration"
          onTryAgain={onTryAgain}
        >
          <span className="cypress-lookup-notification-loading-error">
            {loadError.message}
          </span>
        </ErrorMessage>
      )}

      <div
        className={clsx('ob-lookup__notification', {
          'is-looking-up': isLookingUp,
          'is-extended':
            hasLookupFailed || (isCancellable && !hasLookupSucceeded),
          'is-retryable':
            hasLookupFailed &&
            autoLookupValue !== undefined &&
            autoLookupValue !== null,
        })}
      >
        <div className="notification has-margin-top-7 has-text-centered">
          {hasLookupFailed && (
            <>
              <button
                type="button"
                className="delete fade-in"
                onClick={() => setIsLookingUp(false)}
                aria-label="lookup-failure-close-button"
              />

              <div>
                {isOffline && isNotStaticLookup ? (
                  <div>
                    <MaterialIcon className="fade-in has-text-warning">
                      wifi_off
                    </MaterialIcon>
                    <p className="fade-in" role="alert">
                      It looks like you&apos;re offline. Please try again when
                      connectivity is restored.
                    </p>
                  </div>
                ) : (
                  <div>
                    <MaterialIcon className="fade-in has-text-danger">
                      error_outline
                    </MaterialIcon>
                    <p
                      role="alert"
                      className="fade-in"
                      // eslint-disable-next-line react/no-danger
                      dangerouslySetInnerHTML={{
                        __html: lookupErrorHTML || '',
                      }}
                    />
                    {autoLookupValue !== undefined &&
                      autoLookupValue !== null && (
                        <button
                          type="button"
                          className={clsx(
                            'fade-in button is-primary ob-lookup__retry-button cypress-retry-lookup-button has-margin-top-8',
                          )}
                          onClick={() => retryLookup()}
                          disabled={isLookupRequestInFlight || isLoading}
                          aria-label="lookup-retry-button"
                        >
                          <span></span>
                          <span className="icon">
                            <MaterialIcon className="refresh">
                              refresh
                            </MaterialIcon>
                          </span>
                          <span>&nbsp;Retry Lookup</span>
                        </button>
                      )}
                  </div>
                )}
              </div>
            </>
          )}

          {hasLookupSucceeded && (
            <>
              <MaterialIcon
                className="has-text-success fade-in"
                role="status"
                aria-label="lookup successful"
              >
                check_circle_outline
              </MaterialIcon>
            </>
          )}

          {!hasLookupSucceeded && !hasLookupFailed && <OnLoading small />}

          {isCancellable && !hasLookupSucceeded && !hasLookupFailed && (
            <div className="has-margin-top-5 fade-in" role="alert">
              <p>Taking longer than expected?</p>
              <button
                type="button"
                className="button has-margin-top-8"
                onClick={onCancelLookup}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </LookupNotificationContext.Provider>
  )
}

export default function LookupNotification(props: Props) {
  if (props.element.isDataLookup || props.element.isElementLookup) {
    return <LookupNotificationComponent {...props} />
  }

  return <>{props.children}</>
}

/**
 * Whether the auto-lookup effect will call `triggerLookup` and that call will
 * set `isLookingUp`. Must stay aligned with the effect: it skips while lookup
 * configuration is loading or failed, skips when lookups are disallowed, and
 * skips an empty value unless `runLookupOnClear` and a lookup has already run.
 */
function willStartAutoLookup({
  isLoading,
  loadError,
  areLookupsDisallowed,
  autoLookupValue,
  runLookupOnClear,
  hasLookupRan,
}: {
  isLoading: boolean
  loadError: Error | null
  areLookupsDisallowed: boolean
  autoLookupValue: unknown
  runLookupOnClear: boolean
  hasLookupRan: boolean
}) {
  if (isLoading || loadError || areLookupsDisallowed) {
    return false
  }
  if (
    (autoLookupValue === undefined || autoLookupValue === null) &&
    (!runLookupOnClear || !hasLookupRan)
  ) {
    return false
  }
  return true
}

async function fetchLookup(
  formElementLookup: formService.FormElementLookupResult | undefined,
  payload: FetchLookupPayload,
  abortSignal: AbortSignal,
): Promise<
  | SubmissionTypes.S3SubmissionData['submission']
  | FormTypes.FormElement[]
  | undefined
> {
  if (!formElementLookup) {
    return
  }

  if (formElementLookup.records) {
    const elementName = payload.element.name
    const inputValue = payload.submission[elementName]

    const matchingRecord = formElementLookup.records.find(
      (r) =>
        (r.inputType === 'UNDEFINED' && !inputValue) ||
        (r.inputType !== 'UNDEFINED' && r.inputValue === inputValue),
    )

    // insert prefill values
    return matchingRecord?.preFills.reduce<
      SubmissionTypes.S3SubmissionData['submission']
    >((lookupResult, prefill) => {
      switch (prefill.type) {
        case 'TEXT':
          lookupResult[prefill.formElementName] = prefill.text
          break
        case 'NUMBER':
          lookupResult[prefill.formElementName] = prefill.number
          break
        case 'CLEAR':
          lookupResult[prefill.formElementName] = undefined
          break
      }
      return lookupResult
    }, {})
  }

  if (!formElementLookup.url) {
    console.log(
      'Could not find dynamic URL or static records for form element lookup:',
      formElementLookup,
    )
    throw new Error('Could not find element lookup configuration')
  }

  const headers = await generateHeaders()
  console.log(
    `Attempting a ${formElementLookup.type} lookup request to:`,
    formElementLookup.url,
  )
  const response = await fetch(formElementLookup.url, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
    signal: abortSignal,
  })

  const data = await response.json()
  console.log(
    'Response from lookup to: POST',
    formElementLookup.url,
    response.status,
    data,
  )

  if (!response.ok) {
    Sentry.captureException(
      new Error(`Received ${response.status} status code from lookup`),
    )
    if (response.status === 400 && data && data.message) {
      throw data.message
    }
    throw new Error('Invalid response from lookup')
  }

  return data as FormTypes.FormElement[]
}
