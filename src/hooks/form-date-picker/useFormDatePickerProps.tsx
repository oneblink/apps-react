import * as React from 'react'
import { PickersActionBarAction } from '@mui/x-date-pickers'
import clsx from 'clsx'
import useBooleanState from '../useBooleanState'
import { PopperProps, TextFieldProps, useMediaQuery } from '@mui/material'
import Tooltip from '../../components/renderer/Tooltip'
import MaterialIcon from '../../components/MaterialIcon'

/**
 * Convert a date-fns format (e.g. `dd/MM/yyyy h:mm a`) into a description that
 * screen readers announce letter by letter (e.g. `D D/M M/Y Y Y Y h:m m
 * AM/PM`). Abbreviations are kept, but spaced out so that `mm` is not read as
 * "millimetre".
 */
export function getFormatDescription(dateFnsFormat: string) {
  const meridiem = new Map([['a', 'AM/PM']])
  return dateFnsFormat.replace(/y+|M+|d+|h+|H+|m+|s+|a/g, (token) => {
    return (
      meridiem.get(token) ??
      token.replace(/y/g, 'Y').replace(/d/g, 'D').split('').join(' ')
    )
  })
}

export const PickerInputButton = React.memo(function PickerInputButton({
  icon,
  tooltip,
  label,
  onClick,
}: {
  icon: string
  /** The visible tooltip and the start of the accessible name e.g. "Choose date" */
  tooltip: string
  /** The label of the element the button belongs to */
  label: string
  onClick: () => void
}) {
  return (
    <div className="control">
      <Tooltip title={tooltip}>
        <button
          onClick={onClick}
          className="button is-input-addon cypress-date-picker-button"
          type="button"
          aria-label={`${tooltip} for ${label}`}
        >
          <span className="icon">
            <MaterialIcon>{icon}</MaterialIcon>
          </span>
        </button>
      </Tooltip>
    </div>
  )
})

function Input({
  /* eslint-disable @typescript-eslint/no-unused-vars */
  focused,
  sx,
  label,
  size,
  ownerState,
  defaultValue,
  InputProps,
  error,
  /* eslint-enable @typescript-eslint/no-unused-vars */
  // need to use the deprecated inputProps because slotProps are not currently passed down
  inputProps,
  inputRef,
  value,
  ref,
  ...props
}: TextFieldProps & { ownerState?: unknown }) {
  return (
    <div className="control is-expanded has-icons-right" ref={ref}>
      <input
        ref={inputRef}
        value={value as string}
        {...props}
        {...inputProps}
      />
    </div>
  )
}

export default function useFormDatePickerProps({
  id,
  value,
  maxDate,
  minDate,
  ariaDescribedby,
  label,
  format,
  placeholder,
  disabled,
  className,
  onBlur,
  onChange,
  required,
}: {
  id: string
  value: string | undefined
  maxDate: string | undefined
  minDate: string | undefined
  ariaDescribedby: string | undefined
  /** The label of the element, included in the accessible name of the input */
  label?: string
  /** The date-fns format of the input, e.g. dd/MM/yyyy */
  format?: string
  placeholder: string | undefined
  disabled: boolean | undefined
  className: string
  required: boolean | undefined
  onBlur: () => void
  onChange: (newDate: Date | undefined) => void
}) {
  const ref = React.useRef<HTMLDivElement>(null)
  const [isPickerOpen, openPicker, closePicker] = useBooleanState(false)

  const valueMemo = React.useMemo(() => {
    return value ? new Date(value) : null
  }, [value])

  const maxDateMemo = React.useMemo(
    () => (maxDate ? new Date(maxDate) : undefined),
    [maxDate],
  )
  const minDateMemo = React.useMemo(
    () => (minDate ? new Date(minDate) : undefined),
    [minDate],
  )
  // default used by mui to determine when the mobile picker is used
  // https://mui.com/x/react-date-pickers/date-picker/#available-components
  const desktopMediaQuery = '@media (pointer: fine)'

  const isDesktop = useMediaQuery(desktopMediaQuery)

  const openPickerOnMobile = React.useCallback(() => {
    if (!isDesktop) {
      openPicker()
    }
  }, [isDesktop, openPicker])

  return [
    {
      slots: {
        textField: Input,
      },
      /* eslint-disable react-hooks/refs */
      slotProps: {
        actionBar: {
          actions: [
            'clear',
            'today',
            'cancel',
            'accept',
          ] as PickersActionBarAction[],
        },
        popper: {
          container: ref.current,
          anchorEl: ref.current,
          modifiers: [
            {
              name: 'preventOverflow',
              options: {
                altAxis: false,
              },
            },
          ],
        } as Partial<PopperProps>,
        textField: {
          id,
          placeholder: placeholder,
          'aria-describedby': ariaDescribedby,
          // The format is part of the accessible name so that it is announced
          // when the input is focused. This is needed even when the input is
          // empty without a custom placeholder: the raw format mask exposed
          // as the value is read by some screen readers (e.g. Narrator) as
          // "millimetre" for `MM`/`mm`, so the spaced out description is
          // required.
          'aria-label': format
            ? [label, `format ${getFormatDescription(format)}`]
                .filter(Boolean)
                .join(', ')
            : undefined,
          'aria-required': required,
          onBlur,
          className: clsx('input ob-input', className),
          onClick: openPickerOnMobile,
        } as TextFieldProps,
      },
      /* eslint-enable react-hooks/refs */
      ref,
      open: isPickerOpen,
      onClose: () => {
        onBlur()
        closePicker()
      },
      onChange: (newDate: Date | null) => {
        if (!(newDate instanceof Date) || isNaN(newDate.valueOf())) {
          onChange(undefined)
        } else {
          onChange(newDate)
        }
      },
      maxDate: maxDateMemo,
      minDate: minDateMemo,
      value: valueMemo,
      disabled,
      desktopMediaQuery,
      enableAccessibleFieldDOMStructure: false,
    },
    openPicker,
  ] as const
}
