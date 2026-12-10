import { beforeEach, describe, expect, it, vi } from 'vitest'
import { OneBlinkStorageError } from '@oneblink/storage'
import { SubmissionTypes } from '@oneblink/types'
import { saveDraftSubmission } from '../../../src/apps/services/draft-data-store'
import { uploadDraftData } from '../../../src/apps/services/api/drafts'
import OneBlinkAppsError from '../../../src/apps/services/errors/oneBlinkAppsError'
import { DraftSubmission } from '../../../src/apps/types/submissions'

const {
  mockUploadFormSubmissionDraft,
  mockSetLocalForageItem,
  mockRemoveLocalForageItem,
  mockDeleteAutoSaveData,
} = vi.hoisted(() => ({
  mockUploadFormSubmissionDraft: vi.fn(),
  mockSetLocalForageItem: vi.fn(),
  mockRemoveLocalForageItem: vi.fn(),
  mockDeleteAutoSaveData: vi.fn(),
}))

vi.mock('../../../src/apps/services/generateOneBlinkUploader', () => ({
  default: () => ({
    uploadFormSubmissionDraft: mockUploadFormSubmissionDraft,
  }),
}))

vi.mock('../../../src/apps/services/utils', () => ({
  default: {
    setLocalForageItem: mockSetLocalForageItem,
    removeLocalForageItem: mockRemoveLocalForageItem,
    getLocalForageItem: vi.fn(),
  },
}))

vi.mock('../../../src/apps/auto-save-service', () => ({
  deleteAutoSaveData: mockDeleteAutoSaveData,
}))

vi.mock('../../../src/apps/Sentry', () => ({
  default: {
    captureException: vi.fn(),
  },
}))

vi.mock('../../../src/apps/services/getDeviceInformation', () => ({
  getDeviceInformation: () => ({}),
}))

const mockDraftSubmission: DraftSubmission = {
  formSubmissionDraftId: 'draft-123',
  createdAt: '2026-12-10T00:00:00.000Z',
  title: 'Test Draft',
  formsAppId: 1,
  jobId: 'job-123',
  definition: {
    id: 10,
    name: 'Test Form',
    elements: [],
  } as unknown as DraftSubmission['definition'],
  submission: {},
}

describe('draft saving with deleted job', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockSetLocalForageItem.mockResolvedValue(mockDraftSubmission)
    mockRemoveLocalForageItem.mockResolvedValue(undefined)
    mockDeleteAutoSaveData.mockResolvedValue(undefined)
  })

  it('uploadDraftData throws a Job Unavailable OneBlinkAppsError on 409 JOB_NOT_FOUND conflict', async () => {
    mockUploadFormSubmissionDraft.mockRejectedValue(
      new OneBlinkStorageError('Job not found', {
        httpStatusCode: 409,
        conflict: 'JOB_NOT_FOUND',
      }),
    )

    await expect(uploadDraftData(mockDraftSubmission)).rejects.toMatchObject({
      name: 'OneBlinkAppsError',
      title: 'Job Unavailable',
      httpStatusCode: 409,
      conflict: 'JOB_NOT_FOUND',
      message:
        'The job associated with this draft no longer exists, so this draft cannot be saved.',
    })
  })

  it('saveDraftSubmission returns the version when the upload succeeds', async () => {
    const version = {
      id: 'version-1',
    } as SubmissionTypes.FormSubmissionDraftVersion
    mockUploadFormSubmissionDraft.mockResolvedValue(version)

    const result = await saveDraftSubmission({
      draftSubmission: mockDraftSubmission,
      autoSaveKey: 'auto-save-key',
    })

    expect(result).toEqual({ formSubmissionDraftVersion: version })
    expect(mockDeleteAutoSaveData).toHaveBeenCalledWith(10, 'auto-save-key')
  })

  it('saveDraftSubmission returns the conflict error for 409 conflicts without removing local draft or deleting auto-save data', async () => {
    mockUploadFormSubmissionDraft.mockRejectedValue(
      new OneBlinkStorageError('Job not found', {
        httpStatusCode: 409,
        conflict: 'JOB_NOT_FOUND',
      }),
    )

    const result = await saveDraftSubmission({
      draftSubmission: mockDraftSubmission,
      autoSaveKey: 'auto-save-key',
    })

    expect(result.conflictError).toBeInstanceOf(OneBlinkAppsError)
    expect(result.formSubmissionDraftVersion).toBeUndefined()
    expect(mockRemoveLocalForageItem).not.toHaveBeenCalled()
    expect(mockDeleteAutoSaveData).not.toHaveBeenCalled()
  })

  it('uploadDraftData uses a generic message for unknown 409 conflict codes', async () => {
    mockUploadFormSubmissionDraft.mockRejectedValue(
      new OneBlinkStorageError('Something else', {
        httpStatusCode: 409,
        conflict: 'SOMETHING_UNKNOWN',
      }),
    )

    await expect(uploadDraftData(mockDraftSubmission)).rejects.toMatchObject({
      name: 'OneBlinkAppsError',
      httpStatusCode: 409,
      conflict: 'SOMETHING_UNKNOWN',
      message:
        'An unknown error has occurred. Please contact support if the problem persists.',
    })
  })

  it('saveDraftSubmission swallows 409 errors without a conflict code and deletes auto-save data', async () => {
    mockUploadFormSubmissionDraft.mockRejectedValue(
      new OneBlinkStorageError('Conflict', { httpStatusCode: 409 }),
    )

    const result = await saveDraftSubmission({
      draftSubmission: mockDraftSubmission,
      autoSaveKey: 'auto-save-key',
    })

    expect(result).toEqual({})
    expect(mockRemoveLocalForageItem).not.toHaveBeenCalled()
    expect(mockDeleteAutoSaveData).toHaveBeenCalledWith(10, 'auto-save-key')
  })

  it('saveDraftSubmission swallows non-409 errors and deletes auto-save data', async () => {
    mockUploadFormSubmissionDraft.mockRejectedValue(
      new OneBlinkStorageError('Internal Server Error', {
        httpStatusCode: 500,
      }),
    )

    const result = await saveDraftSubmission({
      draftSubmission: mockDraftSubmission,
      autoSaveKey: 'auto-save-key',
    })

    expect(result).toEqual({})
    expect(mockRemoveLocalForageItem).not.toHaveBeenCalled()
    expect(mockDeleteAutoSaveData).toHaveBeenCalledWith(10, 'auto-save-key')
  })
})
