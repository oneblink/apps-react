import * as React from 'react'
import { createRoot } from 'react-dom/client'
import { FormTypes } from '@oneblink/types'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'

import { FormElementLookupHandler } from '../../../src/types/form'

const lookups = vi.hoisted(() => ({
  isLoading: false,
  loadError: null as Error | null,
}))

vi.mock('../../../src/hooks/useFormElementLookups', () => ({
  default: () => ({
    isLoading: lookups.isLoading,
    loadError: lookups.loadError,
    onTryAgain: () => undefined,
    formElementLookups: [
      {
        id: 'data-lookup',
        type: 'STATIC_DATA',
        records: [
          {
            inputType: 'TEXT',
            inputValue: 'option-1',
            preFills: [],
          },
        ],
      },
    ],
  }),
}))

import FormElementRadio from '../../../src/form-elements/FormElementRadio'
import FormElementValidationMessage from '../../../src/components/renderer/FormElementValidationMessage'
import LookupNotification from '../../../src/components/renderer/LookupNotification'
import { LookupNotificationContext } from '../../../src/hooks/useLookupNotification'
import { FormDefinitionContext } from '../../../src/hooks/useFormDefinition'
import { FormSubmissionModelContextProvider } from '../../../src/hooks/useFormSubmissionModelContext'

declare global {
  var IS_REACT_ACT_ENVIRONMENT: boolean
}
globalThis.IS_REACT_ACT_ENVIRONMENT = true

const element: FormTypes.RadioButtonElement = {
  id: 'radio-1',
  name: 'choice',
  label: 'Choice',
  type: 'radio',
  required: true,
  conditionallyShow: false,
  requiresAllConditionallyShowPredicates: false,
  isDataLookup: true,
  isElementLookup: false,
  dataLookupId: 'data-lookup',
  buttons: false,
  optionsType: 'CUSTOM',
  readOnly: false,
  options: [
    { id: '1', label: 'Option 1', value: 'option-1' },
    { id: '2', label: 'Option 2', value: 'option-2' },
  ],
}

const definition = {
  id: 1,
  name: 'Form',
  organisationId: 'org',
  formsAppEnvironmentId: 1,
  formsAppIds: [],
  elements: [element],
  isAuthenticated: false,
  isInfoPage: false,
  submissionEvents: [],
  tags: [],
  postSubmissionAction: 'FORMS_LIBRARY',
} as FormTypes.Form

/**
 * Records whether a child would paint the lookup validation alert. The alert is
 * hidden while `isLookingUp` is true, but that flag used to flip in an effect,
 * after the alert had already been committed.
 */
const alertSnapshots: Array<{ showing: boolean; isLookingUp: boolean }> = []

function AlertProbe({ message }: { message: string | undefined }) {
  const { isLookingUp } = React.useContext(LookupNotificationContext)
  const showing = !!message && !isLookingUp
  alertSnapshots.push({ showing, isLookingUp })
  if (!showing || !message) {
    return null
  }
  return <FormElementValidationMessage message={message} />
}

function Harness({
  onLookup,
  initialValue,
}: {
  onLookup: FormElementLookupHandler
  initialValue?: string
}) {
  const [value, setValue] = React.useState<string | undefined>(initialValue)
  const [isDirty, setIsDirty] = React.useState(initialValue !== undefined)
  const validationMessage = isDirty && value ? 'Lookup is required' : undefined

  return (
    <FormDefinitionContext.Provider value={definition}>
      <FormSubmissionModelContextProvider
        model={{}}
        elements={[element]}
        formElementsConditionallyShown={undefined}
      >
        <LookupNotification
          autoLookupValue={value}
          element={element}
          onLookup={onLookup}
        >
          <>
            <AlertProbe message={validationMessage} />
            <FormElementRadio
              id="radio-1"
              element={element}
              readOnly={false}
              value={value}
              onChange={(_element, change) => {
                setValue(change.value)
              }}
              displayValidationMessage={false}
              validationMessage={validationMessage}
              conditionallyShownOptionsElement={undefined}
              onUpdateFormElements={() => undefined}
              isDirty={isDirty}
              setIsDirty={() => setIsDirty(true)}
            />
            <button type="button" onClick={() => setValue(undefined)}>
              Clear
            </button>
          </>
        </LookupNotification>
      </FormSubmissionModelContextProvider>
    </FormDefinitionContext.Provider>
  )
}

