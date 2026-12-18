# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- `uploadError` property to `DraftSubmission` and `LocalFormSubmissionDraft`
- Support for displaying form elements in columns based on their `columnSpan`

### Changed

- CivicPlus Pay receipts send `formSubmissionPaymentId` from the payment redirect when verifying and acknowledging a transaction

### Fixed

- required auto-lookup elements announcing "Lookup is required" to screen readers when a value is selected and the lookup runs
- draft saving silently falling back to unsynced when an associated resource (such as a deleted job) returns a `409 Conflict` error

## [13.9.0] - 2026-12-08

### Added

- `autoSavePromptTitle`, `autoSavePromptMessage`, `autoSavePromptStartAgainLabel` and `autoSavePromptContinueLabel` props on `<OneBlinkAutoSaveForm />` to customise the wording of the dialog displayed when auto save data is found

### Changed

- Renamed the page "Back" button to "Previous"

### Fixed

- submit button accessible name not starting with its visible label when submission is conditionally disabled
- files element add and file menu buttons not announcing the element label, required state, purpose or file name to screen readers
- Date, Time and Date & Time elements: picker buttons are named after the element label, and the expected format is announced once a value is entered, or while empty when a custom placeholder replaces the format (an empty input with no custom placeholder already announces the format as its value)
- Added descriptive accessible names to the page "Previous" and "Next" buttons
- page stepper numbers not being hidden from screen readers and page stepper names not announcing validation errors
- date, time and date & time element picker buttons having a lighter border than the input
- files element file menu options other than "Open" not being reachable or selectable with the keyboard
- files element file menu staying open when focus moves out of it, causing screen readers to stop announcing the next focused element
- `<WestpacQuickStreamPaymentForm />` reCAPTCHA checkbox being reset before submission, and not being reset after a failed payment, causing reCAPTCHA verification to fail. A new reCAPTCHA is now required when retrying a payment.
- Date, Time and Date & Time elements accepting values that are not in the expected format, such as `28-06-04`.

## [13.8.0] - 2026-12-02

### Added

- Support for Stripe payment events in `paymentService` and `<PaymentReceipt />`
- `approvalsService.requestApprovalStepPayment()`
- `paymentService.reviewFormSubmissionPaymentRequest()`
- `paymentService.startFormSubmissionPaymentRequest()`
- `primaryActionLabel`, `onPrimaryActionClick`, `isPrimaryActionLoading` and `isPrimaryActionDisabled` on `<OneBlinkReadOnlyForm />` to render a button in place of the submit button on the last visible page

### Fixed

- `<MfaAuthenticatorAppDialog />` not displaying an error when an incorrect code is entered while setting up an authenticator app

### Dependencies

