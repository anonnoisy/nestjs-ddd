import {
  CancelPaymentInput,
  CreatePaymentInput,
  CreatePaymentResult,
  GetPaymentInput,
  GetPaymentResult,
  PaymentGateway,
  RefundPaymentInput,
  RefundPaymentResult,
  VerifiedPaymentWebhookEvent,
  VerifyPaymentWebhookInput,
} from './payment-gateway.types';

export class NoopPaymentGateway implements PaymentGateway {
  createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    return Promise.resolve({
      provider: 'none',
      providerReference: input.externalId,
      status: 'pending',
      raw: {
        skipped: true,
      },
    });
  }

  getPayment(input: GetPaymentInput): Promise<GetPaymentResult> {
    return Promise.resolve({
      provider: 'none',
      providerReference: input.providerReference,
      status: 'unknown',
      raw: {
        skipped: true,
      },
    });
  }

  cancelPayment(_input: CancelPaymentInput): Promise<void> {
    void _input;

    return Promise.resolve();
  }

  refundPayment(input: RefundPaymentInput): Promise<RefundPaymentResult> {
    return Promise.resolve({
      provider: 'none',
      providerReference: input.providerReference,
      status: 'refunded',
      raw: {
        skipped: true,
      },
    });
  }

  verifyWebhook(
    input: VerifyPaymentWebhookInput,
  ): Promise<VerifiedPaymentWebhookEvent> {
    return Promise.resolve({
      provider: 'none',
      verified: true,
      eventType: 'noop',
      status: 'unknown',
      payload: input.payload,
    });
  }
}
