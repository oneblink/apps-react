import * as React from 'react'
import { createRoot } from 'react-dom/client'
import { FormTypes } from '@oneblink/types'
import { afterEach, describe, expect, test, vi } from 'vitest'
import { LocalizationProvider } from '@mui/x-date-pickers'
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFnsV2'

import FormElementDate from '../../src/form-elements/FormElementDate'
import { getFormatDescription } from '../../src/hooks/form-date-picker/useFormDatePickerProps'
import { FormSubmissionModelContextProvider } from '../../src/hooks/useFormSubmissionModelContext'

const element: FormTypes.DateElement = {
  id: 'date-1',
  type: 'date',
  name: 'date',
  label: 'Date of signature',
  required: true,
  conditionallyShow: false,
  isDataLookup: false,
  isElementLookup: false,
}

const model = {}
const elements: FormTypes.FormElement[] = [element]

let unmount: (() => Promise<void>) | undefined

afterEach(async () => {
  if (unmount) {
    await unmount()
    unmount = undefined
  }
  document.body.replaceChildren()
})

async function render(
  overrides?: Partial<FormTypes.DateElement>,
  value?: string,
) {
  const container = document.body.appendChild(document.createElement('div'))
  const root = createRoot(container)
  await React.act(async () => {
    root.render(
      <LocalizationProvider dateAdapter={AdapterDateFns}>
        <FormSubmissionModelContextProvider
          model={model}
          elements={elements}
          formElementsConditionallyShown={undefined}
        >
          <FormElementDate
            id="date-1"
            formId={1}
            element={{ ...element, ...overrides }}
            readOnly={false}
            value={value}
            onChange={vi.fn()}
            displayValidationMessage={false}
            validationMessage={undefined}
            isDirty={false}
            setIsDirty={vi.fn()}
          />
        </FormSubmissionModelContextProvider>
      </LocalizationProvider>,
    )
  })
  unmount = () => React.act(async () => root.unmount())
  return container
}

function getInput(container: HTMLElement) {
  const input = container.querySelector<HTMLInputElement>('input#date-1')
  if (!input) {
    throw new Error('Date input was not rendered')
  }
  return input
}

describe('getFormatDescription', () => {
  test('spells out date tokens so that MM is not read as millimetre', () => {
    expect(getFormatDescription('dd/MM/yyyy')).toBe('D D/M M/Y Y Y Y')
    expect(getFormatDescription('MM/dd/yyyy')).toBe('M M/D D/Y Y Y Y')
  })

  test('converts the meridiem token to AM/PM', () => {
    expect(getFormatDescription('h:mm a')).toBe('h:m m AM/PM')
  })
})

describe('FormElementDate accessibility', () => {
  test('input name includes the label and format once a value is entered', async () => {
    const container = await render({}, '2026-02-01T00:00:00.000Z')
    const input = getInput(container)

    expect(container.querySelector('label[for="date-1"]')?.textContent).toBe(
      'Date of signature',
    )
    expect(input.getAttribute('aria-label')).toBe(
      'Date of signature, format D D/M M/Y Y Y Y',
    )
  })

  test('input name includes the spaced out format while the input is empty without a custom placeholder', async () => {
    const container = await render()
    const input = getInput(container)

    expect(input.getAttribute('aria-label')).toBe(
      'Date of signature, format D D/M M/Y Y Y Y',
    )
    expect(container.querySelector('label[for="date-1"]')?.textContent).toBe(
      'Date of signature',
    )
  })

  test('input name includes the format while the input is empty with a custom placeholder', async () => {
    const container = await render({ placeholderValue: 'Enter start date' })
    const input = getInput(container)

    expect(input.getAttribute('placeholder')).toBe('Enter start date')
    expect(input.getAttribute('aria-label')).toBe(
      'Date of signature, format D D/M M/Y Y Y Y',
    )
  })

  test('tooltip hint is described by the info icon as plain text, without a hidden copy', async () => {
    const container = await render({
      hint: '<p>Enter the <a href="https://example.com">date</a> you signed</p>',
      hintPosition: 'TOOLTIP',
    })
    const input = getInput(container)
    const icon = document.getElementById('date-1-hint')

    expect(input.getAttribute('aria-describedby')).toContain('date-1-hint')
    expect(icon?.getAttribute('aria-label')).toBe('Enter the date you signed')
    expect(container.querySelector('.is-sr-only[id="date-1-hint"]')).toBeNull()
  })
  test('picker button is named after the element', async () => {
    const container = await render()
    const button = container.querySelector('.cypress-date-picker-button')

    expect(button?.getAttribute('aria-label')).toBe(
      'Select date for Date of signature',
    )
  })
})
