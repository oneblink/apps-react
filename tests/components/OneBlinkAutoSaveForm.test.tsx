import * as React from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, test, vi } from 'vitest'

const autoSaveState = vi.hoisted(() => ({
  startNewSubmission: vi.fn(),
  continueAutoSaveSubmission: vi.fn(),
}))

vi.mock('../../src/apps', () => ({
  Sentry: {
    captureException: vi.fn(),
  },
}))
vi.mock('../../src/OneBlinkFormBase', () => ({
  default: () => <div className="mock-form" />,
}))
vi.mock('../../src/OneBlinkForm', () => ({
  OneBlinkFormUncontrolled: () => null,
}))
vi.mock('../../src/hooks/useFormSubmissionAutoSaveState', () => ({
  default: () => ({
    definition: {},
    submission: {},
    isLoadingAutoSaveSubmission: false,
    isAutoSaveSubmissionAvailable: true,
    startNewSubmission: autoSaveState.startNewSubmission,
    continueAutoSaveSubmission: autoSaveState.continueAutoSaveSubmission,
    handleSubmit: vi.fn(),
    handleCancel: vi.fn(),
    handleSaveDraft: vi.fn(),
    setFormSubmission: vi.fn(),
    handleNavigateAway: vi.fn(),
    lastElementUpdated: undefined,
    executedLookups: {},
    sectionState: [],
    getCurrentSubmissionDuration: vi.fn(),
  }),
}))

import OneBlinkAutoSaveForm from '../../src/OneBlinkAutoSaveForm'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

afterEach(() => {
  document.body.replaceChildren()
  vi.clearAllMocks()
})

async function renderForm(
  props: Partial<React.ComponentProps<typeof OneBlinkAutoSaveForm>> = {},
) {
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  const allProps = {
    form: { id: 1, elements: [] },
    audience: 'SUBMITTER',
    autoSaveKey: 'key',
    onCancel: () => {},
    onSubmit: () => {},
    ...props,
  } as unknown as React.ComponentProps<typeof OneBlinkAutoSaveForm>
  await React.act(async () => {
    root.render(<OneBlinkAutoSaveForm {...allProps} />)
  })
  return () => {
    root.unmount()
  }
}

function getPrompt() {
  const card = document.querySelector('.cypress-continue-auto-save')
  if (!card) {
    throw new Error('Auto save prompt was not rendered')
  }
  return {
    title: card.querySelector('.modal-card-title')?.textContent,
    message: card.querySelector('.modal-card-body')?.textContent,
    startAgainButton: card.querySelector<HTMLButtonElement>(
      '.cypress-continue-auto-save-start-again-button',
    ),
    continueButton: card.querySelector<HTMLButtonElement>(
      '.cypress-continue-auto-save-continue-button',
    ),
  }
}

describe('OneBlinkAutoSaveForm auto save prompt', () => {
  test('renders default wording', async () => {
    const unmount = await renderForm()
    const prompt = getPrompt()
    expect(prompt.title).toBe('Continue?')
    expect(prompt.message).toBe(
      'We found an in progress submission, would you like to pick up where you left off or start again?',
    )
    expect(prompt.startAgainButton?.textContent).toBe('Start Again')
    expect(prompt.continueButton?.textContent).toBe('Continue')
    unmount()
  })

  test('renders custom wording', async () => {
    const unmount = await renderForm({
      autoSavePromptTitle: 'Custom title',
      autoSavePromptMessage: 'Custom message',
      autoSavePromptStartAgainLabel: 'Custom start again',
      autoSavePromptContinueLabel: 'Custom continue',
    })
    const prompt = getPrompt()
    expect(prompt.title).toBe('Custom title')
    expect(prompt.message).toBe('Custom message')
    expect(prompt.startAgainButton?.textContent).toBe('Custom start again')
    expect(prompt.continueButton?.textContent).toBe('Custom continue')
    unmount()
  })

  test('buttons still start again and continue', async () => {
    const unmount = await renderForm()
    const prompt = getPrompt()
    await React.act(async () => {
      prompt.startAgainButton?.click()
    })
    expect(autoSaveState.startNewSubmission).toHaveBeenCalledTimes(1)
    await React.act(async () => {
      prompt.continueButton?.click()
    })
    expect(autoSaveState.continueAutoSaveSubmission).toHaveBeenCalledTimes(1)
    unmount()
  })
})
