import * as React from 'react'
import OnLoading from './components/renderer/OnLoading'
import Modal from './components/renderer/Modal'
import OneBlinkFormBase from './OneBlinkFormBase'
import useFormSubmissionAutoSaveState from './hooks/useFormSubmissionAutoSaveState'
import { OneBlinkFormUncontrolled } from './OneBlinkForm'

type OneBlinkAutoSaveFormProps = Extract<
  React.ComponentProps<typeof OneBlinkFormUncontrolled>,
  { audience: 'SUBMITTER' }
> & {
  /** Pass a unique key for this submission e.g. the `externalId` the parameter */
  autoSaveKey: string
  /**
   * By default, auto save data is removed when the user clicks Submit. If you
   * would like auto save data to persist and clean up the auto save data later,
   * pass `false`.
   */
  removeAutoSaveDataBeforeSubmit?: boolean
  /**
   * By default, auto save data is removed when the user clicks Save Draft. If
   * you would like auto save data to persist and clean up the auto save data
   * later, pass `false`.
   */
  removeAutoSaveDataBeforeSaveDraft?: boolean
  /** The title of the dialog displayed when auto save data is found. */
  autoSavePromptTitle?: string
  /**
   * The message of the dialog displayed when auto save data is found. Use this
   * to describe what "start again" returns to (e.g. a draft or pre-filled data)
   * for your use case.
   */
  autoSavePromptMessage?: string
  /**
   * The label of the button that discards the auto save data and returns to the
   * `initialSubmission` (or a new submission if there is none).
   */
  autoSavePromptStartAgainLabel?: string
  /** The label of the button that restores the auto save data. */
  autoSavePromptContinueLabel?: string
}

function OneBlinkAutoSaveForm({
  form,
  initialSubmission,
  resumeAtElement,
  autoSaveKey,
  removeAutoSaveDataBeforeSubmit,
  removeAutoSaveDataBeforeSaveDraft,
  autoSavePromptTitle = 'Continue?',
  autoSavePromptMessage = 'We found an in progress submission, would you like to pick up where you left off or start again?',
  autoSavePromptStartAgainLabel = 'Start Again',
  autoSavePromptContinueLabel = 'Continue',
  disabled,
  onCancel,
  onSubmit,
  onSaveDraft,
  resumeSectionState,
  resumePreviousElapsedDurationSeconds,
  ...props
}: OneBlinkAutoSaveFormProps) {
  const {
    definition,
    submission,
    isLoadingAutoSaveSubmission,
    isAutoSaveSubmissionAvailable,
    startNewSubmission,
    continueAutoSaveSubmission,
    handleSubmit,
    handleCancel,
    handleSaveDraft,
    setFormSubmission,
    handleNavigateAway,
    lastElementUpdated,
    executedLookups,
    sectionState,
    getCurrentSubmissionDuration,
  } = useFormSubmissionAutoSaveState({
    form,
    initialSubmission,
    resumeAtElement,
    autoSaveKey,
    removeAutoSaveDataBeforeSubmit,
    removeAutoSaveDataBeforeSaveDraft,
    onCancel,
    onSubmit,
    onSaveDraft,
    formIsDisabled: disabled,
    resumeSectionState,
    resumePreviousElapsedDurationSeconds,
  })

  if (isLoadingAutoSaveSubmission) {
    return (
      <div className="cypress-loading has-text-centered">
        <OnLoading className="has-text-centered"></OnLoading>
      </div>
    )
  }

  if (isAutoSaveSubmissionAvailable) {
    return (
      <Modal
        isOpen
        title={autoSavePromptTitle}
        cardClassName="cypress-continue-auto-save"
        actions={
          <>
            <button
              type="button"
              className="button ob-button is-light cypress-continue-auto-save-start-again-button"
              onClick={() => {
                startNewSubmission()
              }}
            >
              {autoSavePromptStartAgainLabel}
            </button>
            <button
              type="button"
              className="button ob-button is-primary cypress-continue-auto-save-continue-button"
              onClick={continueAutoSaveSubmission}
              autoFocus
            >
              {autoSavePromptContinueLabel}
            </button>
          </>
        }
      >
        {autoSavePromptMessage}
      </Modal>
    )
  }
  return (
    <OneBlinkFormBase
      {...props}
      isReadOnly={false}
      submission={submission}
      definition={definition}
      onCancel={handleCancel}
      onSubmit={handleSubmit}
      onSaveDraft={handleSaveDraft}
      setFormSubmission={setFormSubmission}
      handleNavigateAway={handleNavigateAway}
      lastElementUpdated={lastElementUpdated}
      executedLookups={executedLookups}
      sectionState={sectionState}
      getCurrentSubmissionDuration={getCurrentSubmissionDuration}
    />
  )
}

/**
 * This component is a drop in replacement for {@link OneBlinkForm} with the
 * addition of auto save happening periodically to prevent users from losing
 * submission data.
 *
 * If you need auto saving with a controlled form, see the
 * {@link OneBlinkFormControlled} component for a full example.
 *
 * @param props
 * @returns
 * @group Components
 */
export default React.memo(OneBlinkAutoSaveForm)
