import * as React from 'react'
import clsx from 'clsx'
import { FormTypes } from '@oneblink/types'
import FormElementLabelContainer from '../components/renderer/FormElementLabelContainer'
import FormElementFile from './FormElementFile'
import useAttachments from '../hooks/attachments/useAttachments'
import {
  checkFileNameIsValid,
  checkFileNameExtensionIsValid,
} from '../services/form-validation/validators'
import { attachmentsService } from '../apps'
import { FormElementValueChangeHandler, IsDirtyProps } from '../types/form'
import { LookupNotificationContext } from '../hooks/useLookupNotification'
import useElementAriaDescribedby from '../hooks/useElementAriaDescribedby'
import MaterialIcon from '../components/MaterialIcon'
import FormElementValidationMessage from '../components/renderer/FormElementValidationMessage'
import { getElementLabelDOMId } from '../utils/elementDOMIds'

export function stringifyAttachments(
  value: attachmentsService.Attachment[] | undefined,
): string {
  if (value?.every((attachment) => !attachment.type)) {
    return JSON.stringify(value)
  }
  return ''
}

function FormElementFiles({
  id,
  element,
  readOnly,
  value,
  onChange,
  validationMessage,
  displayValidationMessage,
  isDirty,
  setIsDirty,
}: {
  id: string
  element: FormTypes.FilesElement
  readOnly: boolean
  value?: attachmentsService.Attachment[]
  onChange: FormElementValueChangeHandler<attachmentsService.Attachment[]>
  displayValidationMessage: boolean
  validationMessage: string | undefined
} & IsDirtyProps) {
  const ariaDescribedby = useElementAriaDescribedby(id, element)
  const addButtonDescriptionId = `${id}-add-description`
  const isRequired = !!element.minEntries
  const { addAttachments, removeAttachment, changeAttachment } = useAttachments(
    element,
    onChange,
    setIsDirty,
  )

  const inputRef = React.useRef<HTMLInputElement>(null)

  const handleAdd = React.useCallback(() => {
    if (!inputRef.current) return
    // RESET HTML FILE INPUT VALUE SO FILES PREVIOUSLY ADDED AND REMOVED ARE RECOGNISED
    inputRef.current.value = ''
    inputRef.current.click()
  }, [])

  const attachments = value || []

  const { isLookingUp } = React.useContext(LookupNotificationContext)
  const isDisplayingValidationMessage =
    (isDirty || displayValidationMessage) && !!validationMessage && !isLookingUp

  return (
    <div className="cypress-files-element">
      <FormElementLabelContainer
        className="ob-files"
        element={element}
        id={id}
        required={isRequired}
      >
        <input
          ref={inputRef}
          type="file"
          name={element.name}
          className="file-input ob-input"
          multiple={element.maxEntries !== 1}
          disabled={readOnly}
          onChange={(event) =>
            addAttachments(
              event.target.files ? Array.from(event.target.files) : [],
            )
          }
        />
        <div className="control cypress-files-control">
          <div className="columns is-multiline ob-columns-container">
            {attachments.map((attachment, index) => {
              return (
                <FormElementFile
                  key={attachment.type ? attachment._id : attachment.id}
                  element={element}
                  readOnly={readOnly}
                  onRemove={removeAttachment}
                  file={attachment}
                  onChange={changeAttachment}
                  disableUpload={
                    (!!element.maxEntries &&
                      attachments.length > element.maxEntries) ||
                    !checkFileNameIsValid(element, attachment.fileName) ||
                    !checkFileNameExtensionIsValid(element, attachment.fileName)
                  }
                  index={index}
                />
              )
            })}
            {!readOnly &&
              (!element.maxEntries ||
                attachments.length < element.maxEntries) && (
                <div className="column is-one-quarter-ob">
                  <button
                    type="button"
                    className="button ob-files__add-new-button"
                    id={id}
                    onClick={handleAdd}
                    aria-labelledby={getElementLabelDOMId(id)}
                    aria-describedby={clsx(
                      addButtonDescriptionId,
                      ariaDescribedby,
                    )}
                    onBlur={setIsDirty}
                  >
                    <MaterialIcon className="icon-x-large">add</MaterialIcon>
                  </button>
                  <span id={addButtonDescriptionId} hidden>
                    {isRequired
                      ? 'required, click to upload files'
                      : 'click to upload files'}
                  </span>
                </div>
              )}
          </div>
        </div>

        {isDisplayingValidationMessage && (
          <FormElementValidationMessage message={validationMessage} />
        )}
      </FormElementLabelContainer>
    </div>
  )
}

export default React.memo(FormElementFiles)
