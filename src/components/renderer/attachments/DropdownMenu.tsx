import * as React from 'react'
import clsx from 'clsx'
import useBooleanState from '../../../hooks/useBooleanState'
import useClickOutsideElement from '../../../hooks/useClickOutsideElement'
import MaterialIcon from '../../MaterialIcon'

interface Props {
  readOnly: boolean
  fileName: string
  /** If set to `undefined`, the remove button will be hidden */
  onRemove: (() => void) | undefined
  onDownload?: () => void
  onRetry?: () => void
  attachmentUrl: string | null | undefined
  onAnnotate?: () => void
  onCrop?: () => void
}

const DropdownMenu = ({
  readOnly,
  fileName,
  onRemove,
  onDownload,
  onRetry,
  attachmentUrl,
  onAnnotate,
  onCrop,
}: Props) => {
  const dropDownRef = React.useRef(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)
  const menuId = React.useId()
  const [isShowingMore, showMore, hideMore] = useBooleanState(false)

  useClickOutsideElement(
    dropDownRef,
    React.useCallback(() => {
      if (isShowingMore) {
        hideMore()
      }
    }, [hideMore, isShowingMore]),
  )

  // Hiding the focused menu item would otherwise drop focus to the document
  const hideMoreAndFocusTrigger = () => {
    hideMore()
    triggerRef.current?.focus()
  }

  // Anchors without an href are not focusable or keyboard activatable
  const getMenuItemProps = (onSelect: () => void) => {
    const handleSelect = () => {
      hideMoreAndFocusTrigger()
      onSelect()
    }
    return {
      role: 'menuitem',
      tabIndex: 0,
      onClick: handleSelect,
      onKeyDown: (event: React.KeyboardEvent<HTMLAnchorElement>) => {
        if (event.key === 'Enter') {
          event.preventDefault()
          handleSelect()
        } else if (event.key === ' ') {
          event.preventDefault()
        }
      },
      // Selecting on Space keydown moves focus to the trigger, which Firefox
      // then clicks on keyup and reopens the menu
      onKeyUp: (event: React.KeyboardEvent<HTMLAnchorElement>) => {
        if (event.key === ' ') {
          event.preventDefault()
          handleSelect()
        }
      },
    }
  }

  return (
    <div
      className={clsx('dropdown is-right ob-files__menu', {
        'is-active': isShowingMore,
      })}
      ref={dropDownRef}
      onBlur={(event) => {
        // relatedTarget is null when clicking elements Safari does not focus
        // (e.g. the "Open" link); clicks outside are handled by useClickOutsideElement
        if (
          isShowingMore &&
          event.relatedTarget &&
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          hideMore()
        }
      }}
      onKeyDown={(event) => {
        if (isShowingMore && event.key === 'Escape') {
          event.preventDefault()
          hideMoreAndFocusTrigger()
        }
      }}
    >
      <div className="dropdown-trigger">
        <button
          ref={triggerRef}
          type="button"
          className="button ob-files__menu-button cypress-file-menu-button"
          aria-label={`More options for ${fileName}`}
          aria-haspopup="true"
          aria-expanded={isShowingMore}
          aria-controls={menuId}
          onClick={isShowingMore ? hideMore : showMore}
        >
          <MaterialIcon className="ob-files__menu-icon">more_vert</MaterialIcon>
        </button>
      </div>
      <div className="dropdown-menu" id={menuId} role="menu">
        <div className="dropdown-content">
          {onRetry && (
            <a
              className="dropdown-item cypress-file-retry-button"
              {...getMenuItemProps(onRetry)}
            >
              Retry
            </a>
          )}
          {onDownload && (
            <a
              className="dropdown-item cypress-file-download-button"
              {...getMenuItemProps(onDownload)}
            >
              Download
            </a>
          )}
          {attachmentUrl && (
            <a
              href={attachmentUrl}
              target="_blank"
              rel="noreferrer"
              className="dropdown-item cypress-file-open-button"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
              onClick={hideMoreAndFocusTrigger}
              role="menuitem"
            >
              <span>Open</span>
              <MaterialIcon className="icon-small">open_in_new</MaterialIcon>
            </a>
          )}
          {onRemove && !readOnly && (
            <a
              className="dropdown-item cypress-file-remove-button"
              {...getMenuItemProps(onRemove)}
            >
              Remove
            </a>
          )}
          {onAnnotate && !readOnly && (
            <a
              className="dropdown-item cypress-file-annotate-button"
              {...getMenuItemProps(onAnnotate)}
            >
              Annotate
            </a>
          )}
          {onCrop && !readOnly && (
            <a
              className="dropdown-item cypress-file-crop-button"
              {...getMenuItemProps(onCrop)}
            >
              Crop
            </a>
          )}
        </div>
      </div>
    </div>
  )
}

export default React.memo<Props>(DropdownMenu)