- update @oneblink/sdk-core to [10.4.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [10.3.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [13.7.0] - 2026-11-19

### Added

- `isHidden` and `hiddenFrom` on page elements to hide a page from submitters, approvers, or both

### Fixed

- ABN, autocomplete search and BSB elements showing "Failed to fetch" instead of the offline message
- address, API.NSW Liquor Licence and Civica Street Name elements prefixing error messages with "OneBlinkAppsError:"
- auto save data still existing after submitting, saving a draft, cancelling or navigating away when an auto save was already in progress, or after submitting when a change was made at the same time (e.g. recaptchas being reset)
- `autoSaveService.deleteAutoSaveData()` not deleting the last element updated, section state and elapsed duration saved alongside the submission
- address and autocomplete elements running a lookup twice when an option is selected with the mouse and focus then leaves the field

## [13.6.0] - 2026-11-17

### Added

- `<SessionPaymentForm />` for an in-app payment form that takes a `PaymentFormSession`. `<PaymentForm />` renders it for form submission payments and still passes `paymentReceiptUrl` to `onCompleted` and `onCancelled`.
- `paymentService.getCompletedPaymentReceiptUrl()` and `paymentService.getCancelledPaymentReceiptUrl()` for in-app payment receipt URLs.
- `<ApprovalStepPaymentReceipt />` for approval step payment receipts.
- `paymentService.getFailureDetailsFromFormSubmissionPayment()` for the stored failure message and each provider's response fields.

### Fixed

- OneBlink US tenant locale returning `en-AU`

### Dependencies

- update @oneblink/sdk-core to [10.3.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [10.2.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update @oneblink/storage to [9.0.2-beta.1](https://github.com/oneblink/storage/blob/master/CHANGELOG.md) (from [9.0.0-beta.4](https://github.com/oneblink/storage/blob/master/CHANGELOG.md))

## [13.5.0] - 2026-10-28

### Added

- optional `authenticatorAppDisplayName` on `<MfaProvider />` for the name shown in authenticator apps. When omitted, the product name is used
- `options.generateDefaultDataOptions.skipDefaultValues` argument to `useFormSubmissionState()` to prevent form element default values being applied to fields left blank in an existing submission

### Changed

- `<OneBlinkReadOnlyForm />` no longer applies form element default values to fields left blank in `initialSubmission`

### Fixed

- Receipt PDF downloads showing an internal error when the submission is still being processed, instead offer a Try again button
- forms with many repeatable set entries becoming sluggish because every entry re-rendered on each change
- saving a draft modifying the attachments of the form being filled in

### Dependencies

- update @oneblink/sdk-core to [10.2.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [10.1.0-beta.9](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- depend upon reselect [5.3.0](https://github.com/reduxjs/reselect/releases/tag/v5.3.0)

## [13.4.0] - 2026-10-25

### Changed

- show `postSubmissionReceipt` HTML on payment receipt page

### Fixed

- repeatable set min/max not allowing strings as numbers
- fix for screen readers re-reading old alerts again
- resumed auto save data not being validated against the current form definition (e.g. outdated point address data not being dropped)
- Outdated Google logo link

## [13.2.0] - 2026-10-15

### Added

- `hideImagePreview` on files, camera, and compliance elements

### Fixed

- screen readers re-reading previously shown information elements with `screenReaderAlert` enabled when another one is shown

## [13.1.0] - 2026-10-01

### Changed

- hide calendar booking and payment columns in form store if no corresponding events exist

### Dependencies

- update query-string to [9.5.1](https://github.com/sindresorhus/query-string/releases/tag/v9.5.1) (from [8.2.0](https://github.com/sindresorhus/query-string/releases/tag/v8.2.0))

- update uuid to [14.0.2](https://github.com/uuidjs/uuid/releases/tag/v14.0.2) (from [9.0.1](https://github.com/uuidjs/uuid/blob/master/CHANGELOG.md))

## [13.0.0] - 2026-09-15

### Added

- optional `asSubmitted` and `versionId` options to `submissionService.getSubmissionData()`
- `<FormSubmissionAttemptContextProvider />` and `useFormSubmissionAttempt()` to allow a host application (e.g. an approval action) to run the rendered form's validation before actioning approver edits. On success the attempt resolves with a callback the host must call after persisting the edits, which clears the unsaved-changes navigation guard.
- optional `isDerivedChange` on element `onChange` and `setFormSubmission` so derived writes update the model without treating them as user edits (no unsaved-changes flag, `lastElementUpdated`, or auto-save). Calculation, summary, reverse geocode, auto-lookups, and invalid-option clearing pass the flag; user-started lookups omit it.
- `useAllowFormNavigation(formId)` so a host can stop the unsaved changes prompt after an action that discards or persists those edits (for example denying an approval after discarding), before navigating away
- `<FormIsDirtyContextProvider />` and `useFormIsDirty(formId)` so a host can read whether a rendered form has unsaved user edits. Wrap both the form and the host actions so they share one registry. Each form registers under its `formId`, so multiple forms under the same provider keep independent flags.
- `formSubmissionMetaEdits` property to `history` array on `FormApprovalFlowInstanceHistory` type
- optional `currentlyViewingFormSubmissionApprovalId` on `getFlowInstanceNodesWithMeta()` so a host can keep the pending concurrent step being viewed next to already actioned siblings

### Changed

- **[BREAKING]** `submissionService.getSubmissionData()` now returns `{ data, versionId }` instead of `S3SubmissionData`
- concurrent nodes from `getFlowInstanceNodesWithMeta()` are ordered by the time they were actioned
- `<OneBlinkReadOnlyForm />` accepts `editableFormElementIds` with controlled submission props (`definition`, `submission`, `setFormSubmission`, `executedLookups`) to keep selected elements editable while the rest of the form remains read-only
- unsaved changes are now prompted about when navigating away from a form rendered with `editableFormElementIds`
- `handleChange` to write calculation and summary values through the default path (only `section` remains a special case). On a disabled form, writes with `isDerivedChange` still update the model so those elements can recompute.

### Dependencies

- update @oneblink/storage to [9.0.0-beta.4](https://github.com/oneblink/storage/blob/master/CHANGELOG.md) (from [8.0.0-beta.2](https://github.com/oneblink/storage/blob/master/CHANGELOG.md))

## [12.0.0] - 2026-08-26

### Added

- calendar name column to form store
- payment status, provider transaction id, and provider receipt number columns to form store
- `screenReaderAlert` support to information element
- `hiddenFrom` support so form elements can be hidden from submitters, approvers, or both

### Changed

- calculation element evaluation to use `calculationService.evaluateExpression()` from `@oneblink/sdk-core`
- call generic `POST /form-submission-meta/${submissionId}/payment` to generate payment configuration
- **[BREAKING]** `audience` is now a required prop of `<OneBlinkForm />`, `<OneBlinkFormControlled />`, `<OneBlinkAutoSaveForm />` and `<OneBlinkReadOnlyForm />`. Pass `'SUBMITTER'` when a user is submitting a form, or `'APPROVER'` when an approver is reviewing a submission.

```tsx
<OneBlinkForm
  audience="SUBMITTER"
  form={form}
  onCancel={handleCancel}
  onSubmit={handleSubmit}
  isPendingQueueEnabled={false}
/>

<OneBlinkReadOnlyForm
  audience="APPROVER"
  form={form}
  initialSubmission={submission}
/>
```

### Dependencies

- update @oneblink/sdk-core to [10.1.0-beta.9](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [10.0.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update @oneblink/storage to [8.0.0-beta.2](https://github.com/oneblink/storage/blob/master/CHANGELOG.md) (from [7.1.2-beta.2](https://github.com/oneblink/storage/blob/master/CHANGELOG.md))

- no longer depend upon escape-string-regexp

- no longer depend upon morph-expressions

## [11.1.1] - 2026-07-28

### Dependencies

- update @oneblink/sdk-core to [10.0.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [9.2.2-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [11.1.0] - 2026-07-23

### Fixed

- focus when navigating between pages

### Added

- calendar event columns to form store

## [11.0.0] - 2026-07-09

### Added

- `jobService.registerJobsListener()` and `jobService.notifyJobSubmitted()` for reacting to job submissions
- sms MFA setup support to `useMfa()` and `<MultiFactorAuthentication />`
- `mfaService` for MFA setup APIs and MFA requirement helpers
- export `LoadingWithMessage` component
- `useResendCoolDown()` hook
- `isResendingMfaCode` and `resendMfaCode` to result of `useLogin()` hook

### Changed

- `submissionService.submit()` to notify job listeners when a submission includes a `jobId`
- **[BREAKING]** `LoginAttemptResponse` to replace `mfaCodeCallback` with `mfa.codeCallback` and `mfa.method`
- **[BREAKING]** `useLogin()` to remove `isMfaCodeRequired`; use `mfaMethod` as the source of truth for an active MFA step
- **[BREAKING]** `useMfa()` to require an `mfaMethod` parameter for `beginMfaSetup(mfaMethod)`
- **[BREAKING]** `useUserMeetsMfaRequirement(mfaRequirement)` to accept an `MfaRequirement` and return `{ mfaSetupRequired, isLoading, loadingError, refreshMfa }` instead of a boolean
- **[BREAKING]** MFA functions and types moved from `authService` to `mfaService`
- **[BREAKING]** changed signaure of `authService.isAuthorised` to include SAML groups

### Fixed

- barcode scanner not showing errors

### Dependencies

- update @oneblink/sdk-core to [9.2.2-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [9.2.1-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update @oneblink/storage to [7.1.2-beta.2](https://github.com/oneblink/storage/blob/master/CHANGELOG.md) (from [7.1.1-beta.2](https://github.com/oneblink/storage/blob/master/CHANGELOG.md))

## [10.3.1] - 2026-06-18

### Fixed

- Broken page aria references
- radio buttons triggering lookup validation when value does not change
- compliance element lookup being required after changing notes or media

### Dependencies

- update @oneblink/sdk-core to [9.2.1-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [9.2.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update @oneblink/storage to [7.1.1-beta.2](https://github.com/oneblink/storage/blob/master/CHANGELOG.md) (from [7.1.0-beta.1](https://github.com/oneblink/storage/blob/master/CHANGELOG.md))

## [10.3.0] - 2026-05-22

### Added

- `formsAppId` column and filter to Form Store table

## [10.2.0] - 2026-05-13

### Added

- BPay handling to NSW GovPay provider
- `formsAppService.getFormSubmissionMetaList()`
- `hideEndAdornment` to `AutocompleteDropdown`

### Changed

- required logic for `lookupButton` form element

## [10.1.2] - 2026-05-07

### Added

- support adhoc tasks

### Dependencies

- update @oneblink/sdk-core to [9.2.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [9.1.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update @oneblink/storage to [7.1.0-beta.1](https://github.com/oneblink/storage/blob/master/CHANGELOG.md) (from [7.0.0-beta.4](https://github.com/oneblink/storage/blob/master/CHANGELOG.md))

## [10.1.1] - 2026-04-23

### Dependencies

- update @oneblink/storage to [7.0.0-beta.4](https://github.com/oneblink/storage/blob/master/CHANGELOG.md) (from [6.1.0-beta.1](https://github.com/oneblink/storage/blob/master/CHANGELOG.md))

## [10.1.0] - 2026-04-10

### Added

- `completedAt` to scheduled tasks to allow the client to specify when a task was completed

### Fixed

- Repeatable set label acting as add button
- Attribute filtering not clearing selected autocomplete value when invalid

### Dependencies

- update @oneblink/storage to [6.1.0-beta.1](https://github.com/oneblink/storage/blob/master/CHANGELOG.md) (from [6.0.0-beta.1](https://github.com/oneblink/storage/blob/master/CHANGELOG.md))

## [10.0.0] - 2026-03-31

### Changed

- **[BREAKING]** `draftService.syncDrafts` to download draft data in the background
- `draftService.syncDrafts` to accept a priortyFn to prioritise specific draft downloads

### Fixed

- Lot / DP Numbers display for NSW Point V3 form element
- disabled on `Clickable` not disabling click function
- column visibility not persisting correctly after re-showing a hidden column in Data View

### Dependencies

- update @oneblink/storage to [6.0.0-beta.1](https://github.com/oneblink/storage/blob/master/CHANGELOG.md) (from [5.0.0-beta.2](https://github.com/oneblink/storage/blob/master/CHANGELOG.md))

## [9.1.0] - 2026-02-23

### Added

- salesforce picklist dynamic options

### Fixed

- github action permissions to allow docs and github release jobs

### Dependencies

- update @arcgis/core to 4.34.8 (from 4.29.10)

- update @aws-sdk/client-cognito-identity-provider to [3.987.0](https://github.com/aws/aws-sdk-js-v3/releases/tag/v3.987.0) (from [3.966.0](https://github.com/aws/aws-sdk-js-v3/releases/tag/v3.966.0))

- update @nylas/react to 3.1.2 (from 3.1.0)

- update @oneblink/sdk-core to [9.1.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [9.0.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update @oneblink/storage to [5.0.0-beta.2](https://github.com/oneblink/storage/blob/master/CHANGELOG.md) (from [4.0.0-beta.3](https://github.com/oneblink/storage/blob/master/CHANGELOG.md))

- update @sentry/browser to [10.38.0](https://github.com/getsentry/sentry-javascript/releases/tag/10.38.0) (from [10.32.1](https://github.com/getsentry/sentry-javascript/releases/tag/10.32.1))

## [9.0.1] - 2026-02-04

### Fixed

- Columns not sizing correctly when headers change
- Not displaying repeatable set values

## [9.0.0] - 2026-02-02

### Added

- All code that previously lived in `@oneblink/apps` is now exported from this package

### Changed

- **[BREAKING]** updated to React 19

### Dependencies

- update @emotion/react to [11.14.0](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md) (from [11.11.3](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md))

- update @emotion/styled to [11.14.1](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md) (from [11.11.0](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md))

- update @nylas/react to 3.1.0 (from 1.3.1)

- update @oneblink/sdk-core to [9.0.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.11.1-beta.4](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update @react-google-maps/api to 2.20.8 (from 2.19.2)

- update bulma-toast to [2.4.4](https://github.com/rfoel/bulma-toast/releases/tag/v2.4.4) (from [2.4.3](https://github.com/rfoel/bulma-toast/releases/tag/v2.4.3))

- update clsx to [2.1.1](https://github.com/lukeed/clsx/releases/tag/v2.1.1) (from [2.1.0](https://github.com/lukeed/clsx/releases/tag/v2.1.0))

- update qrcode.react to [4.2.0](https://github.com/zpao/qrcode.react/releases/tag/v4.2.0) (from [4.1.0](https://github.com/zpao/qrcode.react/releases/tag/v4.1.0))

- update query-string to [8.2.0](https://github.com/sindresorhus/query-string/releases/tag/v8.2.0) (from [8.1.0](https://github.com/sindresorhus/query-string/releases/tag/v8.1.0))

- no longer depend upon react-input-mask

- update react-signature-canvas to [1.1.0-alpha.2](https://github.com/agilgur5/react-signature-canvas/releases/tag/v1.1.0-alpha.2) (from [1.0.6](https://github.com/agilgur5/react-signature-canvas/releases/tag/v1.0.6))

- no longer depend upon react-table

- update sanitize-html to [2.17.0](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md) (from [2.11.0](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md))

- no longer depend upon use-resize-observer

- depend upon @aws-sdk/client-cognito-identity-provider [3.966.0](https://github.com/aws/aws-sdk-js-v3/releases/tag/v3.966.0)

- depend upon @oneblink/storage [4.0.0-beta.3](https://github.com/oneblink/storage/blob/master/CHANGELOG.md)

- depend upon @react-input/mask 2.0.4

- depend upon @sentry/browser [10.32.1](https://github.com/getsentry/sentry-javascript/releases/tag/10.32.1)

- depend upon @sentry/tracing [7.120.4](https://github.com/getsentry/sentry-javascript/releases/tag/7.120.4)

- depend upon @tanstack/react-table [8.21.3](https://github.com/TanStack/table/releases/tag/v8.21.3)

- depend upon file-type-checker [1.1.6](https://github.com/nir11/file-type-checker/releases/tag/v1.1.6)

- depend upon jwt-decode [4.0.0](https://github.com/auth0/jwt-decode/releases/tag/v4.0.0)

- depend upon localforage [1.10.0](https://github.com/localForage/localForage/releases/tag/1.10.0)

- depend upon lodash.orderby 4.6.0

- depend upon ua-parser-js [1.0.41](https://github.com/faisalman/ua-parser-js/releases/tag/1.0.41)

- depend upon usehooks-ts 3.1.1

## [8.14.0] - 2025-12-17

### Added

- `maxWidthPixels` prop to image element
- `useFormSubmissionDuration` hook

### Dependencies

- update @oneblink/sdk-core to [8.11.1-beta.4](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.10.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.13.2] - 2025-12-04

### Fixed

- page navigation not appearing as buttons

## [8.13.1] - 2025-11-19

### Fixed

- unordered list styles not being applied when nested in ordered lists

### Changed

- added `scrollToTopOfPage` to `OneBlinkFormBaseProps`
- `pointAddressV3` element

### Dependencies

- update @oneblink/sdk-core to [8.10.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.9.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.12.2] - 2025-10-28

### Fixed

- `z-index` of modal preventing modals from being visible

## [8.12.1] - 2025-10-28

### Fixed

- ArcGIS web map redraw logic not catering for basemap layers

## [8.12.0] - 2025-10-26

### Added

- Element injection into options nested in repeatable sets
- `$input-border-color` CSS override
- default restricted file types
- aspect ratio selection to `ImageCropper` component

### Changed

- `pointCadastralParcel` to only show results grid if address has `features`
- `$danger` CSS property to meet accessibility requirements
- `ImageCropper` component to use `react-image-crop` instead of `react-easy-crop`

### Dependencies

- update @oneblink/sdk-core to [8.9.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.8.1-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- no longer depend upon react-easy-crop

- depend upon react-image-crop [11.0.10](https://github.com/dominictobias/react-image-crop/releases/tag/11.0.10)

## [8.11.2] - 2025-10-13

### Fixed

- ArcGIS Web Map element removing layers from pre-configured web maps

## [8.11.1] - 2025-09-19

### Changed

- files button to read out label and hint of element when using a screen reader

### Fixed

- arcGIS element snapshots not being retained after saving draft
- fix reCAPTCHA component in WestpacQuickStreamPaymentForm

## [8.11.0] - 2025-09-15

### Changed

- `useDrafts` to allow unauthenticated users
- Aria role and label for hint tooltips

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.8.1-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.8.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.10.1] - 2025-09-02

### Changed

- no longer fetch dynamic options on read only forms

### Fixed

- submission PDF fileame in post submission receipt modal
- form store file downloads

## [8.10.0] - 2025-09-01

### Added

- `crop` functionality to `camera` and `files` elements

### Fixed

- downloading attachments without a path

### Dependencies

- depend upon [react-easy-crop](https://www.npmjs.com/package/react-easy-crop) [5.5.0](https://github.com/ValentinH/react-easy-crop/releases/tag/v5.5.0)

## [8.9.2] - 2025-08-29

### Fixed

- unintended center alignment of ESRI map text

### Changed

- attachment downloads to use tenant origin with path instead of url

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.8.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.7.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.9.0] - 2025-08-11

### Added

- arc gis map snapshot images

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.7.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.6.0](https://github.com/oneblink/sdk-core-js/releases/tag/v8.6.0))

## [8.8.0] - 2025-08-04

### Fixed

- invisible reCAPTCHAs and offline submit hanging
- expanding/collapsing sections, calculations and summary elements triggering dirty state
- ESRI map layers not rendering initial value

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.6.0](https://github.com/oneblink/sdk-core-js/releases/tag/v8.6.0) (from [8.6.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.7.1] - 2025-07-25

### Fixed

- `repeatableSet` being re-animated when lookup fires
- esri layers order not being respected

### Changed

- `calculation` element logic to allow elements referenced in sub forms

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.6.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.5.1-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.7.0] - 2025-07-10

### Added

- lookup button form element
- validation icon
- `maxFileSize` validation for `files` element
- `dateTimeCompleted` to form store table
- Dimensions to drawing tool for `arcGISWebMap` element
- handling for ArcGIS web map layer visibility
- read-only functionality to "Form" form elements

### Changed

- CSS class for quill content from `ql-editor` to `ob-quill-content`

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.5.1-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.5.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.6.0] - 2025-07-01

### Added

- `aria-required` to required elements

### Changed

- Section collapsed/expanded state across persists across autosave/drafts
- background color when a modal is open

### Fixed

- conditional display of email confirmation element
- nested lookup validation
- Drawing layer being shown when no drawing tools were configured on the ArcGIS Web Map element

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.5.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.4.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.5.0] - 2025-06-16

### Added

- `replaceInjectablesOverrides` prop to `OneBlinkFormBase`
- `description` to `ArcGISWebMapElement` graphic attribute options

### Changed

- Location of controls on ArcGIS Web Map element
- ArcGIS Web Map element layer update handling

### Fixed

- informational type form elements not being included in lookup submission payload

## [8.4.0] - 2025-06-03

### Fixed

- Issue in `useFormStoreTable` where outdated local storage values caused columns to be hidden when they shouldn't be
- attachment not uploaded if file is not stored locally successfully
- Animations when scrolling from the validation errors toast

### Added

- `requiresConfirmation` support for email form elements
- `displayAsCheckbox` support for Switch element
- `displayAsCurrency` support for Number element

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.4.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.3.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.3.0] - 2025-05-22

### Added

- push submit and abandon events to google analytics
- validation to prevent uploading empty files

### Fixed

- accessibility on validation toast

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.3.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.2.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.2.1] - 2025-05-06

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.2.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.1.0-beta.4](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.2.0] - 2025-04-30

### Added

- Sketch widget to ArcGIS Web Map element
- `pointCadastralParcel` form element
- Support for graphic attribute options to ArcGIS Web Map element

### Changed

- ArcGIS Web Map element to handle optional web map & basemap Ids
- ArcGIS Web Map element to show/hide widgets based on element config

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.1.0-beta.4](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [8.0.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.1.0] - 2025-04-04

### Added

- address information display to point address form element

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [8.0.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [7.4.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [8.0.0] - 2025-03-11

### Added

- Add download PDF button to payment receipt

### Fixed

- Issue in `useFormStoreTable` where outdated local storage values caused columns hidden by default to be displayed

### Changed

- allow screen readers to ignore optionSet images

### Removed

- **[BREAKING]** flatpickr and replaced with @mui/x-date-pickers

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [7.4.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [7.3.2-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- no longer depend upon [flatpickr](https://www.npmjs.com/package/flatpickr)

## [7.2.0] - 2025-01-29

### Added

- `.ob-button` css
- passing `captchaSiteKey` alongside token
- support for repeatable set layouts

## [7.1.0] - 2025-01-22

### Added

- task columns to data manager

## [7.0.0] - 2025-01-12

### Changed

- **[BREAKING]** supported version of `@oneblink/apps` to `^19.0.0`. The `captchaTokens` property on the options parameter for the `onSubmit` prop passed to `<OneBlinkForm />`, `<OneBlinkFormControlled />` and `<OneBlinkAutoSaveForm />` has been replaced with a property called `recaptchas`.

## [6.11.1] - 2024-12-11

## [6.11.0] - 2024-12-09

### Added

- calendar booking details to payment receipt
- offline validation message for recaptcha to prevent submission
- Display of images for Checkboxes and Radio button options

### Fixed

- `FormElementCheckBoxes` div order

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [7.3.2-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [7.3.1-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- no longer depend upon [validate.js](https://www.npmjs.com/package/validate.js)

- depend upon [email-validator](https://www.npmjs.com/package/email-validator) [2.0.4](https://github.com/manishsaraan/email-validator/blob/master/CHANGELOG.md)

## [6.10.0] - 2024-11-27

### Fixed

- submit button conditional logic not taking into account conditional elements
- Switch element not displaying custom validation message

### Changed

- height of `textarea` elements to change dynamically with content

### Added

- `<MultiFactorAuthentication>` & `<AppUserMfaProvider>` components
- `useUserMeetsMfaRequirement` hook
- `<CalendarBookingsForm /> & <CalendarBookingsRescheduleForm /> & `<CalendarBookingsCancelForm />`

### Dependencies

- depend upon [@nylas/react](https://www.npmjs.com/package/@nylas/react) 1.3.1

- depend upon [qrcode.react](https://www.npmjs.com/package/qrcode.react) [4.1.0](https://github.com/zpao/qrcode.react/releases/tag/v4.1.0)

## [6.9.2] - 2024-11-13

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [7.3.1-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [7.3.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [6.9.1] - 2024-10-29

### Fixed

- resetting recaptcha form elements after submission causing autosave data to be saved again

## [6.9.0] - 2024-10-20

### Fixed

- bold text in info elements not readable in tool tips

### Added

- Comprehensive validation errors toast
- `FormElementFile` open files in a new tab

## [6.8.0] - 2024-10-08

### Changed

- Tooltip `a` tags to be white in colour, and slightly grey when already visited
- Evaluate predicates and disable form submission based on `enableSubmission` form property

## [6.7.0] - 2024-09-30

### Changed

- Prohibited user input directly through text field on the Date element

### Added

- support for invisible ReCAPTCHA

## [6.6.0] - 2024-09-25

### Added

- support for WCAG 1.3.1 - Info and Relationships
- `autocompleteAttributes` to input, options and date based elements
- support for WCAG 4.1.3 - Status Messages

### Changed

- dropdown styling to wrap text instead of being horizontally scrollable

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [7.3.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [7.1.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [6.5.0] - 2024-09-03

### Added

- `onSuccess` and `onError` options to `useSignUp` hook

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [7.1.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [7.0.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [6.4.0] - 2024-08-16

### Added

- Retry Lookup button for automatic lookup elements

## [6.3.0] - 2024-08-13

### Added

- `isHidden` functionality to form elements
- processPendingQueue on `EDIT_CANCELLED` pending queue event

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [7.0.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [6.3.1-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [6.2.3] - 2024-08-07

### Fixed

- onBlur validation for `boolean`, `camera`, `checkboxes`, `files`, `location` and `radio` elements
- elements with options allowing empty strings
- threeDS2 in quickstream trusted frame

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [6.3.1-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [6.3.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [6.2.2] - 2024-07-10

### Added

- bottom collapse button to sections

## [6.2.1] - 2024-07-01

### Changed

- `aria-describedby` for `Radio` elements

## [6.2.0] - 2024-06-21

### Added

- `useLoadDataEffect()` hook

### Removed

- Westpac QuickWeb

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [6.3.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [6.2.0-beta.5](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [6.1.1] - 2024-06-13

### Fixed

- accessibility attributes for checkbox and radio labels
- auto save occurring while form is disabled

## [6.1.0] - 2024-06-04

### Fixed

- injected options referenced from another page not being injected into HTML
- ArcGIS web map layer panel showing if map is loaded on another page
- reverse geocode not supporting sections

### Added

- `<FormElementGoogleAddress />`
- `useGoogleJsApiLoader()` hook

### Changed

- blur activeElement after switching pages

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [6.2.0-beta.5](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [6.1.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [6.0.0] - 2024-05-20

### Changed

- `useDrafts()` hook to cater for versions

### Fixed

- ArcGIS web map layer panel showing on other pages

## [5.14.0] - 2024-05-10

### Added

- optional `formsAppId` parameter to `useLogin` hook for the forgot password flow
- `ROUND_UP` and `ROUND_DOWN` commands to calculation elements

## [5.13.0] - 2024-04-30

### Added

- `<ReverseGeocode />`

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [6.1.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [6.0.1-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [5.12.2] - 2024-04-10

### Changed

- No longer auto focusing first element on the first page of a form
- No longer fetch dyamic options in read only forms if element contains options

### Fixed

- table cells using wrong date formats
- `requiredAll` options validation when options are hidden
- date format across timezones in data manager
- recaptcha elements not resetting after a submission

### Dependencies

- update [@arcgis/core](https://www.npmjs.com/package/@arcgis/core) to 4.29.10 (from 4.28.10)

## [5.12.1] - 2024-03-25

### Fixed

- tooltip hint not displaying on hover by changing back `MaterialIcon` to an `i` tag

## [5.12.0] - 2024-03-14

### Added

- Screen reader support for hints
- Alt text to be hidden for decorative images

### Fixed

- screen readers reading icon names aloud when used as decorative images by setting `aria-hidden` attribute

### Changed

- `location` form element to support selecting a position as well as dragging a pin to a position
- Changed placeholder text colour and styled to italics

### Dependencies

- no longer depend upon [@mui/icons-material](https://www.npmjs.com/package/@mui/icons-material)

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [6.0.1-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [6.0.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [5.11.0] - 2024-03-06

### Added

- support for injectable option `label` and `value`
- build tool chunking examples to docs
- loading spinner to ArcGIS Web Map element
- bulma icon styles

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [6.0.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [5.4.0](https://github.com/oneblink/sdk-core-js/releases/tag/v5.4.0))

## [5.10.0] - 2024-02-21

### Added

- Injectable options logic
- portal to `CopyToClipboardIconButton` snackbar

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [5.4.0](https://github.com/oneblink/sdk-core-js/releases/tag/v5.4.0) (from [5.3.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [5.9.0] - 2024-02-18

### Added

- ArcGIS Web Map element

### Dependencies

- depend upon [@arcgis/core](https://www.npmjs.com/package/@arcgis/core) 4.28.10

## [5.8.0] - 2024-02-07

### Changed

- Some @media queries to @container queries to account for the preview in the console.

### Fixed

- repeatable set elements not being treated as readonly inside the `<OneBlinkReadOnlyForm />` component

### Dependencies

- update [@emotion/react](https://www.npmjs.com/package/@emotion/react) to [11.11.3](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md) (from [11.11.1](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md))

- update [@mui/icons-material](https://www.npmjs.com/package/@mui/icons-material) to [5.15.6](https://github.com/mui/material-ui/releases/tag/v5.15.6) (from [5.14.16](https://github.com/mui/material-ui/releases/tag/v5.14.16))

- update [bulma](https://www.npmjs.com/package/bulma) to [0.9.4](https://github.com/jgthms/bulma/releases/tag/0.9.4) (from [0.9.3](https://github.com/jgthms/bulma/releases/tag/0.9.3))

- update [bulma-toast](https://www.npmjs.com/package/bulma-toast) to [2.4.3](https://github.com/rfoel/bulma-toast/releases/tag/v2.4.3) (from [2.4.1](https://github.com/rfoel/bulma-toast/releases/tag/v2.4.1))

- update [clsx](https://www.npmjs.com/package/clsx) to [2.1.0](https://github.com/lukeed/clsx/releases/tag/v2.1.0) (from [2.0.0](https://github.com/lukeed/clsx/releases/tag/v2.0.0))

## [5.7.0] - 2024-01-30

### Fixed

- DateTime element not showing validation message

### Changed

- Modal component to use MUI Modal component for handling focus

### Added

- `<PaymentForm />` component

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [5.3.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [5.2.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [5.6.0] - 2024-01-18

### Removed

- All instances of `disableRipple` on MUI components. This prop was responsible for disabling visual feedback when focusing an element

### Added

- API NSW Liquor Licence Element
- Section element header to tabindex
- Focusing of first element on a page when Next button is focused and used to nav forwards
- `role` attribute to `<DropdownMenu />` component for accessibility
- `alt` attribute to file image previews for accessibility
- `focus-visible` for buttons and number slider to make tabbing more prominent

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [5.2.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [5.1.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [5.5.0] - 2023-12-12

### Fixed

- forms app accessibility contrast issues

### Added

- optional prop `label` to `useFlatpickr`
- `RadioGroup` to place radio buttons in groups for accessibility tabbing
- `aria-label` for failure lookup close button

## [5.4.0] - 2023-11-20

### Added

- `onUploadAttachment` has been added as an optional prop to `OneBlinkForms`
- `continueWithAutosave` automatic autosave population in `OneBlinkAutoSaveForm`

### Changed

- NodeJS to version 20
- NPM to version 10

### Removed

- **Switch Camera** button from barcode scanner

### Dependencies

- update [@emotion/react](https://www.npmjs.com/package/@emotion/react) to [11.11.1](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md) (from [11.10.6](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md))

- update [@emotion/styled](https://www.npmjs.com/package/@emotion/styled) to [11.11.0](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md) (from [11.10.6](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md))

- update [@mui/icons-material](https://www.npmjs.com/package/@mui/icons-material) to [5.14.16](https://github.com/mui/material-ui/releases/tag/v5.14.16) (from [5.11.11](https://github.com/mui/material-ui/releases/tag/v5.11.11))

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [5.1.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [5.0.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update [@react-google-maps/api](https://www.npmjs.com/package/@react-google-maps/api) to 2.19.2 (from 2.18.1)

- update [clsx](https://www.npmjs.com/package/clsx) to [2.0.0](https://github.com/lukeed/clsx/releases/tag/v2.0.0) (from [1.2.1](https://github.com/lukeed/clsx/releases/tag/v1.2.1))

- update [date-fns](https://www.npmjs.com/package/date-fns) to [2.30.0](https://github.com/date-fns/date-fns/releases/tag/v2.30.0) (from [2.29.3](https://github.com/date-fns/date-fns/releases/tag/v2.29.3))

- no longer depend upon [jsqr](https://www.npmjs.com/package/jsqr)

- no longer depend upon [quagga](https://www.npmjs.com/package/quagga)

- update [query-string](https://www.npmjs.com/package/query-string) to [8.1.0](https://github.com/sindresorhus/query-string/releases/tag/v8.1.0) (from [7.1.1](https://github.com/sindresorhus/query-string/releases/tag/v7.1.1))

- update [react-google-recaptcha](https://www.npmjs.com/package/react-google-recaptcha) to [3.1.0](https://github.com/dozoisch/react-google-recaptcha/blob/master/CHANGELOG.md) (from [2.1.0](https://github.com/dozoisch/react-google-recaptcha/blob/master/CHANGELOG.md))

- update [sanitize-html](https://www.npmjs.com/package/sanitize-html) to [2.11.0](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md) (from [2.10.0](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md))

- update [uuid](https://www.npmjs.com/package/uuid) to [9.0.1](https://github.com/uuidjs/uuid/blob/master/CHANGELOG.md) (from [9.0.0](https://github.com/uuidjs/uuid/blob/master/CHANGELOG.md))

- update [xml2js](https://www.npmjs.com/package/xml2js) to 0.6.2 (from 0.5.0)

- depend upon [html5-qrcode](https://www.npmjs.com/package/html5-qrcode) [2.3.8](https://github.com/mebjas/html5-qrcode/releases/tag/v2.3.8)

## [5.3.0] - 2023-11-01

### Added

- `task`, `taskGroup` and `taskGroupInstance` props to `<OneBlinkForm />`
- excluding definition conditionally to dynamic lookup calls

### Changed

- Use lookup button label for required validation message if configured

### Fixed

- 'Lookup is Required' message showing while lookup is running

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [5.0.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [4.2.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [5.2.0] - 2023-10-25

### Added

- calculations on dates

## [5.1.4] - 2023-10-23

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [4.2.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [4.0.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update [xml2js](https://www.npmjs.com/package/xml2js) to 0.5.0 (from 0.4.23)

## [5.1.3] - 2023-10-15

### Changed

- Stopped form navigate away prompts from displaying when in preview mode
- ordering of lookup validation

## [5.1.2] - 2023-09-22

### Changed

- `useLoadDataState()` and `useLoadResourcesState()` to always pass an `AbortSignal`

### Added

- `has-margin-right-*` and `has-margin-left-*` classes
- `data-cypress` prop to `<ErrorMessage />` component Try Again button

## [5.1.1] - 2023-09-07

### Changed

- `DraftsContextValue` type

## [5.1.0] - 2023-08-29

### Fixed

- types allowing `definition` in data manager record
- `draw` form element canvas not having correct height when parent `<div />` is resized

### Dependencies

- no longer depend upon [@blinkmobile/geolocation](https://www.npmjs.com/package/@blinkmobile/geolocation)

- depend upon [use-resize-observer](https://www.npmjs.com/package/use-resize-observer) [9.1.0](https://github.com/ZeeCoder/use-resize-observer/releases/tag/v9.1.0)

## [5.0.1] - 2023-08-11

### Fixed

- pages lookup not setting lookup has executed

## [5.0.0] - 2023-08-10

### Changed

- **[BREAKING]** `executedLookups` is now a required prop of the `<OneBlinkFormControlled />` component.

### Fixed

- consider lookup has not having run if input changes
- auto lookup not running for switch with false value
- calculation element not rounding floating point numbers correctly

## [4.4.0] - 2023-08-01

### Added

- Support for Static Lookups to work offline

## [4.3.0] - 2023-07-26

### Fixed

- Autocomplete element not clearing on lookup returning undefined on value

### Added

- support for `runLookupOnClear` to allow running lookups on empty values
- `useLoadResourcesState()` hook

### Changed

- blur autocomplete when an option is clicked
- form element to display options as soon as possible instead of wait for all dynamic options to be loaded
- allow scrolling page on number elements

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [4.0.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [3.1.0-beta.4](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [4.2.0] - 2023-07-12

### Removed

- MuiV4 Compatible Picker interface

### Changed

- Only update `lastElementUpdated` when it is triggered via a user input

## [4.1.0] - 2023-07-03

### Added

- `lookupButtonConfig` to `lookupButton` to allow for different labels and icons

## [4.0.0] - 2023-06-23

### Added

- `useDrafts()` hook
- `usePendingSubmissions()` hook

### Changed

- **[BREAKING]** `allowSubmitWithPendingAttachments` prop for `<OneBlinkForm />` component to `isPendingQueueEnabled` to prevent offline submissions. The functionality regarding attachments from the previous `allowSubmitWithPendingAttachments` prop have not changed.
- Payment Receipt Items returned from `@oneblink/apps` instead of generated in `PaymentReceipt.tsx`
- `FormNotification` to handle static data lookup type
- `unwindRepeatableSets` parameter stored in localStorage

### Fixed

- lookups running in a loop if the lookup is triggered while currently running

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [3.1.0-beta.4](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [3.0.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [3.1.0] - 2023-06-05

### Added

- `useSignUp` hook

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [3.0.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [2.0.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [3.0.0] - 2023-05-26

### Changed

- **[BREAKING]** `useLogin()` returns a `isMfaCodeRequired`, `isSubmittingMfaCode` and `submitMfaCode` which should be implemented to ensure login attempts support MFA

### Added

- options sets that support passing a querystring parameter to filter options server side

### Fixed

- HTML sanitization not running after element inputs are replaced

## [2.14.2] - 2023-05-12

### Fixed

- data manager sorting error on form change
- sanitized HTML not including classes and styles
- time AM/PM picker not triggering change on keyboard input

## [2.14.1] - 2023-05-08

### Fixed

- default value for date not catering for timezone
- replaceable dates not catering for timezones
- freshdesk dependent elements not validating correctly

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [2.0.0-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [1.0.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [2.14.0] - 2023-05-02

### Added

- autocomplete option that always displays

### Fixed

- `isDirty` validation for Checkbox Element

## [2.13.0] - 2023-04-27

### Added

- Repeatable set min/max entries based on another element

### Changed

- Prevent default behaviour of mouse wheel for number element

## [2.12.0] - 2023-04-20

### Added

- `@microsoft/eslint-plugin-sdl` eslint plugin

### Fixed

- section validation inside repeatable sets and nested forms

## [2.11.0] - 2023-04-14

### Added

- date validation based on another form element

### Fixed

- Unvisited pages not displaying validation when clicking submit
- `styles.css` source map file pointing to `../src` directory

### Dependencies

- update [@emotion/react](https://www.npmjs.com/package/@emotion/react) to [11.10.6](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md) (from [11.10.0](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md))

- update [@emotion/styled](https://www.npmjs.com/package/@emotion/styled) to [11.10.6](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md) (from [11.10.0](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md))

- update [@mui/icons-material](https://www.npmjs.com/package/@mui/icons-material) to [5.11.11](https://github.com/mui/material-ui/blob/master/CHANGELOG.md) (from [5.8.4](https://github.com/mui/material-ui/blob/master/CHANGELOG.md))

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [1.0.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [0.4.6-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update [@react-google-maps/api](https://www.npmjs.com/package/@react-google-maps/api) to 2.18.1 (from 2.12.1)

- update [copy-to-clipboard](https://www.npmjs.com/package/copy-to-clipboard) to 3.3.3 (from 3.3.2)

- update [date-fns](https://www.npmjs.com/package/date-fns) to [2.29.3](https://github.com/date-fns/date-fns/blob/master/CHANGELOG.md) (from [2.29.2](https://github.com/date-fns/date-fns/blob/master/CHANGELOG.md))

- update [sanitize-html](https://www.npmjs.com/package/sanitize-html) to [2.10.0](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md) (from [2.7.1](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md))

- update [uuid](https://www.npmjs.com/package/uuid) to [9.0.0](https://github.com/uuidjs/uuid/blob/master/CHANGELOG.md) (from [8.3.2](https://github.com/uuidjs/uuid/blob/master/CHANGELOG.md))

## [2.10.0] - 2023-04-02

### Added

- add class to elements for validation css

## [2.9.0] - 2023-03-26

### Added

- Replaceable HTML values for hints
- Multiple positions for Hint text to render
- `resumeAtElement` prop to Form components

### Changed

- `title` prop to optional for `<Modal />` component
- store and retrieve `lastElementUpdated` in local storage when autosave runs and draft is saved
- resume form at `lastElementUpdated` when autosave is continued

## [2.8.0] - 2023-03-13

### Fixed

- Margin on buttons from CSS

### Added

- `element` to lookup payload
- Peer dependencies to documentation
- `requiredAll` to checkbox form elements

## [2.7.0] - 2023-03-03

### Added

- CSS Classes for Radio/Checkbox containers
- Mustache rendering to Info Elements

### Changed

- ABN prefill to no longer require a name

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.4.6-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [0.4.5](https://github.com/oneblink/sdk-core-js/releases/tag/v0.4.5))

## [2.6.0] - 2023-02-16

### Fixed

- Prefill of option elements that depend on a dynamic option element
- V4DateTimePicker not using minDate or maxDate passed in

### Added

- `isInfoPage` prop
- new `PaymentReceipt.tsx` component

### Changed

- Data Manager query string management to merge instead of replace

### Fixed

- Autosave form not discarding autosave
- Summary and Calculation Elements not showing on read only forms
- number input not allowing zeros

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.4.5](https://github.com/oneblink/sdk-core-js/releases/tag/v0.4.5) (from [0.4.4-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [2.5.2] - 2023-01-16

### Fixed

- passed the correct function signature to useFormElementOptions in FormElementAutocomplete.tsx

## [2.5.1] - 2022-12-12

### Fixed

- number input clearing when entering a decimal point on iOS 16

## [2.5.0] - 2022-11-24

### Changed

- Form Store table to load results from a button instead of scrolling to the bottom of the window
- Treat all attachment downloads as private storage type

### Added

- `isManual` option to `useInfiniteScrollDataLoad()`
- Disabled validation for read only forms

## [2.4.0] - 2022-10-19

### Changed

- Signature element button "done" to "save signature" and validation message

## [2.3.0] - 2022-10-12

### Added

- Progress Bar to Attachment uploads
- Add prompt to allow continuing submission whilst attachments are uploading

### Fixed

- Data Manager crashing if submission data does not match form element

## [2.2.0] - 2022-09-27

### Fixed

- Former Repeatable Set elements crashing Data Manager

## [2.1.0] - 2022-09-13

### Fixed

- Section element's custom css class names not showing

### Changed

- Copy Button on read only elements

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.4.4-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [0.4.2](https://github.com/oneblink/sdk-core-js/releases/tag/v0.4.2))

## [2.0.0] - 2022-08-26

### Removed

- legacy storage type for form elements

### Dependencies

- update [@emotion/react](https://www.npmjs.com/package/@emotion/react) to [11.10.0](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md) (from [11.9.0](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md))

- update [@emotion/styled](https://www.npmjs.com/package/@emotion/styled) to [11.10.0](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md) (from [11.8.1](https://github.com/emotion-js/emotion/blob/master/CHANGELOG.md))

- update [@mui/icons-material](https://www.npmjs.com/package/@mui/icons-material) to [5.8.4](https://github.com/mui/material-ui/releases/tag/v5.8.4) (from [5.6.2](https://github.com/mui/material-ui/releases/tag/v5.6.2))

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.4.2](https://github.com/oneblink/sdk-core-js/releases/tag/v0.4.2) (from [0.4.2-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update [@react-google-maps/api](https://www.npmjs.com/package/@react-google-maps/api) to 2.12.1 (from 2.7.0)

- update [clsx](https://www.npmjs.com/package/clsx) to [1.2.1](https://github.com/lukeed/clsx/releases/tag/v1.2.1) (from [1.1.1](https://github.com/lukeed/clsx/releases/tag/v1.1.1))

- update [color](https://www.npmjs.com/package/color) to [4.2.3](https://github.com/Qix-/color/releases/tag/4.2.3) (from [3.2.1](https://github.com/Qix-/color/releases/tag/3.2.1))

- update [copy-to-clipboard](https://www.npmjs.com/package/copy-to-clipboard) to [3.3.2](https://github.com/sudodoki/copy-to-clipboard/releases/tag/v3.3.2) (from [3.3.1](https://github.com/sudodoki/copy-to-clipboard/releases/tag/v3.3.1))

- update [date-fns](https://www.npmjs.com/package/date-fns) to [2.29.2](https://github.com/date-fns/date-fns/releases/tag/v2.29.2) (from [2.28.0](https://github.com/date-fns/date-fns/releases/tag/v2.28.0))

- update [flatpickr](https://www.npmjs.com/package/flatpickr) to [4.6.13](https://github.com/flatpickr/flatpickr/releases/tag/v4.6.13) (from [4.6.11](https://github.com/flatpickr/flatpickr/releases/tag/v4.6.11))

- update [react-signature-canvas](https://www.npmjs.com/package/react-signature-canvas) to [1.0.6](https://github.com/agilgur5/react-signature-canvas/releases/tag/v1.0.6) (from [1.0.5](https://github.com/agilgur5/react-signature-canvas/releases/tag/v1.0.5))

- update [react-table](https://www.npmjs.com/package/react-table) to 7.8.0 (from [7.7.0](https://github.com/TanStack/table/releases/tag/v7.7.0))

- update [sanitize-html](https://www.npmjs.com/package/sanitize-html) to [2.7.1](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md) (from [2.7.0](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md))

- no longer depend upon [signature_pad](https://www.npmjs.com/package/signature_pad)

## [1.2.5] - 2022-08-16

### Added

- `requireMessage` to form element validation
- append any `customCssClasses` to `ob-element` container

## [1.2.4] - 2022-07-29

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.4.2-beta.2](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [0.4.1-beta.5](https://github.com/oneblink/sdk-core-js/releases/tag/v0.4.1-beta.5))

### Fixed

- Camera element timestamp watermark being too small on high resolution images
- Fix BSB Element validation for empty values
- Autocomplete Dropdown now handles regex special characters
- Float repeatable set remove button instead of absolute positioning
- Generation of default data for `ABN` element where ABN is an array

## [1.2.3] - 2022-07-10

### Fixed

- Generation of default data for `ABN` form element

## [1.2.2] - 2022-06-29

### Added

- `onReplace()` to `useInfiniteScrollDataLoad()`

## [1.2.1] - 2022-06-17

### Added

- `freshdeskDependentField` form element

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.4.1-beta.5](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [0.4.0](https://github.com/oneblink/sdk-core-js/releases/tag/v0.4.0))

## [1.2.0] - 2022-06-02

### Added

- `unwindRepeatableSets` parameter to form store

## [1.1.1] - 2022-05-31

### Changed

- load images from canvases use [HTMLCanvasElement.toBlob()](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toBlob) instead of using fetch to request base 64 data uris

### Fixed

- calculation element not working with compliance element types

## [1.1.0] - 2022-05-05

### Added

- `removeAutoSaveDataBeforeSubmit` and `removeAutoSaveDataBeforeSaveDraft` parameters to `useFormSubmissionAutoSaveState()` and `<OneBlinkAutoSaveForm />`

### Fixed

- colour variant for `<LargeIconMessage />` title

## [1.0.0] - 2022-05-03

### Added

- `MuiV4CompatibleDatePicker`
- `MuiV4CompatibleDateTimePicker`
- `MuiV4CompatibleTimePicker`

### Dependencies

- no longer depend upon [@mui/material](https://www.npmjs.com/package/@mui/material)

- depend upon [@mui/icons-material](https://www.npmjs.com/package/@mui/icons-material) [5.6.2](https://github.com/mui/material-ui/releases/tag/v5.6.2)

- depend upon [date-fns](https://www.npmjs.com/package/date-fns) [2.28.0](https://github.com/date-fns/date-fns/releases/tag/v2.28.0)

- depend upon [react-table](https://www.npmjs.com/package/react-table) [7.7.0](https://github.com/TanStack/react-table/releases/tag/v7.7.0)

## [0.6.2] - 2022-04-19

### Dependencies

- update [@emotion/react](https://www.npmjs.com/package/@emotion/react) to 11.9.0 (from 11.8.2)

- update [@mui/material](https://www.npmjs.com/package/@mui/material) to [5.6.1](https://github.com/mui/material-ui/releases/tag/v5.6.1) (from [5.5.3](https://github.com/mui/material-ui/releases/tag/v5.5.3))

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.4.0](https://github.com/oneblink/sdk-core-js/releases/tag/v0.4.0) (from [0.3.6](https://github.com/oneblink/sdk-core-js/releases/tag/v0.3.6))

## [0.6.1] - 2022-04-13

### Dependencies

- update [@mui/material](https://www.npmjs.com/package/@mui/material) to [5.5.3](https://github.com/mui/material-ui/releases/tag/v5.5.3) (from [5.5.1](https://github.com/mui/material-ui/releases/tag/v5.5.1))

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.3.6](https://github.com/oneblink/sdk-core-js/releases/tag/v0.3.6) (from [0.3.4-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update [@react-google-maps/api](https://www.npmjs.com/package/@react-google-maps/api) to 2.7.0 (from 2.4.0)

- update [blueimp-load-image](https://www.npmjs.com/package/blueimp-load-image) to 5.16.0 (from 5.14.0)

- update [flatpickr](https://www.npmjs.com/package/flatpickr) to [4.6.11](https://github.com/flatpickr/flatpickr/releases/tag/v4.6.11) (from [4.6.9](https://github.com/flatpickr/flatpickr/releases/tag/v4.6.9))

- update [query-string](https://www.npmjs.com/package/query-string) to [7.1.1](https://github.com/sindresorhus/query-string/releases/tag/v7.1.1) (from [7.0.1](https://github.com/sindresorhus/query-string/releases/tag/v7.0.1))

- update [react-signature-canvas](https://www.npmjs.com/package/react-signature-canvas) to [1.0.5](https://github.com/agilgur5/react-signature-canvas/releases/tag/v1.0.5) (from [1.0.3](https://github.com/agilgur5/react-signature-canvas/releases/tag/v1.0.3))

- update [sanitize-html](https://www.npmjs.com/package/sanitize-html) to [2.7.0](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md) (from [2.5.1](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md))

## [0.6.0] - 2022-03-29

### Fixed

- elements under a section in repeatable sets not being pre-filled

## Peer Dependencies

- **[BREAKING]** update [react](https://www.npmjs.com/package/react) to [^17.0.0](https://github.com/facebook/react/blob/main/CHANGELOG.md) (from [^16.14.0](https://github.com/facebook/react/blob/main/CHANGELOG.md))
- **[BREAKING]** update [react-dom](https://www.npmjs.com/package/react-dom) to [^17.0.0](https://github.com/facebook/react/blob/main/CHANGELOG.md) (from [^16.14.0](https://github.com/facebook/react/blob/main/CHANGELOG.md))

## Dependencies

- no longer depend upon [@material-ui/core](https://www.npmjs.com/package/@material-ui/core)
- depend upon [@emotion/react](https://www.npmjs.com/package/@emotion/react) 11.8.2
- depend upon [@emotion/styled](https://www.npmjs.com/package/@emotion/styled) 11.8.1
- depend upon [@mui/material](https://www.npmjs.com/package/@mui/material) [5.5.1](https://github.com/mui/material-ui/releases/tag/v5.5.1)

## [0.5.8] - 2022-03-02

### Added

- added conditional `ob-section__valid` class to section element
- Trimming to user input element types

### Changed

- import generateFormElementsConditionallyShown and flattenFormElements from @oneblink/sdk-core

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.3.4-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [0.3.2-beta.6](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [0.5.7] - 2022-01-27

### Fixed

- Image Attachments not updating when deleting Repeatable Set Entries

### Added

- `attachmentRetentionInDays` prop to `<OneBlinkForm />`

### Changed

- steps to have a scroll bar horizontally on multi-page forms on larger screens

## [0.5.6] - 2022-01-19

### Fixed

- input icons not being centered

## [0.5.5] - 2021-12-21

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.3.2-beta.6](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [0.3.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [0.5.4] - 2021-12-09

### Added

- ABN form element

### Dependencies

- depend upon [xml2js](https://www.npmjs.com/package/xml2js) 0.4.23

## [0.5.3] - 2021-12-06

### Fixed

- number slider rendering incorrectly when starting on non-active page

## [0.5.2] - 2021-12-02

### Added

- freshdesk fields to dynamic options sets

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.3.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [0.2.3](https://github.com/oneblink/sdk-core-js/releases/tag/v0.2.3))

## [0.5.1] - 2021-11-24

### Added

- Validation for allowing extensionless attachments

### Fixed

- Year being returned from Intl date formatter as only digits in iOS15

### Dependencies

- no longer depend upon [abort-controller](https://www.npmjs.com/package/abort-controller)

## [0.5.0] - 2021-11-15

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.2.3](https://github.com/oneblink/sdk-core-js/releases/tag/v0.2.3) (from [0.1.3](https://github.com/oneblink/sdk-core-js/releases/tag/v0.1.3))

## [0.4.20] - 2021-11-01

### Added

- lookups to files elements

### Fixed

- summary element not working inside repeatable set

## [0.4.19] - 2021-10-19

### Fixed

- Date display in summary element and date element clipboard copy in USA time

## [0.4.18] - 2021-10-15

### Fixed

- Date display in summary element and date element clipboard copy in USA time

## [0.4.17] - 2021-09-24

### Added

- BSB form element

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.1.3](https://github.com/oneblink/sdk-core-js/releases/tag/v0.1.3) (from [0.1.3-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update [@react-google-maps/api](https://www.npmjs.com/package/@react-google-maps/api) to 2.4.0 (from 2.2.0)

- update [sanitize-html](https://www.npmjs.com/package/sanitize-html) to [2.5.1](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md) (from [2.4.0](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md))

- depend upon [react-input-mask](https://www.npmjs.com/package/react-input-mask) [2.0.4](https://github.com/sanniassin/react-input-mask/releases/tag/2.0.4)

## [0.4.16] - 2021-09-20

### Dependencies

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.1.3-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [0.1.1-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

### Changed

- file extension restrictions to be case insensitive

## [0.4.15] - 2021-09-09

### Fixed

- attachments in section elements not preventing submissions while uploading

## [0.4.14] - 2021-09-08

### Added

- `setResult` to result from `userLoadDataState()` hook

### Fixed

- return type for `useNullableState()` hook

### Dependencies

- rollback [color](https://www.npmjs.com/package/color) to [3.2.1](https://github.com/Qix-/color/releases/tag/3.2.1) (from [4.0.1](https://github.com/Qix-/color/releases/tag/4.0.1))

## [0.4.13] - 2021-09-01

### Dependencies

- update [@material-ui/core](https://www.npmjs.com/package/@material-ui/core) to [4.12.3](https://github.com/mui-org/material-ui/releases/tag/v4.12.3) (from [4.12.2](https://github.com/mui-org/material-ui/releases/tag/v4.12.2))

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.1.1-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [0.1.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

- update [bulma-toast](https://www.npmjs.com/package/bulma-toast) to [2.4.1](https://github.com/rfoel/bulma-toast/releases/tag/v2.4.1) (from [2.3.1](https://github.com/rfoel/bulma-toast/releases/tag/v2.3.1))

- update [color](https://www.npmjs.com/package/color) to [4.0.1](https://github.com/Qix-/color/releases/tag/4.0.1) (from [3.2.1](https://github.com/Qix-/color/releases/tag/3.2.1))

## [0.4.12] - 2021-08-20

### Fixed

- date only going back a day in New York timezone after lookup

## [0.4.11] - 2021-08-12

### Fixed

- reCAPTCHA token being included in submission

## [0.4.10] - 2021-08-04

### Fixed

- date format in US locale

## [0.4.9] - 2021-08-03

### Fixed

- date only formatting
- `draw` form element drawing offset on multi page forms

## [0.4.8] - 2021-07-20

### Fixed

- logging with Sentry errors
- `OneBlinkReadOnlyForm` component crashing when trying to render a form with nested elements

### Dependencies

- update [@material-ui/core](https://www.npmjs.com/package/@material-ui/core) to [4.12.2](https://github.com/mui-org/material-ui/releases/tag/v4.12.2) (from [4.12.1](https://github.com/mui-org/material-ui/releases/tag/v4.12.1))

- update [color](https://www.npmjs.com/package/color) to [3.2.1](https://github.com/Qix-/color/releases/tag/3.2.1) (from [3.1.3](https://github.com/Qix-/color/releases/tag/3.1.3))

## [0.4.7] - 2021-07-19

### Fixed

- location elements with lookups looping due to reference changes

### Dependencies

- update [@material-ui/core](https://www.npmjs.com/package/@material-ui/core) to [4.12.1](https://github.com/mui-org/material-ui/releases/tag/v4.12.1) (from [4.11.4](https://github.com/mui-org/material-ui/releases/tag/v4.11.4))

- update [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) to [0.1.0-beta.3](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md) (from [0.1.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md))

## [0.4.6] - 2021-07-07

### Fixed

- calculations being reset after lookup

### Dependencies

- depend upon [@oneblink/sdk-core](https://www.npmjs.com/package/@oneblink/sdk-core) [0.1.0-beta.1](https://github.com/oneblink/sdk-core-js/blob/master/CHANGELOG.md)

## [0.4.5] - 2021-07-05

### Fixed

- validation on nested forms not trigging until form has a value in submission

## [0.4.4] - 2021-06-30

### FAQ

- [How do I implement auto saving with a controlled form?](./docs/faq/how-to-implement-auto-save.md)

### Added

- [`<OneBlinkFormControlled />`](./docs/OneBlinkFormControlled.md) component
- [`useFormSubmissionAutoSaveState()`](./docs/useFormSubmissionAutoSaveState.md) hook
- [`useFormSubmissionState()`](./docs/useFormSubmissionState.md) hook
- parsing validation for initial submission and data lookup result data

### Fixed

- conditional logic referencing elements inside nested sections

### Dependencies

- update [bulma](https://www.npmjs.com/package/bulma) to [0.9.3](https://github.com/jgthms/bulma/releases/tag/0.9.3) (from [0.9.2](https://github.com/jgthms/bulma/releases/tag/0.9.2))

- update [query-string](https://www.npmjs.com/package/query-string) to [7.0.1](https://github.com/sindresorhus/query-string/releases/tag/v7.0.1) (from [7.0.0](https://github.com/sindresorhus/query-string/releases/tag/v7.0.0))

## [0.4.3] - 2021-06-26

### Fixed

- date only parsing in timezones behind UTC

## [0.4.2] - 2021-06-25

### Fixed

- reCAPTCHA tokens being duplicated when cleaning submission data

## [0.4.1] - 2021-06-23

### Added

- `definition` to POST payload for lookup requests
- `civicaNameRecord` form element
- `civicaStreetName` form element
- `boolean` form element
- `section` form element

### Fixed

- `Barcode Scanner` element auto lookup not sending relevant data

### Dependencies

- update [@react-google-maps/api](https://www.npmjs.com/package/@react-google-maps/api) to 2.2.0 (from 2.1.1)

- update [bulma-toast](https://www.npmjs.com/package/bulma-toast) to [2.3.1](https://github.com/rfoel/bulma-toast/releases/tag/v2.3.1) (from [2.3.0](https://github.com/rfoel/bulma-toast/releases/tag/v2.3.0))

## [0.4.0] - 2021-06-06

### Added

- Toggle all button to Checkbox and Select (multi only) element

### Changed

- Barcode Scanner lookups to run automatically on scan
- **[BREAKING]** radio and checkbox inputs to Material UI

## [0.3.3] - 2021-06-02

### Added

- Support for customisable buttons
- Support for custom regex validation
- validation for `camera` form element to ensure an image is selected
- replaceable parameter `{INDEX}` in HTML elements nested in repeatable sets

### Changed

- Hide Add button if repeatable set already has max number of entries

### Fixed

- prefill data on multiple pages overriding parsing of prefill data in subsequent pages

## [0.3.2] - 2021-05-26

### Added

- icons to right side of inputs for form elements:
  - `'number'`
  - `'barcodeScanner'`
  - `'telephone'`
  - `'email'`
  - `'date'`
  - `'datetime'`
  - `'time'`

### Changed

- Only capture date from date element
- days offset to `date` and `datetime`

### Dependencies

- update [escape-string-regexp](https://www.npmjs.com/package/escape-string-regexp) to [5.0.0](https://github.com/sindresorhus/escape-string-regexp/releases/tag/v5.0.0) (from [4.0.0](https://github.com/sindresorhus/escape-string-regexp/releases/tag/v4.0.0))

- update [sanitize-html](https://www.npmjs.com/package/sanitize-html) to [2.4.0](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md) (from [2.3.3](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md))

- depend upon [clsx](https://www.npmjs.com/package/clsx) [1.1.1](https://github.com/lukeed/clsx/releases/tag/v1.1.1)

## [0.3.1] - 2021-05-19

### Fixed

- conditional logic loop false positives

## [0.3.0] - 2021-05-13

### Fixed

- auto save data being saved after submission

### Added

- Support for private and public file storage types
- Support for `displayAsCurrency` prop in calculation element

### Changed

- **[BREAKING]** `draw` form element to require Done button press before the drawing is added to the submission data

### Dependencies

- no longer depend upon [@blinkmobile/canvas-manipulation](https://www.npmjs.com/package/@blinkmobile/canvas-manipulation)

- update [@material-ui/core](https://www.npmjs.com/package/@material-ui/core) to [4.11.4](https://github.com/mui-org/material-ui/releases/tag/v4.11.4) (from [4.11.3](https://github.com/mui-org/material-ui/releases/tag/v4.11.3))

- update [jsqr](https://www.npmjs.com/package/jsqr) to 1.4.0 (from 1.3.1)

- depend upon [uuid](https://www.npmjs.com/package/uuid) [8.3.2](https://github.com/uuidjs/uuid/blob/master/CHANGELOG.md)

## [0.2.4] - 2021-04-27

### Added

- `zoom` property to location form elements submission data

### Fixed

- orientation of images uploading to `files` form elements

### Added

- Captured exceptions for certain element failures with Sentry
- required \* to `files` and `repeatableSet` form element labels

### Fixed

- options sets with invalid options never finishing loading
- autocomplete with search url
  - not URL encoding search parameters
  - not validating options returned from request

## [0.2.3] - 2021-04-15

### Changed

- Tooltip library to use material-ui tooltip

### Added

- Point Address element

### Fixed

- inputs in sub forms in repeatable sets having duplicate `id` properties, causing a bug with `date`, `datetime`, `time` elements not setting the value selected on the submission data

### Dependencies

- no longer depend upon [react-tooltip](https://www.npmjs.com/package/react-tooltip)

- depend upon [@material-ui/core](https://www.npmjs.com/package/@material-ui/core) [4.11.3](https://github.com/mui-org/material-ui/releases/tag/v4.11.3)

## [0.2.2] - 2021-03-31

### Fixed

- validation class on `telephone` element not consistent with other elements

### Dependencies

- update [bulma-toast](https://www.npmjs.com/package/bulma-toast) to [2.3.0](https://github.com/rfoel/bulma-toast/releases/tag/v2.3.0) (from [2.2.0](https://github.com/rfoel/bulma-toast/releases/tag/v2.2.0))

- update [query-string](https://www.npmjs.com/package/query-string) to [7.0.0](https://github.com/sindresorhus/query-string/releases/tag/v7.0.0) (from [6.14.1](https://github.com/sindresorhus/query-string/releases/tag/v6.14.1))

- update [sanitize-html](https://www.npmjs.com/package/sanitize-html) to [2.3.3](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md) (from [2.3.2](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md))

## [0.2.1] - 2021-03-23

### Added

- Compliance element type
- `hint` to form elements with a label displayed

### Dependencies

- no longer depend upon [bulma-tooltip](https://www.npmjs.com/package/bulma-tooltip)

- depend upon [react-tooltip](https://www.npmjs.com/package/react-tooltip) [4.2.15](https://github.com/wwayne/react-tooltip/blob/master/CHANGELOG.md)

## [0.2.0] - 2021-03-17

### Fixed

- calculations inside repeatable sets using values from all entries

### Changed

- scroll behavior when changing pages

### Removed

- **[BREAKING]** `position: fixed` CSS from multiple page form navigation on mobile screen sizes

## [0.1.14] - 2021-03-11

### Fixed

- location element loading styles
- Auto lookups no longer run in read only forms

### Dependencies

- update [@react-google-maps/api](https://www.npmjs.com/package/@react-google-maps/api) to 2.1.1 (from 1.13.0)

- update [bulma](https://www.npmjs.com/package/bulma) to [0.9.2](https://github.com/jgthms/bulma/releases/tag/0.9.2) (from [0.9.1](https://github.com/jgthms/bulma/releases/tag/0.9.1))

- update [bulma-toast](https://www.npmjs.com/package/bulma-toast) to [2.2.0](https://github.com/rfoel/bulma-toast/releases/tag/v2.2.0) (from [2.1.0](https://github.com/rfoel/bulma-toast/releases/tag/v2.1.0))

- update [file-saver](https://www.npmjs.com/package/file-saver) to [2.0.5](https://github.com/eligrey/FileSaver.js/blob/master/CHANGELOG.md) (from [2.0.2](https://github.com/eligrey/FileSaver.js/releases/tag/v2.0.2))

- update [flatpickr](https://www.npmjs.com/package/flatpickr) to [4.6.9](https://github.com/flatpickr/flatpickr/releases/tag/v4.6.9) (from [4.6.6](https://github.com/flatpickr/flatpickr/releases/tag/v4.6.6))

- update [query-string](https://www.npmjs.com/package/query-string) to [6.14.1](https://github.com/sindresorhus/query-string/releases/tag/v6.14.1) (from [6.13.7](https://github.com/sindresorhus/query-string/releases/tag/v6.13.7))

- update [sanitize-html](https://www.npmjs.com/package/sanitize-html) to [2.3.2](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md) (from [1.27.5](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md))

## [0.1.13] - 2021-03-03

### Added

- [`useLoadDataState`](./docs/useLoadDataState.md) hook
- [`<OneBlinkReadOnlyForm />`](./docs/OneBlinkReadOnlyForm.md) component

## [0.1.12] - 2021-02-18

### Fixed

- Files not being able to be re-added to files and camera element after being removed
- inconsistent margin for form element error messages
- Handled error when attempting to convert file to image in `Camera` element

## [0.1.11] - 2021-02-15

### Changed

- bulma toasts and flatpickr pickers to be appended to elements inside the `<OneBlinkForm />` component instead of appended to `document.body`.

## [0.1.10] - 2021-02-09

### Fixed

- styling for add files button
- styling for invisible pages on forms
- Email element showing label twice

## [0.1.9] - 2020-01-18

### Added

- `geoscapeAddress` form element type

## [0.1.8] - 2020-12-22

### Added

- Checkbox and radio button contrast text determination

## [0.1.7] - 2020-12-11

### Fixed

- Hyperlinks not being clickable and Images not displaying in HTML elements
- barcode scanner on iOS by using `navigator.mediaDevices.getUserMedia()` instead of `navigator.getUserMedia()`

### Dependencies

- no longer depend upon [@blinkmobile/camera](https://www.npmjs.com/package/@blinkmobile/camera)

## [0.1.6] - 2020-12-02

### Fixed

- data lookups in repeatable sets not updating elements that already contain data
- element lookups on multi page forms duplicating all elements
- styles from HTML form elements not being consistent with Forms Builder

## [0.1.5] - 2020-11-24

### Added

- sending userToken with requests

## [0.1.4] - 2020-11-12

### Added

- `isInteger` validation to `number` type form elements
- `minLength` and `maxLength` validation to `text` and `textarea` type form elements
- Support for `includeTimestampWatermark` for `camera` form element type

### Changed

- source from Flow to TypeScript

### Fixed

- auto save icon not getting position fixed styling

### Dependencies

- update [@react-google-maps/api](https://www.npmjs.com/package/@react-google-maps/api) to 1.13.0 (from 1.9.12)

- update [bulma](https://www.npmjs.com/package/bulma) to [0.9.1](https://github.com/jgthms/bulma/releases/tag/0.9.1) (from [0.8.2](https://github.com/jgthms/bulma/releases/tag/0.8.2))

- update [bulma-toast](https://www.npmjs.com/package/bulma-toast) to [2.1.0](https://github.com/rfoel/bulma-toast/releases/tag/v2.1.0) (from [2.0.1](https://github.com/rfoel/bulma-toast/blob/master/CHANGELOG.md))

- update [query-string](https://www.npmjs.com/package/query-string) to [6.13.7](https://github.com/sindresorhus/query-string/releases/tag/v6.13.7) (from [6.13.1](https://github.com/sindresorhus/query-string/releases/tag/v6.13.1))

- update [sanitize-html](https://www.npmjs.com/package/sanitize-html) to [1.27.5](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md) (from [1.27.3](https://github.com/apostrophecms/sanitize-html/blob/master/CHANGELOG.md))

- update [signature_pad](https://www.npmjs.com/package/signature_pad) to [3.0.0-beta.4](https://github.com/szimek/signature_pad/blob/master/CHANGELOG.md) (from [3.0.0-beta.3](https://github.com/szimek/signature_pad/releases/tag/v3.0.0-beta.3))

## [0.1.3] - 2020-11-05

### Added

- `BETWEEN` conditional logic for numeric form elements

### Fixed

- checkboxes button not using option colour
- `number` element inputs not allow decimal in Safari

## [0.1.2] - 2020-10-30

### Added

- Disabled prop to forms to stop multiple submissions

## [0.1.1] - 2020-10-15

### Added

- `data-ob-name` attr to elements
- `useLogin()` hook to help with implementing a custom login screen
- `useAuth()` hook and `<AuthContextProvider />` component

### Fixed

- date / datetime format error in validation
- Scroll service targeting class that wasn't present on DOM

### Removed

- CSS not being used

## [0.1.0] - 2020-08-26

Initial release
