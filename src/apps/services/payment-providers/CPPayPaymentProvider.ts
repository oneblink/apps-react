import { SubmissionEventTypes } from '@oneblink/types'
import { PaymentProvider } from '../../types/payments'
import { FormSubmissionResult } from '../../types/submissions'
import OneBlinkAppsError from '../errors/oneBlinkAppsError'
import {
  acknowledgeCPPayTransaction,
  verifyPaymentTransaction,
} from '../api/payment'
import { components } from '@oneblink/types/typescript/cp-pay/swagger.v2'
import {
  generateAmountReceiptItem,
  generateCreditCardMaskReceiptItem,
  generateSubmissionIdReceiptItem,
  prepareReceiptItems,
} from './receipt-items'

class CPPayPaymentProvider implements PaymentProvider<SubmissionEventTypes.CPPaySubmissionEvent> {
  constructor(
    paymentSubmissionEvent: SubmissionEventTypes.CPPaySubmissionEvent,
    formSubmissionResult: FormSubmissionResult,
  ) {
    this.paymentSubmissionEvent = paymentSubmissionEvent
    this.formSubmissionResult = formSubmissionResult
  }

  paymentSubmissionEvent: SubmissionEventTypes.CPPaySubmissionEvent
  formSubmissionResult: FormSubmissionResult

  async verifyPaymentTransaction(query: Record<string, unknown>) {
    const { formSubmissionPaymentId } = query
    if (typeof formSubmissionPaymentId !== 'string') {
      throw new OneBlinkAppsError(
        'Transactions can not be verified unless navigating here directly after a payment.',
      )
    }

    const transaction = await verifyPaymentTransaction<
      components['schemas']['TransactionDetailsViewModelResponseEnvelope']
    >(
      `/v2/forms/${this.formSubmissionResult.definition.id}/cp-pay-verification`,
      {
        formSubmissionPaymentId,
      },
    )
    if (
      this.formSubmissionResult.submissionId !==
      transaction.result?.externalReferenceId
    ) {
      throw new OneBlinkAppsError(
        'It looks like you are attempting to view a receipt for the incorrect payment.',
      )
    }

    // Asynchronously acknowledge receipt
    acknowledgeCPPayTransaction(this.formSubmissionResult.definition.id, {
      formSubmissionPaymentId,
    }).catch((error) => {
      console.warn(
        'Error while attempting to acknowledge CP Pay transaction',
        error,
      )
    })

    return {
      receiptItems: prepareReceiptItems([
        generateSubmissionIdReceiptItem(this.formSubmissionResult.submissionId),
        {
          className: 'ob-payment-receipt__transaction-id',
          valueClassName: 'cypress-payment-receipt-transaction-id',
          icon: 'shopping_cart',
          label: 'Transaction Id',
          value: transaction.result?.id || '',
          allowCopyToClipboard: true,
        },
        generateCreditCardMaskReceiptItem(
          transaction.result?.lastFour
            ? `xxxx xxxx xxxx ${transaction.result.lastFour}`
            : null,
        ),
        generateAmountReceiptItem(transaction.result?.amount),
      ]),
      transaction: {
        isSuccess: transaction.result?.responseType === 'Success',
        errorMessage: transaction.result?.errorCode,
      },
      submissionResult: this.formSubmissionResult,
    }
  }
}

export default CPPayPaymentProvider
