import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SubmissionTypes } from '@oneblink/types'
import OneBlinkAppsError from '../../src/apps/services/errors/oneBlinkAppsError'
import {
  DraftSubmission,
  DraftSubmissionInput,
} from '../../src/apps/types/submissions'
import type * as DraftServiceModule from '../../src/apps/draft-service'

const {
  mockStore,
  mockIsOffline,
  mockGetFormsKeyId,
  mockGetCurrentFormsAppUser,
  mockGetFormSubmissionDrafts,
  mockUploadDraftData,
  mockGetPendingQueueSubmissions,
  mockDeletePendingQueueSubmission,
  mockSaveDraftSubmission,
  mockGetDraftSubmission,
  mockGetLocalDraftSubmission,
  mockCaptureException,
} = vi.hoisted(() => ({
  mockStore: new Map<string, unknown>(),
  mockIsOffline: vi.fn(),
  mockGetFormsKeyId: vi.fn(),
  mockGetCurrentFormsAppUser: vi.fn(),
  mockGetFormSubmissionDrafts: vi.fn(),
  mockUploadDraftData: vi.fn(),
  mockGetPendingQueueSubmissions: vi.fn(),
  mockDeletePendingQueueSubmission: vi.fn(),
  mockSaveDraftSubmission: vi.fn(),
  mockGetDraftSubmission: vi.fn(),
  mockGetLocalDraftSubmission: vi.fn(),
  mockCaptureException: vi.fn(),
}))

vi.mock('../../src/apps/offline-service', () => ({
  isOffline: mockIsOffline,
}))

vi.mock('../../src/apps/services/cognito', () => ({
  getUsername: () => 'test-user',
}))

vi.mock('../../src/apps/auth-service', () => ({
  getFormsKeyId: mockGetFormsKeyId,
  getCurrentFormsAppUser: mockGetCurrentFormsAppUser,
}))

vi.mock('../../src/apps/services/api/drafts', () => ({
  getFormSubmissionDrafts: mockGetFormSubmissionDrafts,
  uploadDraftData: mockUploadDraftData,
}))

vi.mock('../../src/apps/services/pending-queue', () => ({
  getPendingQueueSubmissions: mockGetPendingQueueSubmissions,
  deletePendingQueueSubmission: mockDeletePendingQueueSubmission,
}))

vi.mock('../../src/apps/services/draft-data-store', () => ({
  saveDraftSubmission: mockSaveDraftSubmission,
  getDraftSubmission: mockGetDraftSubmission,
  getLocalDraftSubmission: mockGetLocalDraftSubmission,
  getLatestFormSubmissionDraftVersion: () => undefined,
  deleteDraftData: vi.fn(),
  removeLocalDraftSubmission: vi.fn(),
}))

vi.mock('../../src/apps/services/utils', () => ({
  default: {
    localForage: {
      // Mimic localforage by serialising values, so tests never share object identity
      getItem: async (key: string) => {
        const value = mockStore.get(key)
        return value === undefined ? null : structuredClone(value)
      },
      setItem: async (key: string, value: unknown) => {
        mockStore.set(key, structuredClone(value))
        return value
      },
    },
  },
}))

vi.mock('../../src/apps/Sentry', () => ({
  default: {
    captureException: mockCaptureException,
  },
}))

const USER_DRAFTS_KEY = 'V2_DRAFTS_test-user'
const PUBLIC_DRAFTS_KEY = 'V2_DRAFTS_PUBLIC'

const flush = () => new Promise((resolve) => setTimeout(resolve, 0))

function makeDraftSubmission(
  overrides: Partial<DraftSubmission> = {},
): DraftSubmission {
  return {
    formSubmissionDraftId: 'draft-1',
    createdAt: '2026-12-10T00:00:00.000Z',
    title: 'Test Draft',
    formsAppId: 1,
    jobId: 'job-1',
    definition: { id: 10, name: 'Test Form', elements: [] },
    submission: {},
    ...overrides,
  } as unknown as DraftSubmission
}

