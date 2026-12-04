import { FormTypes } from '@oneblink/types'

const useElementAriaDescribedby = (
  id: string,
  element: FormTypes.FormElement,
) => {
  // Hints are rendered for every position (below the label or as a tooltip)
  return 'hint' in element && !!element.hint ? `${id}-hint` : undefined
}

export default useElementAriaDescribedby
