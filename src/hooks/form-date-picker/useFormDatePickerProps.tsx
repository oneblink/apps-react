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

function getFormatDescriptionId(id: string) {
  return `${id}-format`
}

/**
 * Visually hidden text describing the expected format of the picker input. It
 * is referenced by the input using `aria-describedby`.
 */
export const PickerFormatDescription = React.memo(
  function PickerFormatDescription({
    id,
    format,
  }: {
    id: string
    format: string
  }) {
    return (
      <span id={getFormatDescriptionId(id)} className="is-sr-only">
        Format {getFormatDescription(format)}
      </span>
    )
  },
)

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

  const hasValidValue = !!valueMemo && !isNaN(valueMemo.valueOf())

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
          // While the input is empty and no custom placeholder is set, the
          // field falls back to the format (e.g. DD/MM/YYYY) as its own text,
          // so the description is skipped to avoid announcing the format
          // twice. A custom placeholder replaces that text, so the
          // description is needed to announce the format.
          'aria-describedby':
            [
              ariaDescribedby,
              hasValidValue || placeholder !== undefined
                ? getFormatDescriptionId(id)
                : undefined,
            ]
              .filter(Boolean)
              .join(' ') || undefined,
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
