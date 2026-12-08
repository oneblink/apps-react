import {
  OneBlinkAppsError,
  paymentService,
  localisationService,
} from '../../apps'
import { SubmissionTypes } from '@oneblink/types'
import type { PaymentFormSession } from '../../apps/services/payment-handoff'
import clsx from 'clsx'
import React from 'react'
import ReCAPTCHA from 'react-google-recaptcha'
import * as bulmaToast from 'bulma-toast'
import OnLoading from '../renderer/OnLoading'
import OneBlinkAppsErrorOriginalMessage from '../renderer/OneBlinkAppsErrorOriginalMessage'
import Modal from '../renderer/Modal'
import MaterialIcon from '../MaterialIcon'
import useReCAPTCHAProps from '../../hooks/useReCAPTCHAProps'
import { CaptchaType } from '../../typedoc'
import FormElementValidationMessage from '../renderer/FormElementValidationMessage'

interface TrustedFrame {
  submitForm(
    callback: (
      errors:
        | Array<{
            fieldName: string
            messages: string[]
          }>
        | undefined,
      data: {
        singleUseToken: {
          singleUseTokenId: string
        }
      },
    ) => void,
  ): void
}

declare global {
  interface Window {
    QuickstreamAPI: {
      init(options: { publishableApiKey: string }): void
      creditCards: {
        createTrustedFrame(
          options: unknown,
          callback: (
            errors:
              | Array<{
                  fieldName: string
                  messages: string[]
                }>
              | undefined,
            data: {
              trustedFrame: TrustedFrame
            },
          ) => void,
        ): void
      }
    }
  }
}
function WestpacQuickStreamPaymentForm({
  session,
  supplierBusinessCode,
  publishableApiKey,
  isTestMode,
  captchaSiteKey,
  captchaType,
  onCompleted,
  onCancelled,
  appImageUrl,
  title,
}: {
  session: PaymentFormSession
  supplierBusinessCode: string
  publishableApiKey: string
  isTestMode: boolean
  /** When provided, a CAPTCHA is required before the payment is completed */
  captchaSiteKey?: string
  captchaType?: CaptchaType
  onCompleted: (result: {
    formSubmissionPayment: SubmissionTypes.FormSubmissionPayment
  }) => void
  onCancelled: () => void
  appImageUrl?: string
  title?: string
}) {
  const [
    {
      isCompletingTransaction,
      completeTransactionError,
      captchaToken,
      displayCaptchaRequired,
    },
    setCompleteTransactionState,
  ] = React.useState<{
    captchaToken: string | null
    displayCaptchaRequired: boolean
    isCompletingTransaction: boolean
    completeTransactionError: Error | null
  }>({
    isCompletingTransaction: false,
    completeTransactionError: null,
    captchaToken: null,
    displayCaptchaRequired: false,
  })

  const captchaRef = React.useRef<ReCAPTCHA>(null)

  const clearCompleteTransactionError = React.useCallback(() => {
    setCompleteTransactionState((currentState) => ({
      ...currentState,
      isCompletingTransaction: false,
      completeTransactionError: null,
    }))
  }, [])

  const [{ trustedFrame, isLoading, loadError }, setLoadState] =
    React.useState<{
      trustedFrame: TrustedFrame | null
      isLoading: boolean
      loadError: Error | null
    }>({
      trustedFrame: null,
      isLoading: true,
      loadError: null,
    })

  React.useEffect(() => {
    const abortController = new AbortController()
    const scriptEle = document.createElement('script')
    scriptEle.type = 'text/javascript'
    scriptEle.async = true

    const run = async () => {
      try {
        scriptEle.src = isTestMode
          ? 'https://api.quickstream.support.qvalent.com/rest/v1/quickstream-api-1.0.min.js'
          : 'https://api.quickstream.westpac.com.au/rest/v1/quickstream-api-1.0.min.js'

        await new Promise((resolve, reject) => {
          try {
            scriptEle.addEventListener(
              'load',
              () => {
                resolve(undefined)
              },
              {
                signal: abortController.signal,
              },
            )

            scriptEle.addEventListener(
              'error',
              () => {
                reject(new Error(`Failed to load the script ${scriptEle.src}`))
              },
              {
                signal: abortController.signal,
              },
            )

            document.body.appendChild(scriptEle)
          } catch (error) {
            console.warn('Failed to load script', error)
            reject(error)
          }
        })

        window.QuickstreamAPI.init({
          publishableApiKey,
        })
        const newTrustedFrame = await new Promise<TrustedFrame>(
          (resolve, reject) => {
            window.QuickstreamAPI.creditCards.createTrustedFrame(
              {
                config: {
                  supplierBusinessCode,
                },
                iframe: {
                  style: {
                    width: '100%',
                  },
                },
                showAcceptedCards: true,
                showRequiredIndicators: true,
              },
              (errors, data) => {
                if (errors) {
                  reject(errors)
                  return
                }
                resolve(data.trustedFrame)
              },
            )
          },
        )

        if (!abortController.signal.aborted) {
          setLoadState({
            trustedFrame: newTrustedFrame,
            isLoading: false,
            loadError: null,
          })
        }
      } catch (error) {
        if (!abortController.signal.aborted) {
          setLoadState({
            trustedFrame: null,
            isLoading: false,
            loadError: error as Error,
          })
        }
      }
    }

    run()

    return () => {
      abortController.abort()
      document.body.removeChild(scriptEle)
    }
  }, [isTestMode, publishableApiKey, supplierBusinessCode])

  const recaptchaType = React.useMemo(
    () => captchaType ?? 'CHECKBOX',
    [captchaType],
  )

  const hanedleCaptchaChange = React.useCallback((newValue: string | null) => {
    setCompleteTransactionState((currentState) => ({
      ...currentState,
      captchaToken: newValue,
      displayCaptchaRequired: newValue === null,
    }))
  }, [])

  const recaptchaProps = useReCAPTCHAProps({
    captchaSiteKey,
    captchaRef,
    onCaptchaChange: hanedleCaptchaChange,
    captchaType: recaptchaType,
  })

  const getRecaptchaToken = React.useCallback(async () => {
    switch (captchaType) {
      case 'INVISIBLE': {
        // Only reset the invisible captcha. Resetting a checkbox captcha here
        // would invalidate the token the user already solved.
        captchaRef.current?.reset()
        const token = await captchaRef.current
          ?.executeAsync()
          .catch((error) => {
            console.log('Invisible captcha executeAsync failure', error)
            return null
          })
        if (!token) {
          console.log('Captcha token failure')
          bulmaToast.toast({
            message: 'Failed to get a captcha token',
            type: 'is-danger',
            extraClasses: 'ob-toast cypress-failed-captcha-token-creation',
            duration: 4000,
            pauseOnHover: true,
            closeOnClick: true,
          })
        }
        return {
          recaptchaToken: token ?? null,
          displayCaptchaRequired: false,
        }
      }
      case 'CHECKBOX':
      default:
        return { recaptchaToken: captchaToken, displayCaptchaRequired: true }
    }
  }, [captchaToken, captchaType])

  const handleSubmit = React.useCallback(async () => {
    if (!trustedFrame) {
      return
    }

    setCompleteTransactionState((currentState) => ({
      ...currentState,
      isCompletingTransaction: true,
      completeTransactionError: null,
    }))

    trustedFrame.submitForm(async (errors, data) => {
      if (errors) {
        console.log('Invalid payment form submission', errors)
        setCompleteTransactionState((currentState) => ({
          ...currentState,
          isCompletingTransaction: false,
          completeTransactionError: null,
        }))
        return
      }

      let recaptcha: { siteKey: string; token: string } | undefined
      if (captchaSiteKey) {
        const { recaptchaToken, displayCaptchaRequired } =
          await getRecaptchaToken()

        if (!recaptchaToken) {
          setCompleteTransactionState({
            captchaToken: null,
            displayCaptchaRequired,
            isCompletingTransaction: false,
            completeTransactionError: null,
          })
          return
        }

        recaptcha = {
          siteKey: captchaSiteKey,
          token: recaptchaToken,
        }
      }

      paymentService.westpacQuickStream
        .completeTransaction({
          session,
          singleUseTokenId: data.singleUseToken.singleUseTokenId,
          recaptcha,
        })
        .then(onCompleted)
        .catch((error) => {
          // A captcha token can only be verified once, so a new one is
          // required for any retry. reset() does not call onChange, so the
          // stored token must be cleared explicitly, otherwise a retry would
          // submit the spent token and never show the "required" message.
          captchaRef.current?.reset()
          setCompleteTransactionState((currentState) => ({
            ...currentState,
            captchaToken: null,
            displayCaptchaRequired: false,
            isCompletingTransaction: false,
            completeTransactionError: error,
          }))
        })
    })
  }, [trustedFrame, getRecaptchaToken, session, captchaSiteKey, onCompleted])

  const [{ isCancellingTransaction, cancelError }, setCancelState] =
    React.useState<{
      isCancellingTransaction: boolean
      cancelError: Error | null
    }>({
      isCancellingTransaction: false,
      cancelError: null,
    })

  const clearCancelError = React.useCallback(() => {
    setCancelState({
      isCancellingTransaction: false,
      cancelError: null,
    })
  }, [])

  const handleCancel = React.useCallback(async () => {
    setCancelState({
      isCancellingTransaction: true,
      cancelError: null,
    })
    try {
      await paymentService.westpacQuickStream.cancelPayment({
        session,
      })
      onCancelled()
    } catch (error) {
      console.warn('Failed to cancel payment', error)
      setCancelState({
        isCancellingTransaction: false,
        cancelError: error as Error,
      })
    }
  }, [session, onCancelled])

  return (
    <>
      {isLoading && (
        <section>
          <div className="cypress-loading has-text-centered">
            <OnLoading className="has-text-centered"></OnLoading>
            <span>Building payment form...</span>
          </div>
        </section>
      )}

      {loadError && (
        <section className="cypress-payment-form-loading-error-message">
          <div className="ob-payment-form__error-icon-container has-text-centered has-margin-bottom-8">
            <MaterialIcon className="ob-payment-form__error-icon has-text-danger icon-x-large">
              error
            </MaterialIcon>
          </div>
          <p className="ob-payment-form__error-message has-text-centered has-margin-bottom-4">
            {loadError.message}
          </p>
        </section>
      )}

      <section>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            handleSubmit()
          }}
        >
          <div className="ob-payment-form__westpac-quickstream-container">
            {!!appImageUrl && (
              <figure className="image is-128x128 has-margin-bottom-6 ml-auto mr-auto">
                <img
                  alt="Application Icon"
                  className="is-rounded"
                  src={appImageUrl}
                />
              </figure>
            )}
            {!!title && (
              <h3 className="title is-3 is-size-3-mobile ob-header__heading has-text-centered">
                {title}
              </h3>
            )}
            <label className="label ob-label has-text-centered">
              Fill out the form below to complete your secure payment.
            </label>

            <div className="ob-payment-form__westpac-quickstream-amount">
              <div>Amount</div>
              <div className="ob-payment-form__westpac-quickstream-amount-value">
                {localisationService.formatCurrency(session.amount)}
              </div>
            </div>
            <div
              data-quickstream-api="creditCardContainer"
              className="quickstream-credit-card-container"
            ></div>
            {!isLoading && !loadError && captchaSiteKey && (
              <>
                <ReCAPTCHA
                  {...recaptchaProps}
                  className="ob-input cypress-captcha-control ob-payment-form__westpac-quickstream-captcha"
                />
                {displayCaptchaRequired && (
                  <FormElementValidationMessage
                    message="Please complete the CAPTCHA successfully"
                    className="cypress-required"
                  />
                )}
              </>
            )}
          </div>
          {!isLoading && !loadError && (
            <div className="ob-payment-form__westpac-quickstream-form-actions">
              <button
                type="button"
                disabled={isCompletingTransaction || isCancellingTransaction}
                onClick={handleCancel}
                className={clsx('button ob-button is-outlined', {
                  'is-loading': isCancellingTransaction,
                })}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCompletingTransaction || isCancellingTransaction}
                className={clsx('button ob-button is-success', {
                  'is-loading': isCompletingTransaction,
                })}
              >
                Make Payment
              </button>
            </div>
          )}
        </form>
      </section>

      <Modal
        isOpen={!!completeTransactionError}
        title="Payment Issue"
        className="cypress-payment-error-close-button"
        actions={
          <>
            <button
              type="button"
              className="button ob-button cypress-payment-error-close-button is-primary"
              onClick={clearCompleteTransactionError}
              autoFocus
            >
              Okay
            </button>
          </>
        }
      >
        <>
          <div>
            {completeTransactionError instanceof Error
              ? completeTransactionError.message
              : completeTransactionError}
          </div>
          {completeTransactionError instanceof OneBlinkAppsError && (
            <OneBlinkAppsErrorOriginalMessage
              error={completeTransactionError.originalError}
            />
          )}
        </>
      </Modal>

      <Modal
        isOpen={!!cancelError}
        title="Cancel Issue"
        className="cypress-cancel-error-close-button"
        actions={
          <>
            <button
              type="button"
              className="button ob-button cypress-cancel-error-close-button is-primary"
              onClick={clearCancelError}
              autoFocus
            >
              Okay
            </button>
          </>
        }
      >
        <>
          <div>
            {cancelError instanceof Error ? cancelError.message : cancelError}
          </div>
          {cancelError instanceof OneBlinkAppsError && (
            <OneBlinkAppsErrorOriginalMessage
              error={cancelError.originalError}
            />
          )}
        </>
      </Modal>
    </>
  )
}

export default React.memo(WestpacQuickStreamPaymentForm)
