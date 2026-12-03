import * as React from 'react'
import { flushSync } from 'react-dom'
import { createTheme as createMuiTheme, ThemeProvider } from '@mui/material'
import Tooltip from './components/renderer/Tooltip'
import { Prompt, useHistory } from 'react-router-dom'
import clsx from 'clsx'
import * as bulmaToast from 'bulma-toast'
import {
  localisationService,
  submissionService,
  attachmentsService,
} from './apps'
import {
  EnvironmentTypes,
  FormTypes,
  FormsAppsTypes,
  ScheduledTasksTypes,
  SubmissionTypes,
} from '@oneblink/types'
import * as H from 'history'
import { LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV2'

import Modal from './components/renderer/Modal'
import cleanFormSubmissionModel from './services/cleanFormSubmissionModel'
import PageFormElements from './components/renderer/PageFormElements'
import useFormValidation from './hooks/useFormValidation'
import useConditionalLogic from './hooks/useConditionalLogic'
import useStructuralSharing from './hooks/useStructuralSharing'
import usePages from './hooks/usePages'
import useLookups from './hooks/useLookups'
import { FormDefinitionContext } from './hooks/useFormDefinition'
import {
  ReplaceInjectablesOverridesContext,
  ReplaceInjectablesOverrides,
} from './hooks/useReplaceInjectablesOverrides'
import { InjectPagesContext } from './hooks/useInjectPages'
import { FormElementOptionsContextProvider } from './hooks/useDynamicOptionsLoaderState'
import { FormElementLookupsContextProvider } from './hooks/useFormElementLookups'
import { OneBlinkFormContainerContext } from './hooks/useOneBlinkFormContainer'
import { GoogleMapsApiKeyContext } from './hooks/useGoogleMapsApiKey'
import { AbnLookupAuthenticationGuidContext } from './hooks/useAbnLookupAuthenticationGuid'
import { CaptchaContext } from './hooks/useCaptcha'
import { FormIsReadOnlyContext } from './hooks/useFormIsReadOnly'
import { FormAudienceContext } from './hooks/useFormAudience'
import { AttachmentBlobsProvider } from './hooks/attachments/useAttachmentBlobs'
import useIsOffline from './hooks/useIsOffline'
import CustomisableButtonInner from './components/renderer/CustomisableButtonInner'
import {
  CaptchaType,
  ExecutedLookups,
  FormElementsValidation,
  NestedFormElementValueChangeHandler,
  SetFormSubmission,
  SectionState,
} from './types/form'
import checkBsbsAreInvalid from './services/checkBsbsAreInvalid'
import checkIfBsbsAreValidating from './services/checkIfBsbsAreValidating'
import checkIfAttachmentsExist from './services/checkIfAttachmentsExist'
import { injectDynamicElements } from './services/dynamic-elements'
import useAuth from './hooks/useAuth'
import { formElementsService } from '@oneblink/sdk-core'
import { TaskContext } from './hooks/useTaskContext'
import { OnUploadAttachmentContext } from './hooks/useOnUploadAttachment'
import { injectOptionsAcrossAllElements } from './services/injectableOptions'
import MaterialIcon from './components/MaterialIcon'
import ReCAPTCHA from 'react-google-recaptcha'
import ValidationErrorsCard from './components/ValidationErrorsCard'
import {
  getElementDisplayNameForAnalyticsEvent,
  sendGoogleAnalyticsEvent,
} from './utils/sendGoogleAnalyticsEvent'
import { useUserProfileForInjectablesOutsideContext } from './hooks/useUserProfileForInjectables'
import { ValidationIconConfigurationContext } from './hooks/useValidationIconConfiguration'
import { Clickable } from './components/Clickable'
import { EditableFormElementIdsContext } from './hooks/useEditableFormElementIds'
import { expandEditableFormElementIds } from './utils/read-only-form-elements'
import { useRegisterFormSubmissionAttempt } from './hooks/useFormSubmissionAttempt'
import {
  useRegisterFormIsDirty,
  useRegisterAllowFormNavigation,
  FormMarkDirtyContextProvider,
} from './hooks/useFormIsDirty'

enum AttachmentUploadStatus {
  ATTACHMENTS_UPLOADED = 'ATTACHMENTS_UPLOADED',
  ATTACHMENTS_UPLOAD_BLOCKING = 'ATTACHMENTS_UPLOAD_BLOCKING',
  ATTACHMENTS_UPLOAD_NON_BLOCKING = 'ATTACHMENTS_UPLOAD_NON_BLOCKING',
}

enum SubmissionPreparationStatus {
  OFFLINE_SUBMISSION = 'OFFLINE_SUBMISSION',
  SUBMISSION_READY = 'SUBMISSION_READY',
}

type HostAttemptPhase =
  | { status: 'idle' }
  | { status: 'preparing'; continueWithAttachments: boolean }
  | { status: 'prompt-attachments' }
  | { status: 'prompt-offline'; continueWithAttachments: boolean }
  | { status: 'resolved'; result: false | (() => void) }

type HostPreparationResult =
  | { status: SubmissionPreparationStatus.OFFLINE_SUBMISSION }
  | { status: AttachmentUploadStatus.ATTACHMENTS_UPLOAD_NON_BLOCKING }
  | { status: SubmissionPreparationStatus.SUBMISSION_READY }
  | undefined

const idlePhase: HostAttemptPhase = { status: 'idle' }

function HostPreparationEffect({
  continueWithAttachments,
  prepareSubmission,
  onResult,
}: {
  continueWithAttachments: boolean
  prepareSubmission: (
    continueWhilstAttachmentsAreUploading: boolean,
  ) => Promise<HostPreparationResult>
  onResult: (result: HostPreparationResult) => void
}) {
  // prepareSubmission is in the dep array so that an environment change
  // (e.g. going offline) that recreates prepareSubmission will re-trigger
  // preparation with the updated closure. The cleanup function cancels
  // the prior in-flight call before the new one starts.
  React.useEffect(() => {
    let cancelled = false
    prepareSubmission(continueWithAttachments).then((result) => {
      if (!cancelled) {
        onResult(result)
      }
    })
    return () => {
      cancelled = true
    }
  }, [continueWithAttachments, onResult, prepareSubmission])
  return null
}

type OneBlinkFormDisplayProps = {
  /**
   * A [Google Maps API
   * Key](https://developers.google.com/maps/documentation/javascript/get-api-key).
   * Required if the form contains a `location` form element.
   */
  googleMapsApiKey?: string
  /** Hex colour value for certain inputs (defaults to `#4c8da7`). */
  primaryColour?: string
  /**
   * Pass a task if the user was attempting to complete a scheduled task via a
   * form submission
   */
  task?: ScheduledTasksTypes.Task
  /**
   * Pass a task group if the user was attempting to complete a scheduled task
   * associated with a group via a form submission
   */
  taskGroup?: ScheduledTasksTypes.TaskGroup
  /**
   * Pass a task group instance if the user was attempting to complete a
   * scheduled task associated with a group via a form submission
   */
  taskGroupInstance?: ScheduledTasksTypes.TaskGroupInstance
  /**
   * Override the default behaviour when injecting values, such as in an info
   * element or a default value.
   */
  replaceInjectablesOverrides?: ReplaceInjectablesOverrides
  /**
   * Audience used to evaluate `isHidden` / `hiddenFrom` on form elements.
   *
   * - `SUBMITTER` — users submitting the form
   * - `APPROVER` — approvers reviewing the form submission
   */
  audience: FormTypes.FormElementHiddenFromAudience
}

type OneBlinkReadOnlyFormPrimaryActionProps =
  | {
      /**
       * Renders a button on the last visible page in the position the submit
       * button would be, such as a button to continue to payment. Requires
       * `onPrimaryActionClick`. The `buttons` styling does not apply.
       */
      primaryActionLabel: string
      /** Called when the primary action button is clicked. */
      onPrimaryActionClick: () => unknown
      /** Show the primary action button as loading and prevent it being clicked. */
      isPrimaryActionLoading?: boolean
      /** Prevent the primary action button from being clicked. */
      isPrimaryActionDisabled?: boolean
    }
  | {
      primaryActionLabel?: never
      onPrimaryActionClick?: never
      isPrimaryActionLoading?: never
      isPrimaryActionDisabled?: never
    }

export type OneBlinkReadOnlyFormProps = OneBlinkFormDisplayProps &
  OneBlinkReadOnlyFormPrimaryActionProps &
  (
    | (OneBlinkFormControlledProps & {
        /**
         * Element ids that remain editable. All other elements are read-only.
         * Requires the same controlled submission props as
         * `OneBlinkFormControlled`.
         */
        editableFormElementIds: string[]
        form?: never
        initialSubmission?: never
      })
    | (OneBlinkFormUncontrolledProps & {
        /** Omit to render every form element as read-only. */
        editableFormElementIds?: never
        definition?: never
        submission?: never
        setFormSubmission?: never
        lastElementUpdated?: never
        executedLookups?: never
        sectionState?: never
      })
  )

export type OneBlinkFormBaseProps = OneBlinkFormDisplayProps & {
  editableFormElementIds?: string[]
  /** The function to call when the user cancels the form */
  onCancel: () => unknown
  /**
   * The function to call when the user submits the form with valid submission
   * data. See
   * [NewFormSubmission](https://oneblink.github.io/apps/modules/submissionService.html#NewFormSubmission)
   * for the structure of the argument.
   */
  onSubmit: (newFormSubmission: submissionService.NewFormSubmission) => unknown
  /** Whether the form is currently able to be submitted. False by default. */
  disabled?: boolean
  /** Whether the form is in preview mode. False by default. */
  isPreview?: boolean
  /**
   * An [ABN Lookup Authentication
   * Guid](https://abr.business.gov.au/Tools/WebServices). Required if the form
   * contains a `abn` form element.
   */
  abnLookupAuthenticationGuid?: string
  /**
   * A [reCAPTCHA Site Key](https://developers.google.com/recaptcha/intro).
   * Required if the form contains a `captcha` form element.
   */
  captchaSiteKey?: string
  /** Change properties for certain buttons on the form. */
  buttons?: FormsAppsTypes.FormsListStyles['buttons']
  /** Set a custom validation icon and accessible label. */
  validationIcon?: EnvironmentTypes.FormsAppEnvironmentStyles['validationIcon']
  /** Number of days attachments are retained for. */
  attachmentRetentionInDays?: number
  /**
   * If set to `false`, submission will be prevented while offline. If set to
   * `true`, the user will be prompted to allow them to continue with
   * attachments uploading in the background later.
   */
  isPendingQueueEnabled: boolean
  /**
   * The function to call when the user wishes to save their submission data as
   * a draft submission. If not specified, drafts cannot be saved. See
   * [NewDraftSubmission](https://oneblink.github.io/apps/modules/submissionService.html#NewDraftSubmission)
   * for the structure of the argument.
   */
  onSaveDraft?: (
    newDraftSubmission: submissionService.NewDraftSubmission,
  ) => unknown
  /**
   * The function to call when the user needs to navigate away from the form.
   * e.g. `history.push`
   */
  handleNavigateAway?: () => unknown
  /**
   * Determines whether the form is submittable or not. Info page type forms
   * show a "Done" button instead of a "Submit" button. Defaults to
   * "CALCULATED"
   */
  isInfoPage?: 'YES' | 'NO' | 'CALCULATED'
  /**
   * The function to call when a user uploads an attachment through an element
   * that allows attachment upload. See
   * [uploadAttachment](https://oneblink.github.io/apps/modules/attachmentsService.html#uploadAttachment)
   * for the structure of the argument and a sample function to be used.
   */
  onUploadAttachment?: typeof attachmentsService.uploadAttachment
  /**
   * Determines whether to use checkboxes or invisible recaptcha v2 for captcha
   * elements. Defaults to "CHECKBOX"
   */
  captchaType?: CaptchaType

  /**
   * Whether the form should use a navigable validation errors notification, or
   * a simple validation errors notification
   *
   * @default true
   */
  shouldUseNavigableValidationErrorsNotification?: boolean
  /** Various settings for the navigable validation errors notification */
  navigableValidationErrorsNotificationSettings?: {
    /**
     * A pixel offset for validation error navigation markers. Use this to
     * account for any headers your page might have. If not set, we will attempt
     * to calculate the offset for you. Please note: Calculating this value is
     * not supported when passing in a `scrollableContainerId`.
     */
    navigationTopOffset?: number
    /**
     * The HTML Element ID of the scrollable container your form resides in. If
     * not set, will scroll on the window.
     */
    scrollableContainerId?: string
  }
  /**
   * Whether to scroll to the top of the page when the user navigates to a new
   * page. If false the window will scroll to the top of the page stepper.
   * Defaults to false.
   */
  scrollToTopOfPage?: boolean
  /** The function to call when determining the current submission duration. */
  getCurrentSubmissionDuration?: () => number
  /** The function to call when the window.beforeunload event occurs. */
  onBeforeUnload?: (props: {
    submission: SubmissionTypes.S3SubmissionData['submission']
    definition: FormTypes.Form
    lastElementUpdated: FormTypes.FormElement | undefined
    submissionDuration: number | undefined
  }) => void
}

export type OneBlinkFormUncontrolledProps = {
  /** The OneBlink Form to render */
  form: FormTypes.Form
  /** The initial submission data */
  initialSubmission?: SubmissionTypes.S3SubmissionData['submission']
}

export type OneBlinkFormControlledProps = {
  definition: FormTypes.Form
  submission: SubmissionTypes.S3SubmissionData['submission']
  setFormSubmission: SetFormSubmission
  lastElementUpdated?: FormTypes.FormElement
  executedLookups: ExecutedLookups
  sectionState?: SectionState
}

type Props = OneBlinkFormBaseProps &
  OneBlinkFormControlledProps & {
    isReadOnly: boolean
    primaryActionLabel?: string
    onPrimaryActionClick?: () => unknown
    isPrimaryActionLoading?: boolean
    isPrimaryActionDisabled?: boolean
  }

function OneBlinkFormBase({
  googleMapsApiKey,
  abnLookupAuthenticationGuid,
  captchaSiteKey,
  definition,
  disabled,
  isPreview,
  submission,
  isReadOnly,
  primaryActionLabel,
  onPrimaryActionClick,
  isPrimaryActionLoading,
  isPrimaryActionDisabled,
  onCancel,
  onSubmit,
  onSaveDraft,
  setFormSubmission,
  buttons,
  validationIcon,
  primaryColour,
  attachmentRetentionInDays,
  isPendingQueueEnabled,
  handleNavigateAway,
  isInfoPage: isInfoPageProp,
  lastElementUpdated,
  executedLookups,
  task,
  taskGroup,
  taskGroupInstance,
  onUploadAttachment,
  captchaType,
  shouldUseNavigableValidationErrorsNotification = true,
  navigableValidationErrorsNotificationSettings,
  replaceInjectablesOverrides,
  sectionState,
  scrollToTopOfPage,
  getCurrentSubmissionDuration,
  onBeforeUnload,
  audience,
  editableFormElementIds,
}: Props) {
  const isOffline = useIsOffline()
  const { isUsingFormsKey } = useAuth()
  const userProfileForInjectables = useUserProfileForInjectablesOutsideContext(
    replaceInjectablesOverrides?.getUserProfile,
  )
  const captchasRef = React.useRef<Array<ReCAPTCHA>>([])

  const theme = React.useMemo(
    () =>
      createMuiTheme({
        palette: {
          primary: {
            main: primaryColour || '#4c8da7',
          },
          success: {
            main: '#4caf50',
          },
        },
      }),
    [primaryColour],
  )

  React.useEffect(() => {
    const beforeUnload = () => {
      onBeforeUnload?.({
        submission,
        definition,
        lastElementUpdated,
        submissionDuration: getCurrentSubmissionDuration?.(),
      })
    }
    window.addEventListener('beforeunload', beforeUnload)
    return () => {
      window.removeEventListener('beforeunload', beforeUnload)
    }
  }, [
    lastElementUpdated,
    getCurrentSubmissionDuration,
    onBeforeUnload,
    submission,
    definition,
  ])

  const isInfoPage = React.useMemo(() => {
    if (!!isInfoPageProp && isInfoPageProp !== 'CALCULATED') {
      return isInfoPageProp === 'YES'
    }
    return formElementsService.determineIsInfoPage(definition)
  }, [definition, isInfoPageProp])

  const taskContextValue = React.useMemo(() => {
    return {
      task,
      taskGroup,
      taskGroupInstance,
    }
  }, [task, taskGroup, taskGroupInstance])

  //
  //
  // #region Form Definition

  const pages = React.useMemo<FormTypes.PageElement[]>(() => {
    if (definition.isMultiPage) {
      return definition.elements.reduce(
        (
          pageElements: FormTypes.PageElement[],
          formElement: FormTypes.FormElement,
        ) => {
          if (formElement.type === 'page') {
            pageElements.push(formElement)
          }
          return pageElements
        },
        [],
      )
    } else {
      return [
        {
          type: 'page',
          id: definition.id.toString(),
          label: definition.name,
          elements: definition.elements,
          conditionallyShow: false,
          requiresAllConditionallyShowPredicates: false,
        },
      ]
    }
  }, [
    definition.elements,
    definition.id,
    definition.isMultiPage,
    definition.name,
  ])

  const pagesWithDynamicElements = React.useMemo<
    FormTypes.PageElement[]
  >(() => {
    return injectDynamicElements(pages) as FormTypes.PageElement[]
  }, [pages])

  const expandedEditableFormElementIds = React.useMemo(
    () =>
      expandEditableFormElementIds(
        editableFormElementIds,
        pagesWithDynamicElements,
      ),
    [editableFormElementIds, pagesWithDynamicElements],
  )

  // #endregion
  //
  //

  //
  //
  // #region Unsaved Changed

  const history = useHistory()

  const [isPreparingToSubmit, setIsPreparingToSubmit] =
    React.useState<boolean>(false)
  const [
    { isDirty, isNavigationAllowed, hasConfirmedNavigation, goToLocation },
    setUnsavedChangesState,
  ] = React.useState<{
    isDirty: boolean
    isNavigationAllowed: boolean
    hasConfirmedNavigation: boolean | null
    goToLocation: H.Location | null
  }>({
    isDirty: false,
    isNavigationAllowed: false,
    hasConfirmedNavigation: null,
    goToLocation: null,
  })
  const [promptOfflineSubmissionAttempt, setPromptOfflineSubmissionAttempt] =
    React.useState<boolean>(false)
  const [promptUploadingAttachments, setPromptUploadingAttachments] =
    React.useState<boolean>(false)
  const [hostAttemptPhase, setHostAttemptPhase] =
    React.useState<HostAttemptPhase>(idlePhase)
  const [hostAttemptResolver, setHostAttemptResolver] = React.useState<{
    resolve: (v: false | (() => void)) => void
  } | null>(null)
  const handleBlockedNavigation = React.useCallback<
    (location: H.Location, action: H.Action) => string | boolean
  >((location) => {
    setUnsavedChangesState((current) => ({
      ...current,
      goToLocation: location,
      hasConfirmedNavigation: false,
    }))
    return false
  }, [])

  const handleKeepGoing = React.useCallback(() => {
    setUnsavedChangesState((current) => ({
      ...current,
      goToLocation: null,
      hasConfirmedNavigation: null,
    }))
  }, [])

  const handleDiscardUnsavedChanges = React.useCallback(() => {
    setUnsavedChangesState((current) => ({
      ...current,
      isNavigationAllowed: true,
      hasConfirmedNavigation: true,
    }))
    sendGoogleAnalyticsEvent('oneblink_form_abandon', {
      formId: definition.id,
      formName: definition.name,
      lastElementUpdated:
        getElementDisplayNameForAnalyticsEvent(lastElementUpdated),
      durationUntilAbandon: getCurrentSubmissionDuration?.(),
    })
  }, [
    definition.id,
    definition.name,
    getCurrentSubmissionDuration,
    lastElementUpdated,
  ])

  React.useEffect(() => {
    if (hasConfirmedNavigation) {
      // Navigate to the previous blocked location with your navigate function
      if (goToLocation) {
        history.push(`${goToLocation.pathname}${goToLocation.search}`)
        if (handleNavigateAway) {
          handleNavigateAway()
        }
      } else {
        onCancel()
      }
    }
  }, [
    goToLocation,
    handleNavigateAway,
    hasConfirmedNavigation,
    history,
    onCancel,
  ])

  const handleCancel = React.useCallback(() => {
    if (isDirty) {
      setUnsavedChangesState((current) => ({
        ...current,
        hasConfirmedNavigation: false,
      }))
    } else {
      sendGoogleAnalyticsEvent('oneblink_form_abandon', {
        formId: definition.id,
        formName: definition.name,
        lastElementUpdated:
          getElementDisplayNameForAnalyticsEvent(lastElementUpdated),
        durationUntilAbandon: getCurrentSubmissionDuration?.(),
      })
      onCancel()
    }
  }, [
    isDirty,
    definition.id,
    definition.name,
    lastElementUpdated,
    getCurrentSubmissionDuration,
    onCancel,
  ])

  const allowNavigation = React.useCallback(() => {
    setUnsavedChangesState((current) => ({
      ...current,
      isNavigationAllowed: true,
    }))
  }, [])

  const allowNavigationAfterHostAction = React.useCallback(() => {
    // React Router DOM v5's <Prompt> has no imperative "proceed" API, so the
    // guard must rerender as disabled before the host navigates in the same
    // tick. Migrating to the React Router DOM v6 blocker APIs would allow the
    // blocked transition to proceed directly without flushSync().
    flushSync(allowNavigation)
  }, [allowNavigation])

  // #endregion Unsaved Changed
  //
  //

  //
  //
  // #region Conditional Logic

  const {
    formElementsConditionallyShown,
    conditionalLogicError,
    submissionConditionallyEnabled,
  } = useConditionalLogic({
    formElements: pagesWithDynamicElements,
    submission,
    enableSubmission: definition.enableSubmission,
  })

  // #endregion
  //
  //

  //
  //
  // #region Validation

  const validationErrorToastFocusElementRef =
    React.useRef<HTMLButtonElement | null>(null)
  const [isShowingValidationErrorsCard, setIsShowingValidationErrorsCard] =
    React.useState(false)
  const { validate } = useFormValidation(pages, definition.approvalSteps)

  const recaptchaType = React.useMemo(
    () => captchaType ?? 'CHECKBOX',
    [captchaType],
  )

  const unsharedFormElementsValidation = React.useMemo<
    FormElementsValidation | undefined
  >(
    () =>
      !isReadOnly || expandedEditableFormElementIds !== undefined
        ? validate(
            submission,
            formElementsConditionallyShown,
            executedLookups ?? {},
            recaptchaType,
            isOffline,
            audience,
            expandedEditableFormElementIds,
          )
        : undefined,
    [
      isReadOnly,
      validate,
      submission,
      formElementsConditionallyShown,
      executedLookups,
      recaptchaType,
      isOffline,
      audience,
      expandedEditableFormElementIds,
    ],
  )
  const formElementsValidation = useStructuralSharing(
    unsharedFormElementsValidation,
  )

  React.useEffect(() => {
    if (!formElementsValidation) {
      setIsShowingValidationErrorsCard(false)
    }
  }, [formElementsValidation])

  // #endregion
  //
  //

  //
  //
  // #region Pages

  const [hasAttemptedSubmit, setHasAttemptedSubmit] = React.useState(false)

  const {
    visiblePages,
    renderedPages,
    isFirstVisiblePage,
    isLastVisiblePage,
    isDisplayingCurrentPageError,
    isShowingMultiplePages,
    isStepsHeaderActive,
    toggleStepsNavigation,
    currentPageIndex,
    currentPage,
    currentPageNumber,
    checkDisplayPageError,
    setPageId,
    goToPreviousPage,
    goToNextPage,
    scrollToTopOfPageHTMLElementRef,
  } = usePages({
    hasAttemptedSubmit,
    pages,
    formElementsValidation,
    formElementsConditionallyShown,
    scrollToTopOfPage,
    audience,
  })

  // The accessible names start with the visible text ("Previous" / "Next")
  // to meet WCAG 2.5.3 Label in Name.
  const previousPageAriaLabel = React.useMemo(() => {
    const previousPage = visiblePages[currentPageIndex - 1]
    if (!previousPage) {
      return 'Previous page unavailable, this is the first page'
    }
    return `Previous page: ${previousPage.label}, page ${currentPageIndex} of ${visiblePages.length}`
  }, [currentPageIndex, visiblePages])
  const nextPageAriaLabel = React.useMemo(() => {
    const nextPage = visiblePages[currentPageIndex + 1]
    if (!nextPage) {
      return 'Next page unavailable, this is the last page'
    }
    return `Next page: ${nextPage.label}, page ${currentPageIndex + 2} of ${visiblePages.length}`
  }, [currentPageIndex, visiblePages])

  // #endregion
  //
  //

  //
  //
  // #region Submissions

  const submitButtonLabel = isInfoPage
    ? 'Done'
    : buttons?.submit?.label || 'Submit'
  const submissionDisabledMessage =
    'Submission disabled: Your inputs have not met the criteria for submission'

  const getCurrentSubmissionData = React.useCallback(
    (stripBinaryData: boolean) => {
      const { model, captchaTokens } = cleanFormSubmissionModel(
        submission,
        definition.elements,
        formElementsConditionallyShown,
        stripBinaryData,
      )
      return {
        submission: model,
        captchaTokens,
      }
    },
    [definition.elements, formElementsConditionallyShown, submission],
  )

  const obFormContainerHTMLElementRef = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const obFormContainerHTMLElement = obFormContainerHTMLElementRef.current
    if (obFormContainerHTMLElement) {
      console.log(
        'Setting toast notifications to be appended to HTML Element',
        obFormContainerHTMLElement,
      )
      bulmaToast.setDefaults({
        position: 'bottom-right',
        opacity: 0.95,
        appendTo: obFormContainerHTMLElement,
        message: '',
      })
    }
    return () => {
      bulmaToast.resetDefaults()
    }
  }, [])

  const checkAttachmentsCanBeSubmitted = React.useCallback(
    (
      submission: SubmissionTypes.S3SubmissionData['submission'],
    ): AttachmentUploadStatus => {
      // Prevent submission until all attachment uploads are finished
      // Unless the user is offline, in which case, the uploads will
      // be taken care of by a pending queue if enabled, otherwise
      // the user will be prompted to try again or save a draft.
      if (isOffline) {
        return AttachmentUploadStatus.ATTACHMENTS_UPLOADED
      }
      const attachmentsAreUploading =
        attachmentsService.checkIfAttachmentsAreUploading(
          definition,
          submission,
        )

      if (attachmentsAreUploading) {
        if (isUsingFormsKey || !isPendingQueueEnabled) {
          bulmaToast.toast({
            message:
              'Attachments are still uploading, please wait for them to finish before trying again.',
            type: 'is-primary',
            extraClasses: 'ob-toast cypress-still-uploading-toast',
            duration: 4000,
            pauseOnHover: true,
            closeOnClick: true,
          })
          return AttachmentUploadStatus.ATTACHMENTS_UPLOAD_BLOCKING
        } else {
          return AttachmentUploadStatus.ATTACHMENTS_UPLOAD_NON_BLOCKING
        }
      }

      return AttachmentUploadStatus.ATTACHMENTS_UPLOADED
    },
    [definition, isOffline, isPendingQueueEnabled, isUsingFormsKey],
  )

  const checkBsbsCanBeSubmitted = React.useCallback(
    (submission: SubmissionTypes.S3SubmissionData['submission']) => {
      return !checkBsbsAreInvalid(definition, submission)
    },
    [definition],
  )

  const checkBsbAreValidating = React.useCallback(
    (submission: SubmissionTypes.S3SubmissionData['submission']) => {
      if (checkIfBsbsAreValidating(definition, submission)) {
        bulmaToast.toast({
          message:
            'Bsb(s) are still being validated, please wait for them to finish before trying again.',
          type: 'is-primary',
          extraClasses: 'ob-toast cypress-still-validating-toast',
          duration: 4000,
          pauseOnHover: true,
          closeOnClick: true,
        })
        return false
      }

      return true
    },
    [definition],
  )

  const addCaptchaRef = React.useCallback((recaptcha: ReCAPTCHA) => {
    captchasRef.current.push(recaptcha)
    // this allows the FormElementCaptcha element to unregister any captchas
    return () => {
      captchasRef.current = captchasRef.current.filter(
        (recaptchaInstance) => recaptchaInstance !== recaptcha,
      )
    }
  }, [])

  const captchaContextValue = React.useMemo(
    () => ({
      captchaSiteKey,
      captchaType: recaptchaType,
      addCaptchaRef,
    }),
    [addCaptchaRef, captchaSiteKey, recaptchaType],
  )

  const resetRecaptchas = React.useCallback(() => {
    // unset the submission model value for each captcha element
    const updatedModel = { ...submission }
    formElementsService.forEachFormElement(definition.elements, (element) => {
      if (element.type === 'captcha') {
        updatedModel[element.name] = undefined
      }
    })
    // reset each captcha
    captchasRef.current.forEach((captcha) => {
      captcha.reset()
    })

    setHasAttemptedSubmit(false)
    setFormSubmission((current) => {
      return { ...current, submission: updatedModel }
    })
  }, [definition.elements, setFormSubmission, submission])

  const prepareSubmission = React.useCallback(
    async (
      continueWhilstAttachmentsAreUploading: boolean,
    ): Promise<
      | {
          status: SubmissionPreparationStatus.OFFLINE_SUBMISSION
        }
      | {
          status: AttachmentUploadStatus.ATTACHMENTS_UPLOAD_NON_BLOCKING
        }
      | {
          status: SubmissionPreparationStatus.SUBMISSION_READY
          submissionData: ReturnType<typeof getCurrentSubmissionData>
        }
      | undefined
    > => {
      const submissionData = getCurrentSubmissionData(false)
      if (!checkBsbAreValidating(submissionData.submission)) {
        return
      }
      if (formElementsValidation) {
        console.log('Validation errors', formElementsValidation)
        if (!shouldUseNavigableValidationErrorsNotification) {
          bulmaToast.toast({
            message: 'Please fix validation errors',
            type: 'is-danger',
            extraClasses: 'ob-toast cypress-invalid-submit-attempt',
            duration: 4000,
            pauseOnHover: true,
            closeOnClick: true,
          })
        }
        setIsShowingValidationErrorsCard(true)
        validationErrorToastFocusElementRef.current?.focus()
        return
      }
      if (!checkBsbsCanBeSubmitted(submissionData.submission)) {
        return
      }
      if (!continueWhilstAttachmentsAreUploading) {
        const attachmentStatus = checkAttachmentsCanBeSubmitted(
          submissionData.submission,
        )
        switch (attachmentStatus) {
          case AttachmentUploadStatus.ATTACHMENTS_UPLOAD_BLOCKING:
            // The submitter cannot upload attachments in the background and must wait for them to upload before submitting
            return
          case AttachmentUploadStatus.ATTACHMENTS_UPLOAD_NON_BLOCKING:
            // We can display a prompt allowing the submitter to upload attachments in the background
            return {
              status: attachmentStatus,
            }
          case AttachmentUploadStatus.ATTACHMENTS_UPLOADED:
            break
          default:
            return
        }
      }

      if (captchaType === 'INVISIBLE') {
        if (captchasRef.current.length) {
          if (isOffline) {
            return {
              status: SubmissionPreparationStatus.OFFLINE_SUBMISSION,
            }
          }
          const tokenResults = await Promise.allSettled(
            captchasRef.current.map((captcha) => captcha.executeAsync()),
          )

          const captchaTokens: string[] = []

          for (const result of tokenResults) {
            if (result.status === 'rejected' || !result.value) {
              console.log('Captcha token failure')
              bulmaToast.toast({
                message: 'Failed to get a captcha token',
                type: 'is-danger',
                extraClasses: 'ob-toast cypress-failed-captcha-token-creation',
                duration: 4000,
                pauseOnHover: true,
                closeOnClick: true,
              })
              return
            }
            captchaTokens.push(result.value)
          }

          submissionData.captchaTokens = captchaTokens
        }
      }

      // check if attachments exist
      const newSubmission = checkIfAttachmentsExist(
        definition,
        submissionData.submission,
        attachmentRetentionInDays,
      )
      if (newSubmission) {
        setFormSubmission((currentFormSubmission) => ({
          ...currentFormSubmission,
          submission: newSubmission,
        }))
        bulmaToast.toast({
          message:
            "Some files that were included in your submission have been removed based on your administrator's data retention policy, please remove them and upload them again.",
          type: 'is-danger',
          extraClasses: 'ob-toast cypress-invalid-submit-attempt',
          duration: 4000,
          pauseOnHover: true,
          closeOnClick: true,
        })
        return
      }

      if (isOffline && !isPendingQueueEnabled) {
        console.log('User is offline and form does not support a pending queue')
        return {
          status: SubmissionPreparationStatus.OFFLINE_SUBMISSION,
        }
      }
      return {
        status: SubmissionPreparationStatus.SUBMISSION_READY,
        submissionData: submissionData,
      }
    },
    [
      attachmentRetentionInDays,
      captchaType,
      checkAttachmentsCanBeSubmitted,
      checkBsbAreValidating,
      checkBsbsCanBeSubmitted,
      definition,
      formElementsValidation,
      getCurrentSubmissionData,
      isOffline,
      isPendingQueueEnabled,
      setFormSubmission,
      shouldUseNavigableValidationErrorsNotification,
    ],
  )
  const handleHostPreparationResult = React.useCallback(
    (result: HostPreparationResult) => {
      if (!result) {
        setHostAttemptPhase({ status: 'resolved', result: false })
        return
      }
      switch (result.status) {
        case AttachmentUploadStatus.ATTACHMENTS_UPLOAD_NON_BLOCKING: {
          setPromptUploadingAttachments(true)
          setHostAttemptPhase({ status: 'prompt-attachments' })
          break
        }
        case SubmissionPreparationStatus.OFFLINE_SUBMISSION: {
          setPromptOfflineSubmissionAttempt(true)
          setHostAttemptPhase((current) => ({
            status: 'prompt-offline',
            continueWithAttachments:
              current.status === 'preparing'
                ? current.continueWithAttachments
                : false,
          }))
          break
        }
        case SubmissionPreparationStatus.SUBMISSION_READY: {
          setHostAttemptPhase({
            status: 'resolved',
            result: allowNavigationAfterHostAction,
          })
          break
        }
      }
    },
    [allowNavigationAfterHostAction],
  )

  const attemptFormSubmission = React.useCallback(() => {
    setHasAttemptedSubmit(true)
    setIsPreparingToSubmit(true)
    setHostAttemptPhase({ status: 'preparing', continueWithAttachments: false })
    return new Promise<false | (() => void)>((resolve) => {
      setHostAttemptResolver({ resolve })
    })
  }, [])

  React.useEffect(() => {
    if (hostAttemptPhase.status === 'resolved') {
      setIsPreparingToSubmit(false)
      hostAttemptResolver?.resolve(hostAttemptPhase.result)
      setHostAttemptResolver(null)
      setHostAttemptPhase(idlePhase)
    }
  }, [hostAttemptPhase, hostAttemptResolver])

  useRegisterFormSubmissionAttempt(
    editableFormElementIds === undefined ? undefined : attemptFormSubmission,
  )
  useRegisterFormIsDirty(definition.id, isDirty)
  useRegisterAllowFormNavigation(definition.id, allowNavigationAfterHostAction)

  const handleSubmit = React.useCallback(
    async (
      event:
        | React.FormEvent<HTMLFormElement>
        | React.MouseEvent<HTMLButtonElement, MouseEvent>,
      continueWhilstAttachmentsAreUploading: boolean,
    ) => {
      event.preventDefault()
      // Approvers are not shown a submit button, so reaching here means the
      // browser submitted the form implicitly (e.g. Enter in a text input).
      // Approving is driven separately, and continuing would send a
      // submission analytics event and display validation messages.
      if (disabled || isReadOnly || audience === 'APPROVER') return
      setHasAttemptedSubmit(true)

      setIsPreparingToSubmit(true)

      const submissionResult = await prepareSubmission(
        continueWhilstAttachmentsAreUploading,
      )

      if (!submissionResult) {
        setIsPreparingToSubmit(false)
        return
      }

      switch (submissionResult.status) {
        case AttachmentUploadStatus.ATTACHMENTS_UPLOAD_NON_BLOCKING: {
          setPromptUploadingAttachments(true)
          setIsPreparingToSubmit(false)
          return
        }
        case SubmissionPreparationStatus.OFFLINE_SUBMISSION: {
          setPromptOfflineSubmissionAttempt(true)
          setIsPreparingToSubmit(false)
          return
        }
        case SubmissionPreparationStatus.SUBMISSION_READY: {
          allowNavigation()

          const submissionData = submissionResult.submissionData

          // transplant injected options on the definition
          const elementsWithInjectedOptions = injectOptionsAcrossAllElements({
            contextElements: definition.elements,
            elements: definition.elements,
            submission: submissionData.submission,
            taskContext: taskContextValue,
            userProfile: userProfileForInjectables,
          })
          setIsPreparingToSubmit(false)
          resetRecaptchas()
          onSubmit({
            definition: {
              ...definition,
              elements: elementsWithInjectedOptions,
            },
            submission: submissionData.submission,
            recaptchas: submissionData.captchaTokens.map((token) => ({
              token,
              siteKey: captchaSiteKey as string,
            })),
          })
          sendGoogleAnalyticsEvent('oneblink_form_submit', {
            formId: definition.id,
            formName: definition.name,
            lastElementUpdated:
              getElementDisplayNameForAnalyticsEvent(lastElementUpdated),
            durationUntilSubmission: getCurrentSubmissionDuration?.(),
          })

          return
        }

        default: {
          const never: never = submissionResult
          setIsPreparingToSubmit(false)
          return never
        }
      }
    },
    [
      disabled,
      isReadOnly,
      audience,
      prepareSubmission,
      allowNavigation,
      definition,
      taskContextValue,
      userProfileForInjectables,
      resetRecaptchas,
      onSubmit,
      lastElementUpdated,
      getCurrentSubmissionDuration,
      captchaSiteKey,
    ],
  )

  const handleSaveDraft = React.useCallback(
    (continueWhilstAttachmentsAreUploading: boolean) => {
      if (disabled) return
      if (onSaveDraft) {
        allowNavigation()

        // For drafts we don't need to save the captcha tokens,
        // they will need to prove they are not robot again
        const { submission } = getCurrentSubmissionData(false)
        if (!checkBsbAreValidating(submission)) {
          return
        }
        if (!continueWhilstAttachmentsAreUploading) {
          const attachmentCheckResult =
            checkAttachmentsCanBeSubmitted(submission)
          if (
            attachmentCheckResult ===
            AttachmentUploadStatus.ATTACHMENTS_UPLOAD_NON_BLOCKING
          ) {
            setPromptUploadingAttachments(true)
            return
          }
          if (
            attachmentCheckResult ===
            AttachmentUploadStatus.ATTACHMENTS_UPLOAD_BLOCKING
          ) {
            // The submitter cannot upload attachments in the background and must wait for them to upload before saving draft
            return
          }
        }
        onSaveDraft({
          definition,
          submission,
          backgroundUpload: continueWhilstAttachmentsAreUploading,
          lastElementUpdated,
          sectionState,
          previousElapsedDurationSeconds: getCurrentSubmissionDuration?.(),
        })
      }
    },
    [
      disabled,
      onSaveDraft,
      allowNavigation,
      getCurrentSubmissionData,
      checkBsbAreValidating,
      checkAttachmentsCanBeSubmitted,
      definition,
      lastElementUpdated,
      sectionState,
      getCurrentSubmissionDuration,
    ],
  )

  const handleContinueWithAttachments = React.useCallback(
    (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
      setPromptUploadingAttachments(false)
      if (hostAttemptPhase.status === 'prompt-attachments') {
        setHostAttemptPhase({
          status: 'preparing',
          continueWithAttachments: true,
        })
        return
      }
      if (hasAttemptedSubmit) {
        handleSubmit(e, true)
      } else {
        handleSaveDraft(true)
      }
    },
    [
      handleSubmit,
      hostAttemptPhase.status,
      hasAttemptedSubmit,
      handleSaveDraft,
    ],
  )
  const handleWaitForAttachments = React.useCallback(() => {
    setPromptUploadingAttachments(false)
    if (hostAttemptPhase.status === 'prompt-attachments') {
      setHostAttemptPhase({ status: 'resolved', result: false })
    }
  }, [hostAttemptPhase.status])

  const handleCancelOfflineSubmission = React.useCallback(() => {
    setPromptOfflineSubmissionAttempt(false)
    if (hostAttemptPhase.status === 'prompt-offline') {
      setHostAttemptPhase({ status: 'resolved', result: false })
    }
  }, [hostAttemptPhase.status])

  const handleRetryOfflineSubmission = React.useCallback(
    (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => {
      setPromptOfflineSubmissionAttempt(false)
      if (hostAttemptPhase.status === 'prompt-offline') {
        setHostAttemptPhase({
          status: 'preparing',
          continueWithAttachments: hostAttemptPhase.continueWithAttachments,
        })
      } else {
        handleSubmit(e, false)
      }
    },
    [handleSubmit, hostAttemptPhase],
  )

  // #endregion
  //
  //

  //
  //
  // #region Submission/Definition Changes

  const markFormDirty = React.useCallback(() => {
    setUnsavedChangesState((current) => ({
      ...current,
      isDirty: true,
    }))
  }, [])

  //
  //
  // #region Lookups

  const { handlePagesLookupResult } = useLookups(
    definition.id,
    setFormSubmission,
    markFormDirty,
  )

  // #endregion
  //
  //

  const handleChange = React.useCallback<NestedFormElementValueChangeHandler>(
    (
      element,
      { value, executedLookups, deleteSection, sectionState, isDerivedChange },
    ) => {
      if (
        // Disabled forms still need derived writers (calculation, summary, …)
        // so those elements can recompute and display from the current model.
        (disabled && !isDerivedChange) ||
        element.type === 'page'
      ) {
        return
      }

      if (element.type === 'section') {
        setFormSubmission((currentFormSubmission) => {
          const currentSectionState = currentFormSubmission.sectionState || []
          const existingSectionIndex = currentSectionState.findIndex(
            (section) => section.id === element.id,
          )
          const sectionIsInState = existingSectionIndex >= 0
          let newSectionState: SectionState
          if (sectionIsInState && deleteSection) {
            newSectionState = currentSectionState.filter(
              (section) => section.id !== element.id,
            )
          } else if (sectionIsInState) {
            // Update state of the section
            newSectionState = currentSectionState.map((section, index) =>
              index === existingSectionIndex
                ? {
                    ...section,
                    state:
                      section.state === 'COLLAPSED' ? 'EXPANDED' : 'COLLAPSED',
                  }
                : section,
            )
          } else {
            // Add the section to state
            newSectionState = [
              ...currentSectionState,
              {
                id: element.id,
                state: element.isCollapsed ? 'EXPANDED' : 'COLLAPSED',
              },
            ]
          }

          return {
            ...currentFormSubmission,
            sectionState: newSectionState,
          }
        })
        return
      }

      if (!isDerivedChange) {
        markFormDirty()
      }

      setFormSubmission(
        (currentFormSubmission) => {
          return {
            ...currentFormSubmission,
            submission: {
              ...currentFormSubmission.submission,
              [element.name]:
                typeof value === 'function'
                  ? value(currentFormSubmission.submission[element.name])
                  : value,
            },
            lastElementUpdated: isDerivedChange
              ? currentFormSubmission.lastElementUpdated
              : element,
            executedLookups: {
              ...currentFormSubmission.executedLookups,
              [element.name]:
                typeof executedLookups === 'function'
                  ? executedLookups(
                      currentFormSubmission.executedLookups?.[element.name],
                    )
                  : executedLookups,
            },
            sectionState: sectionState
              ? typeof sectionState === 'function'
                ? sectionState(currentFormSubmission.sectionState)
                : sectionState
              : currentFormSubmission.sectionState,
          }
        },
        { isDerivedChange },
      )
    },
    [disabled, markFormDirty, setFormSubmission],
  )

  // #endregion
  //
  //

  const lastElementUpdatedExistsOnForm = React.useMemo(() => {
    return !!formElementsService.findFormElement(
      definition.elements,
      (el) => el.id === lastElementUpdated?.id,
    )
  }, [definition.elements, lastElementUpdated])

  const lastElementUpdatedPage = React.useMemo(() => {
    return definition.elements.find((pageElement: FormTypes.FormElement) => {
      if (pageElement.type === 'page') {
        return formElementsService.findFormElement(
          pageElement.elements,
          (el) => el.id === lastElementUpdated?.id,
        )
      }
    })
  }, [lastElementUpdated, definition])

  const [hasResumed, setHasResumed] = React.useState(false)
  React.useEffect(() => {
    if (!hasResumed) {
      if (lastElementUpdated && lastElementUpdatedExistsOnForm) {
        if (lastElementUpdatedPage) {
          setPageId(lastElementUpdatedPage.id)
        }
        const element = document.querySelector(
          `[data-element-id="${lastElementUpdated.id}"]`,
        )
        if (element) {
          window.requestAnimationFrame(() => {
            element.scrollIntoView({ behavior: 'smooth' })
          })
        }
      }
      if (sectionState) {
        {
          setFormSubmission((currentFormSubmission) => ({
            ...currentFormSubmission,
            sectionState,
          }))
        }
      }
      setHasResumed(true)
    }
  }, [
    lastElementUpdated,
    hasResumed,
    lastElementUpdatedPage,
    lastElementUpdatedExistsOnForm,
    setPageId,
    sectionState,
    setFormSubmission,
  ])

  if (conditionalLogicError) {
    return (
      <>
        <div className="has-text-centered">
          <MaterialIcon className="has-text-warning icon-x-large">
            error
          </MaterialIcon>
          <h3 className="title is-3">Bad Form Configuration</h3>
          <p className="cypress-conditional-logic-error-message">
            {conditionalLogicError.message}
          </p>
          <p className="has-text-grey">
            {localisationService.formatDatetimeLong(new Date())}
          </p>
        </div>
      </>
    )
  }

  return (
    <FormMarkDirtyContextProvider markDirty={markFormDirty}>
      <ThemeProvider theme={theme}>
        <LocalizationProvider dateAdapter={AdapterDateFns}>
          <ReplaceInjectablesOverridesContext.Provider
            value={replaceInjectablesOverrides}
          >
            <FormDefinitionContext.Provider value={definition}>
              <FormElementOptionsContextProvider formIsReadOnly={isReadOnly}>
                <FormElementLookupsContextProvider>
                  <OneBlinkFormContainerContext.Provider
                    value={obFormContainerHTMLElementRef}
                  >
                    <div
                      className={clsx('ob-form-container', {
                        'is-showing-pages': isShowingMultiplePages,
                      })}
                      ref={obFormContainerHTMLElementRef}
                    >
                      <form
                        name="obForm"
                        className={`ob-form cypress-ob-form ob-form__page-${
                          currentPageIndex + 1
                        }`}
                        noValidate
                        onSubmit={(e) => handleSubmit(e, false)}
                      >
                        <div>
                          <div ref={scrollToTopOfPageHTMLElementRef} />
                          {isShowingMultiplePages && currentPage && (
                            <div
                              className={clsx('ob-steps-navigation', {
                                'is-active': isStepsHeaderActive,
                              })}
                            >
                              <Clickable
                                className={clsx('ob-steps-navigation__header', {
                                  'is-active': isStepsHeaderActive,
                                })}
                                onClick={toggleStepsNavigation}
                              >
                                <span className="icon is-invisible">
                                  <MaterialIcon>
                                    keyboard_arrow_down
                                  </MaterialIcon>
                                </span>
                                <div className="steps-header-active-page">
                                  {isDisplayingCurrentPageError ? (
                                    <span className="icon">
                                      <MaterialIcon className="has-text-danger is-size-4">
                                        warning
                                      </MaterialIcon>
                                    </span>
                                  ) : (
                                    <span
                                      className="steps-header-active-page-icon"
                                      aria-hidden
                                    >
                                      {currentPageNumber}
                                    </span>
                                  )}
                                  <span className="steps-header-active-page-label cypress-tablet-step-title">
                                    {currentPage ? currentPage.label : ''}
                                  </span>
                                </div>
                                <span className="dropdown icon">
                                  <MaterialIcon>
                                    keyboard_arrow_down
                                  </MaterialIcon>
                                </span>
                              </Clickable>

                              <div
                                role="navigation"
                                className={clsx('ob-steps-navigation__steps', {
                                  'is-active': isStepsHeaderActive,
                                })}
                              >
                                <div className="steps is-small is-horizontal-tablet cypress-steps">
                                  {visiblePages.map(
                                    (
                                      page: FormTypes.PageElement,
                                      index: number,
                                    ) => {
                                      const hasErrors =
                                        checkDisplayPageError(page)
                                      return (
                                        <Clickable
                                          key={page.id}
                                          id={`steps-navigation-step-${page.id}`}
                                          aria-label={`${page.label}${hasErrors ? ' has errors' : ''}, page ${index + 1} of ${visiblePages.length}`}
                                          aria-current={
                                            currentPage.id === page.id
                                              ? 'step'
                                              : undefined
                                          }
                                          className={clsx(
                                            'step-item cypress-step-item',
                                            {
                                              'is-active':
                                                currentPage.id === page.id,
                                              'is-completed':
                                                currentPageIndex > index,
                                              'is-error': hasErrors,
                                            },
                                          )}
                                          onClick={(e) => {
                                            e.stopPropagation()
                                            if (page.id !== currentPage.id) {
                                              setPageId(page.id)
                                            }
                                          }}
                                        >
                                          <div
                                            className="step-marker step-marker-error ob-step-marker cypress-step-marker"
                                            aria-hidden
                                            // @ts-expect-error ???
                                            name={`cypress-page-stepper-${index + 1}`}
                                            value={index + 1}
                                          >
                                            {hasErrors ? (
                                              <Tooltip title="Page has errors">
                                                <span className="icon tooltip has-tooltip-top cypress-page-error">
                                                  <MaterialIcon className="has-text-danger is-size-3">
                                                    warning
                                                  </MaterialIcon>
                                                </span>
                                              </Tooltip>
                                            ) : (
                                              <span>{index + 1}</span>
                                            )}
                                          </div>
                                          <div className="step-details ob-step-details">
                                            <p
                                              className="step-title ob-step-title cypress-desktop-step-title"
                                              id={`steps-navigation-step-label-${page.id}`}
                                            >
                                              {page.label}
                                            </p>
                                          </div>
                                        </Clickable>
                                      )
                                    },
                                  )}
                                </div>
                              </div>
                            </div>
                          )}

                          <div
                            className={clsx('ob-steps-navigation__background', {
                              'is-active': isStepsHeaderActive,
                            })}
                            onClick={toggleStepsNavigation}
                          />

                          <div className="steps">
                            <div
                              className={clsx('steps-content', {
                                'is-single-step': !isShowingMultiplePages,
                              })}
                            >
                              <InjectPagesContext.Provider
                                value={handlePagesLookupResult}
                              >
                                <GoogleMapsApiKeyContext.Provider
                                  value={googleMapsApiKey}
                                >
                                  <AbnLookupAuthenticationGuidContext.Provider
                                    value={abnLookupAuthenticationGuid}
                                  >
                                    <ValidationIconConfigurationContext.Provider
                                      value={validationIcon}
                                    >
                                      <CaptchaContext.Provider
                                        value={captchaContextValue}
                                      >
                                        <AttachmentBlobsProvider>
                                          <FormIsReadOnlyContext.Provider
                                            value={isReadOnly}
                                          >
                                            <EditableFormElementIdsContext.Provider
                                              value={
                                                expandedEditableFormElementIds
                                              }
                                            >
                                              <FormAudienceContext.Provider
                                                value={audience}
                                              >
                                                <TaskContext.Provider
                                                  value={taskContextValue}
                                                >
                                                  <OnUploadAttachmentContext.Provider
                                                    value={onUploadAttachment}
                                                  >
                                                    {renderedPages.map(
                                                      (
                                                        pageElement: FormTypes.PageElement,
                                                      ) => (
                                                        <PageFormElements
                                                          key={pageElement.id}
                                                          isActive={
                                                            pageElement.id ===
                                                            currentPage?.id
                                                          }
                                                          formId={definition.id}
                                                          formElementsConditionallyShown={
                                                            formElementsConditionallyShown
                                                          }
                                                          formElementsValidation={
                                                            formElementsValidation
                                                          }
                                                          displayValidationMessages={
                                                            hasAttemptedSubmit ||
                                                            (isDisplayingCurrentPageError &&
                                                              pageElement.id ===
                                                                currentPage?.id)
                                                          }
                                                          pageElement={
                                                            pageElement
                                                          }
                                                          onChange={
                                                            handleChange
                                                          }
                                                          model={submission}
                                                          setFormSubmission={
                                                            setFormSubmission
                                                          }
                                                          sectionState={
                                                            sectionState
                                                          }
                                                        />
                                                      ),
                                                    )}
                                                  </OnUploadAttachmentContext.Provider>
                                                </TaskContext.Provider>
                                              </FormAudienceContext.Provider>
                                            </EditableFormElementIdsContext.Provider>
                                          </FormIsReadOnlyContext.Provider>
                                        </AttachmentBlobsProvider>
                                      </CaptchaContext.Provider>
                                    </ValidationIconConfigurationContext.Provider>
                                  </AbnLookupAuthenticationGuidContext.Provider>
                                </GoogleMapsApiKeyContext.Provider>
                              </InjectPagesContext.Provider>
                            </div>

                            {isShowingMultiplePages && currentPage && (
                              <div className="steps-actions">
                                <div className="steps-action">
                                  <button
                                    type="button"
                                    onClick={goToPreviousPage}
                                    disabled={isFirstVisiblePage}
                                    aria-label={previousPageAriaLabel}
                                    className="button is-light cypress-pages-previous"
                                  >
                                    <span className="icon">
                                      <MaterialIcon>
                                        keyboard_arrow_left
                                      </MaterialIcon>
                                    </span>
                                    <span>Previous</span>
                                  </button>
                                </div>
                                <div className="step-progress-mobile cypress-steps-mobile">
                                  {visiblePages.map(
                                    (page: FormTypes.PageElement, index) => (
                                      <div
                                        key={page.id}
                                        className={clsx(
                                          'step-progress-mobile-dot',
                                          {
                                            'is-active':
                                              currentPage.id === page.id,
                                            'is-completed':
                                              currentPageIndex > index,
                                            'has-background-danger':
                                              currentPage.id !== page.id &&
                                              checkDisplayPageError(page),
                                          },
                                        )}
                                      />
                                    ),
                                  )}
                                </div>
                                <div className="steps-action">
                                  <button
                                    type="button"
                                    onClick={goToNextPage}
                                    disabled={isLastVisiblePage}
                                    aria-label={nextPageAriaLabel}
                                    className="button is-light cypress-pages-next"
                                  >
                                    <span>Next</span>
                                    <span className="icon">
                                      <MaterialIcon>
                                        keyboard_arrow_right
                                      </MaterialIcon>
                                    </span>
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                          {!isReadOnly && audience !== 'APPROVER' && (
                            <div className="buttons ob-buttons ob-buttons-submit">
                              {onSaveDraft && !isInfoPage && (
                                <button
                                  type="button"
                                  className="button ob-button is-primary ob-button-save-draft cypress-save-draft-form"
                                  onClick={() => handleSaveDraft(false)}
                                  disabled={isPreview || disabled}
                                >
                                  <CustomisableButtonInner
                                    label={
                                      buttons?.saveDraft?.label || 'Save Draft'
                                    }
                                    icon={buttons?.saveDraft?.icon}
                                  />
                                </button>
                              )}
                              <span className="ob-buttons-submit__spacer"></span>
                              {!isInfoPage && (
                                <button
                                  type="button"
                                  className="button ob-button is-light ob-button-submit-cancel cypress-cancel-form"
                                  onClick={handleCancel}
                                  disabled={isPreview || disabled}
                                >
                                  <CustomisableButtonInner
                                    label={buttons?.cancel?.label || 'Cancel'}
                                    icon={buttons?.cancel?.icon}
                                  />
                                </button>
                              )}
                              {isLastVisiblePage && (
                                <Tooltip
                                  describeChild
                                  title={
                                    submissionConditionallyEnabled
                                      ? ''
                                      : submissionDisabledMessage
                                  }
                                >
                                  <span>
                                    <button
                                      type="submit"
                                      aria-label={
                                        submissionConditionallyEnabled
                                          ? undefined
                                          : `${submitButtonLabel}. ${submissionDisabledMessage}`
                                      }
                                      className={clsx(
                                        'button ob-button is-success ob-button-submit cypress-submit-form-button cypress-submit-form',
                                        { 'is-loading': isPreparingToSubmit },
                                        {
                                          'ob-button-submit-is-disabled':
                                            submissionConditionallyEnabled,
                                        },
                                      )}
                                      disabled={
                                        isPreview ||
                                        disabled ||
                                        isPreparingToSubmit ||
                                        !submissionConditionallyEnabled
                                      }
                                    >
                                      <CustomisableButtonInner
                                        label={submitButtonLabel}
                                        icon={buttons?.submit?.icon}
                                      />
                                    </button>
                                  </span>
                                </Tooltip>
                              )}
                            </div>
                          )}
                          {isReadOnly &&
                            primaryActionLabel &&
                            onPrimaryActionClick &&
                            isLastVisiblePage && (
                              <div className="buttons ob-buttons ob-buttons-submit">
                                <span className="ob-buttons-submit__spacer"></span>
                                <button
                                  type="button"
                                  className={clsx(
                                    'button ob-button is-primary ob-button-primary-action cypress-primary-action-button',
                                    { 'is-loading': isPrimaryActionLoading },
                                  )}
                                  disabled={
                                    isPrimaryActionDisabled ||
                                    isPrimaryActionLoading
                                  }
                                  onClick={() => onPrimaryActionClick()}
                                >
                                  {primaryActionLabel}
                                </button>
                              </div>
                            )}
                        </div>
                      </form>

                      {/* Unsaved changes prompt when navigating away */}
                      {!isPreview &&
                        (editableFormElementIds !== undefined ||
                          !isReadOnly) && (
                          <React.Fragment>
                            <Prompt
                              when={isDirty && !isNavigationAllowed}
                              message={handleBlockedNavigation}
                            />
                            <Modal
                              isOpen={hasConfirmedNavigation === false}
                              title="Unsaved Changes"
                              cardClassName="cypress-cancel-confirm"
                              titleClassName="cypress-cancel-confirm-title"
                              bodyClassName="cypress-cancel-confirm-body"
                              actions={
                                <>
                                  {onSaveDraft && (
                                    <button
                                      type="button"
                                      className="button ob-button is-success cypress-cancel-confirm-save-draft"
                                      onClick={() => handleSaveDraft(false)}
                                    >
                                      <CustomisableButtonInner
                                        label={
                                          buttons?.saveDraft?.label ||
                                          'Save Draft'
                                        }
                                        icon={buttons?.saveDraft?.icon}
                                      />
                                    </button>
                                  )}
                                  <span style={{ flex: 1 }}></span>
                                  <button
                                    type="button"
                                    className="button ob-button is-light cypress-cancel-confirm-back"
                                    onClick={handleKeepGoing}
                                  >
                                    <CustomisableButtonInner
                                      label={
                                        buttons?.cancelPromptNo?.label || 'Back'
                                      }
                                      icon={buttons?.cancelPromptNo?.icon}
                                    />
                                  </button>
                                  <button
                                    type="button"
                                    className="button ob-button is-primary cypress-cancel-confirm-discard"
                                    onClick={handleDiscardUnsavedChanges}
                                    autoFocus
                                  >
                                    <CustomisableButtonInner
                                      label={
                                        buttons?.cancelPromptYes?.label ||
                                        'Discard'
                                      }
                                      icon={buttons?.cancelPromptYes?.icon}
                                    />
                                  </button>
                                </>
                              }
                            >
                              <p>
                                You have unsaved changes, are you sure you want
                                discard them?
                              </p>
                            </Modal>

                            {hostAttemptPhase.status === 'preparing' && (
                              <HostPreparationEffect
                                continueWithAttachments={
                                  hostAttemptPhase.continueWithAttachments
                                }
                                prepareSubmission={prepareSubmission}
                                onResult={handleHostPreparationResult}
                              />
                            )}

                            {/* Submission preparation can be triggered by either this form's submit button or a host action such as approval. */}
                            <Modal
                              isOpen={promptUploadingAttachments === true}
                              title="Attachment upload in progress"
                              cardClassName="cypress-attachments-wait-continue"
                              titleClassName="cypress-attachments-confirm-wait-title"
                              bodyClassName="cypress-attachments-confirm-wait-body"
                              actions={
                                <>
                                  <span style={{ flex: 1 }}></span>
                                  <button
                                    type="button"
                                    className="button ob-button is-light cypress-attachments-confirm-wait"
                                    onClick={handleWaitForAttachments}
                                  >
                                    Wait
                                  </button>
                                  <button
                                    type="button"
                                    className="button ob-button is-primary cypress-attachments-confirm-continue"
                                    onClick={handleContinueWithAttachments}
                                    autoFocus
                                  >
                                    Continue
                                  </button>
                                </>
                              }
                            >
                              <p>
                                Your attachments are still uploading, do you
                                want to wait for the uploads to complete or
                                continue using the app? If you click continue
                                the attachments will upload in the background.
                                Do not close the app until the upload has been
                                completed.
                              </p>
                            </Modal>

                            <Modal
                              isOpen={promptOfflineSubmissionAttempt}
                              title="It looks like you're Offline"
                              className="ob-modal__offline-submission-attempt"
                              cardClassName="cypress-submission-offline has-text-centered"
                              titleClassName="cypress-offline-title"
                              bodyClassName="cypress-offline-body"
                              actions={
                                <>
                                  {onSaveDraft && (
                                    <button
                                      type="button"
                                      className="button ob-button ob-button__offline-submission-attempt-save-draft is-success"
                                      onClick={() => handleSaveDraft(false)}
                                    >
                                      <CustomisableButtonInner
                                        label={
                                          buttons?.saveDraft?.label ||
                                          'Save Draft'
                                        }
                                        icon={buttons?.saveDraft?.icon}
                                      />
                                    </button>
                                  )}
                                  <span style={{ flex: 1 }}></span>
                                  <button
                                    className="button ob-button ob-button__offline-submission-attempt-cancel is-light cypress-offline-submission-cancel"
                                    onClick={handleCancelOfflineSubmission}
                                  >
                                    Cancel
                                  </button>
                                  <button
                                    className="button ob-button ob-button__offline-submission-attempt-try-again is-primary cypress-offline-submission-try-again"
                                    onClick={handleRetryOfflineSubmission}
                                    autoFocus
                                  >
                                    Try Again
                                  </button>
                                </>
                              }
                            >
                              <p className="ob-modal__offline-submission-attempt-message">
                                You cannot submit this form while offline,
                                please try again when connectivity is restored.
                                {onSaveDraft && (
                                  <span className="ob-modal__offline-submission-attempt-save-draft-message">
                                    {' '}
                                    Alternatively, click the{' '}
                                    <b>
                                      {buttons?.saveDraft?.label ||
                                        'Save Draft'}
                                    </b>{' '}
                                    button below to come back to this later.
                                  </span>
                                )}
                              </p>
                              <MaterialIcon className="has-text-warning icon-x-large ob-modal__offline-submission-attempt-icon">
                                wifi_off
                              </MaterialIcon>
                            </Modal>
                          </React.Fragment>
                        )}
                      {shouldUseNavigableValidationErrorsNotification &&
                        isShowingValidationErrorsCard &&
                        currentPage && (
                          <ValidationErrorsCard
                            visiblePages={visiblePages}
                            formElementsValidation={formElementsValidation}
                            setPageId={setPageId}
                            currentPage={currentPage}
                            navigationTopOffset={
                              navigableValidationErrorsNotificationSettings?.navigationTopOffset ??
                              'CALCULATE'
                            }
                            scrollableContainerId={
                              navigableValidationErrorsNotificationSettings?.scrollableContainerId
                            }
                            validationErrorToastFocusElementRef={
                              validationErrorToastFocusElementRef
                            }
                          />
                        )}
                    </div>
                  </OneBlinkFormContainerContext.Provider>
                </FormElementLookupsContextProvider>
              </FormElementOptionsContextProvider>
            </FormDefinitionContext.Provider>
          </ReplaceInjectablesOverridesContext.Provider>
        </LocalizationProvider>
      </ThemeProvider>
    </FormMarkDirtyContextProvider>
  )
}

export default React.memo(OneBlinkFormBase)
