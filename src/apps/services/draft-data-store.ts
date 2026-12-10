import utilsService from './utils'

import {
  uploadDraftData,
  downloadDraftData,
  deleteFormSubmissionDraft,
} from './api/drafts'
import { SubmissionTypes } from '@oneblink/types'
import Sentry from '../Sentry'
import { DraftSubmission, ProgressListener } from '../types/submissions'
import { deleteAutoSaveData } from '../auto-save-service'
import OneBlinkAppsError from './errors/oneBlinkAppsError'

function getLocalDraftSubmissionKey(formSubmissionDraftId: string) {
  return `DRAFT_SUBMISSION_${formSubmissionDraftId}`
}

export async function getLocalDraftSubmission(
  formSubmissionDraftId: string | undefined,
): Promise<DraftSubmission | null> {
  if (!formSubmissionDraftId) {
    return null
  }
  const key = getLocalDraftSubmissionKey(formSubmissionDraftId)
  return utilsService.getLocalForageItem(key)
}

async function setLocalDraftSubmission(
  draftSubmission: DraftSubmission,
): Promise<DraftSubmission> {
  const key = getLocalDraftSubmissionKey(draftSubmission.formSubmissionDraftId)
  return utilsService.setLocalForageItem(key, draftSubmission)
}

export async function removeLocalDraftSubmission(
  formSubmissionDraftId: undefined | null | string,
): Promise<void> {
  if (!formSubmissionDraftId) {
    return
  }
  const key = getLocalDraftSubmissionKey(formSubmissionDraftId)
  return utilsService.removeLocalForageItem(key)
}

/**
 * The outcome of uploading a draft. Both properties are empty when the draft
 * was not uploaded and should be kept locally to sync later.
 */
export type SaveDraftSubmissionResult = {
  formSubmissionDraftVersion?: SubmissionTypes.FormSubmissionDraftVersion
  conflictError?: OneBlinkAppsError
}

export async function saveDraftSubmission({
  draftSubmission,
  autoSaveKey,
  onProgress,
  abortSignal,
  skipUpload,
}: {
  draftSubmission: DraftSubmission
  autoSaveKey: string | undefined
  onProgress?: ProgressListener
  abortSignal?: AbortSignal
  skipUpload?: boolean
}): Promise<SaveDraftSubmissionResult> {
  await setLocalDraftSubmission(draftSubmission)

  if (draftSubmission.backgroundUpload) {
    return {}
  }

  let result: SaveDraftSubmissionResult = {}
  try {
    if (!skipUpload) {
      const formSubmissionDraftVersion = await uploadDraftData(
        draftSubmission,
        onProgress,
        abortSignal,
      )
      result = { formSubmissionDraftVersion }
    }
  } catch (error) {
    if (
      error instanceof OneBlinkAppsError &&
      error.httpStatusCode === 409 &&
      !!error.conflict
    ) {
      // Return early so the auto save data is kept for the user to retry
      return { conflictError: error }
    }
    // Ignoring all other errors here as we don't want draft submission data
    // being saved to the cloud to prevent drafts from being saved on the device
    console.warn('Could not upload Draft Data as JSON', error)
    Sentry.captureException(error)
  }

  if (typeof autoSaveKey === 'string') {
    try {
      await deleteAutoSaveData(draftSubmission.definition.id, autoSaveKey)
    } catch (error) {
      console.warn('Error removing auto save data: ', error)
      Sentry.captureException(error)
    }
  }

  return result
}

export async function deleteDraftData(
  formSubmissionDraftId: string,
  abortSignal?: AbortSignal,
): Promise<{ hasDeletedRemoteDraft: boolean }> {
  try {
    await deleteFormSubmissionDraft(formSubmissionDraftId, abortSignal)
    return {
      hasDeletedRemoteDraft: true,
    }
  } catch (error) {
    console.warn(
      'Could not delete remote draft, will attempt to delete again later.',
      error,
    )
    return {
      hasDeletedRemoteDraft: false,
    }
  }
}

export function getLatestFormSubmissionDraftVersion(
  versions: SubmissionTypes.FormSubmissionDraftVersion[] | undefined,
) {
  return versions?.reduce<
    SubmissionTypes.FormSubmissionDraftVersion | undefined
  >((memo, formSubmissionDraftVersion) => {
    if (!memo || formSubmissionDraftVersion.createdAt > memo.createdAt) {
      return formSubmissionDraftVersion
    }
    return memo
  }, undefined)
}

export async function getDraftSubmission(
  formSubmissionDraft: SubmissionTypes.FormSubmissionDraft,
  abortSignal: AbortSignal | undefined,
): Promise<DraftSubmission | undefined> {
  const latestFormSubmissionDraftVersion = getLatestFormSubmissionDraftVersion(
    formSubmissionDraft.versions,
  )
  const localDraftSubmission = await getLocalDraftSubmission(
    formSubmissionDraft.id,
  )

  // If there is local data and no server data, return local data.
  // Or if the latest server version of the draft is what
  // is currently saved locally, return local data.
  if (
    localDraftSubmission &&
    (!latestFormSubmissionDraftVersion ||
      latestFormSubmissionDraftVersion.createdAt <=
        localDraftSubmission.createdAt)
  ) {
    return localDraftSubmission
  }

  if (!latestFormSubmissionDraftVersion) {
    return undefined
  }

  const draftSubmission = await downloadDraftData(
    formSubmissionDraft,
    latestFormSubmissionDraftVersion,
    abortSignal,
  )
  if (draftSubmission) {
    await setLocalDraftSubmission(draftSubmission)
  }
  return draftSubmission
}