function makeFormSubmissionDraft(
  id: string,
): SubmissionTypes.FormSubmissionDraft {
  return {
    id,
    createdAt: '2026-12-10T00:00:00.000Z',
    title: `Server ${id}`,
    formsAppId: 1,
  } as unknown as SubmissionTypes.FormSubmissionDraft
}

function makeDraftSubmissionInput(title = 'Test Draft'): DraftSubmissionInput {
  return {
    title,
    formsAppId: 1,
    jobId: 'job-1',
    submission: {},
    definition: { id: 10, name: 'Test Form', elements: [] },
  } as unknown as DraftSubmissionInput
}

function seedUserDrafts({
  unsynced = [],
  synced = [],
}: {
  unsynced?: DraftSubmission[]
  synced?: SubmissionTypes.FormSubmissionDraft[]
}) {
  mockStore.set(USER_DRAFTS_KEY, {
    unsyncedDraftSubmissions: unsynced,
    syncedFormSubmissionDrafts: synced,
    deletedFormSubmissionDrafts: [],
  })
}

function readUserDrafts() {
  return mockStore.get(USER_DRAFTS_KEY) as {
    unsyncedDraftSubmissions: DraftSubmission[]
    syncedFormSubmissionDrafts: SubmissionTypes.FormSubmissionDraft[]
  }
}

function readPublicDrafts() {
  return (mockStore.get(PUBLIC_DRAFTS_KEY) ?? []) as DraftSubmission[]
}

const conflictError = () =>
  new OneBlinkAppsError('Job Unavailable message', {
    httpStatusCode: 409,
    conflict: 'JOB_NOT_FOUND',
  })

let draftService: typeof DraftServiceModule
let serverDrafts: SubmissionTypes.FormSubmissionDraft[]