let unmount: (() => Promise<void>) | undefined
let currentRoot: ReturnType<typeof createRoot> | undefined

beforeEach(() => {
  lookups.isLoading = false
  lookups.loadError = null
  alertSnapshots.length = 0
})

afterEach(async () => {
  if (unmount) {
    await unmount()
    unmount = undefined
    currentRoot = undefined
  }
  document.body.replaceChildren()
})

async function render(
  onLookup: FormElementLookupHandler = vi.fn(),
  initialValue?: string,
) {
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  currentRoot = root
  await React.act(async () => {
    root.render(<Harness onLookup={onLookup} initialValue={initialValue} />)
  })
  unmount = () => React.act(async () => root.unmount())
  return container
}

async function selectOption(container: HTMLElement, value: string) {
  const input = container.querySelector<HTMLInputElement>(
    `input[value="${value}"]`,
  )
  if (!input) {
    throw new Error(`Radio option ${value} was not rendered`)
  }
  await React.act(async () => {
    input.click()
  })
}

describe('auto-lookup validation announcements', () => {
  test('does not render the lookup required alert when selecting an option starts a lookup', async () => {
    const onLookup = vi.fn()
    const container = await render(onLookup)

    await selectOption(container, 'option-1')

    expect(onLookup).toHaveBeenCalled()
    expect(alertSnapshots.some((snapshot) => snapshot.showing)).toBe(false)
    expect(alertSnapshots.some((snapshot) => snapshot.isLookingUp)).toBe(true)
    expect(container.querySelector('.cypress-validation-message')).toBeNull()
    expect(container.textContent).not.toContain('Lookup is required')
    expect(
      container.querySelector('.ob-lookup__notification.is-looking-up'),
    ).not.toBeNull()
  })

  test('still shows the lookup required alert when the lookup cannot run', async () => {
    lookups.loadError = new Error('Could not load lookups')
    const container = await render()

    await selectOption(container, 'option-1')

    expect(alertSnapshots.some((snapshot) => snapshot.showing)).toBe(true)
    expect(
      container.querySelector('.cypress-validation-message')?.textContent,
    ).toContain('Lookup is required')
  })

  test('does not render the lookup required alert when changing from one option to another', async () => {
    const onLookup = vi.fn()
    const container = await render(onLookup)

    await selectOption(container, 'option-1')
    alertSnapshots.length = 0

    await selectOption(container, 'option-2')

    expect(onLookup).toHaveBeenCalledTimes(2)
    expect(alertSnapshots.some((snapshot) => snapshot.showing)).toBe(false)
    expect(alertSnapshots.some((snapshot) => snapshot.isLookingUp)).toBe(true)
    expect(container.querySelector('.cypress-validation-message')).toBeNull()
  })

  test('marks lookup in progress during render when lookup config finishes loading for an existing value', async () => {
    lookups.isLoading = true
    const onLookup = vi.fn()
    const container = await render(onLookup, 'option-1')

    expect(onLookup).not.toHaveBeenCalled()

    alertSnapshots.length = 0
    lookups.isLoading = false
    await React.act(async () => {
      currentRoot?.render(
        <Harness onLookup={onLookup} initialValue="option-1" />,
      )
    })

    expect(onLookup).toHaveBeenCalledTimes(1)
    expect(alertSnapshots.some((snapshot) => snapshot.showing)).toBe(false)
    expect(alertSnapshots.some((snapshot) => snapshot.isLookingUp)).toBe(true)
    expect(container.querySelector('.cypress-validation-message')).toBeNull()
  })

  test('does not stay in looking-up state when clearing a value without runLookupOnClear', async () => {
    const onLookup = vi.fn()
    const container = await render(onLookup)

    await selectOption(container, 'option-1')
    alertSnapshots.length = 0

    const clearButton = container.querySelector<HTMLButtonElement>('button')
    if (!clearButton) {
      throw new Error('Clear button was not rendered')
    }
    await React.act(async () => {
      clearButton.click()
    })

    expect(onLookup).toHaveBeenCalledTimes(1)
    expect(alertSnapshots.at(-1)?.isLookingUp).toBe(false)
    expect(
      container.querySelector('.ob-lookup__notification.is-looking-up'),
    ).toBeNull()
  })
})