describe('draft-service', () => {
  beforeEach(async () => {
    vi.clearAllMocks()
    mockStore.clear()
    // Fresh module instance so the module level syncing lock is reset per test
    vi.resetModules()
    draftService = await import('../../src/apps/draft-service')

    mockIsOffline.mockReturnValue(false)
    mockGetFormsKeyId.mockReturnValue(undefined)
    mockGetCurrentFormsAppUser.mockResolvedValue({ id: 1 })
    serverDrafts = [makeFormSubmissionDraft('server-1')]
    mockGetFormSubmissionDrafts.mockImplementation(async () => serverDrafts)
    mockGetPendingQueueSubmissions.mockResolvedValue([])
    mockDeletePendingQueueSubmission.mockResolvedValue(undefined)
    mockGetDraftSubmission.mockResolvedValue(undefined)
    // Truthy by default so public drafts are kept during syncDrafts
    mockGetLocalDraftSubmission.mockResolvedValue({})
    mockSaveDraftSubmission.mockResolvedValue({})
  })

  describe('upsertDraft: private drafts', () => {
    it('P1: uploads a new draft, refreshes synced drafts and runs syncDrafts', async () => {
      mockSaveDraftSubmission.mockResolvedValue({
        formSubmissionDraftVersion: { id: 'version-1' },
      })

      await draftService.upsertDraft({
        draftSubmissionInput: makeDraftSubmissionInput(),
      })
      await flush()

      expect(readUserDrafts().unsyncedDraftSubmissions).toEqual([])
      expect(readUserDrafts().syncedFormSubmissionDrafts).toEqual(serverDrafts)
      expect(mockDeletePendingQueueSubmission).not.toHaveBeenCalled()
      // Once for upsertDraft, once for syncDrafts
      expect(mockGetCurrentFormsAppUser).toHaveBeenCalledTimes(2)
      expect(mockCaptureException).not.toHaveBeenCalled()
    })

    it('P2: uploads an existing unsynced draft and removes it from unsynced drafts', async () => {
      seedUserDrafts({
        unsynced: [makeDraftSubmission({ title: 'Old title' })],
      })
      mockSaveDraftSubmission.mockResolvedValue({
        formSubmissionDraftVersion: { id: 'version-1' },
      })

      await draftService.upsertDraft({
        formSubmissionDraftId: 'draft-1',
        draftSubmissionInput: makeDraftSubmissionInput(),
      })
      await flush()

      expect(readUserDrafts().unsyncedDraftSubmissions).toEqual([])
      expect(readUserDrafts().syncedFormSubmissionDrafts).toEqual(serverDrafts)
    })

    it('P3: deletes the pending queue submission after an upload succeeds', async () => {
      mockSaveDraftSubmission.mockResolvedValue({
        formSubmissionDraftVersion: { id: 'version-1' },
      })

      await draftService.upsertDraft({
        draftSubmissionInput: makeDraftSubmissionInput(),
        pendingTimestamp: 'pending-1',
      })
      await flush()

      expect(mockDeletePendingQueueSubmission).toHaveBeenCalledWith('pending-1')
      expect(readUserDrafts().unsyncedDraftSubmissions).toEqual([])
    })

    it('P4: keeps a new draft with the conflict message, throws the conflict and does not run syncDrafts', async () => {
      const error = conflictError()
      mockSaveDraftSubmission.mockResolvedValue({ conflictError: error })

      await expect(
        draftService.upsertDraft({
          draftSubmissionInput: makeDraftSubmissionInput(),
        }),
      ).rejects.toBe(error)
      await flush()

      const { unsyncedDraftSubmissions, syncedFormSubmissionDrafts } =
        readUserDrafts()
      expect(unsyncedDraftSubmissions).toHaveLength(1)
      expect(unsyncedDraftSubmissions[0].uploadError).toBe(error.message)
      expect(syncedFormSubmissionDrafts).toEqual([])
      expect(mockGetCurrentFormsAppUser).toHaveBeenCalledTimes(1)
      expect(mockCaptureException).not.toHaveBeenCalled()
    })

    it('P5: replaces a synced draft with the local version carrying the conflict message', async () => {
      seedUserDrafts({ synced: [makeFormSubmissionDraft('draft-1')] })
      const error = conflictError()
      mockSaveDraftSubmission.mockResolvedValue({ conflictError: error })

      await expect(
        draftService.upsertDraft({
          formSubmissionDraftId: 'draft-1',
          draftSubmissionInput: makeDraftSubmissionInput('Updated title'),
        }),
      ).rejects.toBe(error)

      const { unsyncedDraftSubmissions, syncedFormSubmissionDrafts } =
        readUserDrafts()
      expect(unsyncedDraftSubmissions).toHaveLength(1)
      expect(unsyncedDraftSubmissions[0].formSubmissionDraftId).toBe('draft-1')
      expect(unsyncedDraftSubmissions[0].title).toBe('Updated title')
      expect(unsyncedDraftSubmissions[0].uploadError).toBe(error.message)
      expect(syncedFormSubmissionDrafts).toEqual([])
    })

    it('P6: replaces an existing unsynced draft with the conflict message', async () => {
      seedUserDrafts({
        unsynced: [
          makeDraftSubmission({
            title: 'Old title',
            uploadError: 'Previous error',
          }),
        ],
      })
      const error = conflictError()
      mockSaveDraftSubmission.mockResolvedValue({ conflictError: error })

      await expect(
        draftService.upsertDraft({
          formSubmissionDraftId: 'draft-1',
          draftSubmissionInput: makeDraftSubmissionInput('Updated title'),
        }),
      ).rejects.toBe(error)

      const { unsyncedDraftSubmissions } = readUserDrafts()
      expect(unsyncedDraftSubmissions).toHaveLength(1)
      expect(unsyncedDraftSubmissions[0].title).toBe('Updated title')
      expect(unsyncedDraftSubmissions[0].uploadError).toBe(error.message)
    })

    it('P7: deletes the pending queue submission and broadcasts when there is a conflict', async () => {
      const listener = vi.fn()
      draftService.registerDraftsListener(listener)
      const error = conflictError()
      mockSaveDraftSubmission.mockResolvedValue({ conflictError: error })

      await expect(
        draftService.upsertDraft({
          draftSubmissionInput: makeDraftSubmissionInput(),
          pendingTimestamp: 'pending-1',
        }),
      ).rejects.toBe(error)
      await flush()

      expect(mockDeletePendingQueueSubmission).toHaveBeenCalledWith('pending-1')
      expect(readUserDrafts().unsyncedDraftSubmissions).toHaveLength(1)
      expect(readUserDrafts().unsyncedDraftSubmissions[0].uploadError).toBe(
        error.message,
      )
      // Broadcast after the draft is saved and again after the pending delete
      expect(listener.mock.calls.length).toBeGreaterThanOrEqual(2)
      const lastBroadcast = listener.mock.calls.at(-1)?.[0]
      expect(lastBroadcast).toEqual([
        expect.objectContaining({
          uploadError: error.message,
        }),
      ])
    })

    it('P8: keeps a new draft without an upload error when the save fails for another reason', async () => {
      mockSaveDraftSubmission.mockResolvedValue({})

      await draftService.upsertDraft({
        draftSubmissionInput: makeDraftSubmissionInput(),
      })
      await flush()

      const { unsyncedDraftSubmissions } = readUserDrafts()
      expect(unsyncedDraftSubmissions).toHaveLength(1)
      expect(unsyncedDraftSubmissions[0].uploadError).toBeUndefined()
      // syncDrafts also ran, which retries the draft
      expect(mockGetCurrentFormsAppUser).toHaveBeenCalledTimes(2)
    })

    it('P9: moves an existing synced draft to unsynced drafts when the save fails for another reason', async () => {
      seedUserDrafts({ synced: [makeFormSubmissionDraft('draft-1')] })
      mockSaveDraftSubmission.mockResolvedValue({})

      await draftService.upsertDraft({
        formSubmissionDraftId: 'draft-1',
        draftSubmissionInput: makeDraftSubmissionInput('Updated title'),
      })
      await flush()

      const { unsyncedDraftSubmissions } = readUserDrafts()
      expect(unsyncedDraftSubmissions).toHaveLength(1)
      expect(unsyncedDraftSubmissions[0].formSubmissionDraftId).toBe('draft-1')
      expect(unsyncedDraftSubmissions[0].title).toBe('Updated title')
      expect(unsyncedDraftSubmissions[0].uploadError).toBeUndefined()
      expect(mockCaptureException).not.toHaveBeenCalled()
    })

    it('P10: deletes the pending queue submission when the save fails for another reason', async () => {
      mockSaveDraftSubmission.mockResolvedValue({})

      await draftService.upsertDraft({
        draftSubmissionInput: makeDraftSubmissionInput(),
        pendingTimestamp: 'pending-1',
      })
      await flush()

      expect(mockDeletePendingQueueSubmission).toHaveBeenCalledWith('pending-1')
      expect(readUserDrafts().unsyncedDraftSubmissions).toHaveLength(1)
    })
  })

  describe('upsertDraft: public drafts', () => {
    beforeEach(() => {
      mockGetCurrentFormsAppUser.mockRejectedValue(
        Object.assign(new Error('Forbidden'), { status: 403 }),
      )
    })

    it('B1: stores a new public draft without uploading it', async () => {
      await draftService.upsertDraft({
        draftSubmissionInput: makeDraftSubmissionInput(),
      })
      await flush()

      expect(mockSaveDraftSubmission).toHaveBeenCalledWith(
        expect.objectContaining({ skipUpload: true }),
      )
      expect(readPublicDrafts()).toHaveLength(1)
      expect(readPublicDrafts()[0].title).toBe('Test Draft')
      expect(mockDeletePendingQueueSubmission).not.toHaveBeenCalled()
      expect(mockCaptureException).not.toHaveBeenCalled()
    })

    it('B2: replaces an existing public draft', async () => {
      mockStore.set(PUBLIC_DRAFTS_KEY, [
        makeDraftSubmission({ title: 'Old title' }),
      ])

      await draftService.upsertDraft({
        formSubmissionDraftId: 'draft-1',
        draftSubmissionInput: makeDraftSubmissionInput('Updated title'),
      })
      await flush()

      expect(readPublicDrafts()).toHaveLength(1)
      expect(readPublicDrafts()[0].title).toBe('Updated title')
    })

    it('B3: deletes the pending queue submission', async () => {
      await draftService.upsertDraft({
        draftSubmissionInput: makeDraftSubmissionInput(),
        pendingTimestamp: 'pending-1',
      })
      await flush()

      expect(mockDeletePendingQueueSubmission).toHaveBeenCalledWith('pending-1')
    })
  })

  describe('upsertDraft: forms key', () => {
    beforeEach(() => {
      mockGetFormsKeyId.mockReturnValue('forms-key-id')
    })

    it('K1: uploads directly without storing locally or running syncDrafts', async () => {
      mockUploadDraftData.mockResolvedValue(undefined)

      await draftService.upsertDraft({
        draftSubmissionInput: makeDraftSubmissionInput(),
        pendingTimestamp: 'pending-1',
      })
      await flush()

      expect(mockUploadDraftData).toHaveBeenCalledTimes(1)
      expect(mockStore.size).toBe(0)
      expect(mockGetCurrentFormsAppUser).not.toHaveBeenCalled()
      // Pending queue is intentionally not deleted on this path (A6)
      expect(mockDeletePendingQueueSubmission).not.toHaveBeenCalled()
    })

    it('K2: throws when offline without uploading', async () => {
      mockIsOffline.mockReturnValue(true)

      await expect(
        draftService.upsertDraft({
          draftSubmissionInput: makeDraftSubmissionInput(),
        }),
      ).rejects.toThrow('Drafts cannot be saved while offline.')
      expect(mockUploadDraftData).not.toHaveBeenCalled()
    })

    it('K3: throws the upload error and stores nothing locally', async () => {
      const error = conflictError()
      mockUploadDraftData.mockRejectedValue(error)

      await expect(
        draftService.upsertDraft({
          draftSubmissionInput: makeDraftSubmissionInput(),
        }),
      ).rejects.toBe(error)
      expect(mockStore.size).toBe(0)
    })
  })

  describe('upsertDraft: open Bugbot threads on PR #1163', () => {
    it('does not leave synced drafts pending after a conflict with a pending submission', async () => {
      const listener = vi.fn()
      draftService.registerDraftsListener(listener)
      seedUserDrafts({ synced: [makeFormSubmissionDraft('server-1')] })
      mockSaveDraftSubmission.mockResolvedValue({
        conflictError: conflictError(),
      })

      await expect(
        draftService.upsertDraft({
          draftSubmissionInput: makeDraftSubmissionInput(),
          pendingTimestamp: 'pending-1',
        }),
      ).rejects.toThrow()
      await flush()

      const lastBroadcast = listener.mock.calls.at(-1)?.[0] as Array<{
        downloadStatus: string
      }>
      expect(
        lastBroadcast.map(({ downloadStatus }) => downloadStatus),
      ).not.toContain('PENDING')
    })

    it('includes a saved draft in the broadcast when a sync is already running', async () => {
      const listener = vi.fn()
      draftService.registerDraftsListener(listener)
      let pending = [
        { formSubmissionDraftId: 'draft-1', timestamp: 'pending-1' },
      ]
      mockGetPendingQueueSubmissions.mockImplementation(async () => pending)
      mockDeletePendingQueueSubmission.mockImplementation(async () => {
        pending = []
      })
      serverDrafts = [makeFormSubmissionDraft('draft-1')]
      mockSaveDraftSubmission.mockResolvedValue({
        formSubmissionDraftVersion: { id: 'version-1' },
      })

      // Start a sync that never completes so the lock is held when upsertDraft syncs
      mockGetCurrentFormsAppUser.mockImplementationOnce(
        () => new Promise(() => {}),
      )
      void draftService.syncDrafts({ formsAppId: 1 })

      await draftService.upsertDraft({
        formSubmissionDraftId: 'draft-1',
        draftSubmissionInput: makeDraftSubmissionInput(),
        pendingTimestamp: 'pending-1',
      })
      await flush()

      const lastBroadcast = listener.mock.calls.at(-1)?.[0] as Array<{
        id?: string
      }>
      expect(lastBroadcast).toEqual(
        expect.arrayContaining([expect.objectContaining({ id: 'draft-1' })]),
      )
    })
  })

  describe('syncDrafts: retrying unsynced drafts', () => {
    it('S1: removes an unsynced draft once it uploads', async () => {
      seedUserDrafts({ unsynced: [makeDraftSubmission()] })
      mockSaveDraftSubmission.mockResolvedValue({
        formSubmissionDraftVersion: { id: 'version-1' },
      })

      await draftService.syncDrafts({ formsAppId: 1, throwError: true })
      await flush()

      expect(readUserDrafts().unsyncedDraftSubmissions).toEqual([])
      expect(readUserDrafts().syncedFormSubmissionDrafts).toEqual(serverDrafts)
    })

    it('S2: keeps the draft with the new conflict message when it conflicts again', async () => {
      seedUserDrafts({
        unsynced: [makeDraftSubmission({ uploadError: 'Previous error' })],
      })
      const error = conflictError()
      mockSaveDraftSubmission.mockResolvedValue({ conflictError: error })

      await draftService.syncDrafts({ formsAppId: 1, throwError: true })

      const { unsyncedDraftSubmissions } = readUserDrafts()
      expect(unsyncedDraftSubmissions).toHaveLength(1)
      expect(unsyncedDraftSubmissions[0].uploadError).toBe(error.message)
    })

    it('S3: keeps the draft and clears a previous upload error when the save fails for another reason', async () => {
      seedUserDrafts({
        unsynced: [makeDraftSubmission({ uploadError: 'Previous error' })],
      })
      mockSaveDraftSubmission.mockResolvedValue({})

      await draftService.syncDrafts({ formsAppId: 1, throwError: true })

      const { unsyncedDraftSubmissions } = readUserDrafts()
      expect(unsyncedDraftSubmissions).toHaveLength(1)
      expect(unsyncedDraftSubmissions[0].uploadError).toBeUndefined()
    })

    it('S4: keeps the draft with the error message when an unexpected error is thrown', async () => {
      seedUserDrafts({ unsynced: [makeDraftSubmission()] })
      mockSaveDraftSubmission.mockRejectedValue(new Error('Disk full'))

      await draftService.syncDrafts({ formsAppId: 1, throwError: true })

      const { unsyncedDraftSubmissions } = readUserDrafts()
      expect(unsyncedDraftSubmissions).toHaveLength(1)
      expect(unsyncedDraftSubmissions[0].uploadError).toBe('Disk full')
    })

    it('S4b: uses a generic upload error when an unexpected non-Error is thrown', async () => {
      seedUserDrafts({ unsynced: [makeDraftSubmission()] })
      mockSaveDraftSubmission.mockRejectedValue('nope')

      await draftService.syncDrafts({ formsAppId: 1, throwError: true })

      const { unsyncedDraftSubmissions } = readUserDrafts()
      expect(unsyncedDraftSubmissions).toHaveLength(1)
      expect(unsyncedDraftSubmissions[0].uploadError).toBe(
        'An unknown error occurred while uploading this draft.',
      )
    })

    it('S5: leaves unsynced drafts untouched when private drafts are not in use', async () => {
      mockGetCurrentFormsAppUser.mockRejectedValue(
        Object.assign(new Error('Forbidden'), { status: 403 }),
      )
      const draft = makeDraftSubmission({ uploadError: 'Previous error' })
      seedUserDrafts({ unsynced: [draft] })

      await draftService.syncDrafts({ formsAppId: 1, throwError: true })

      expect(mockSaveDraftSubmission).not.toHaveBeenCalled()
      expect(readUserDrafts().unsyncedDraftSubmissions).toEqual([draft])
    })
  })
})
