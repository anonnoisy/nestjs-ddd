import { timingSafeEqual } from 'crypto';
import {
  basicAuth,
  getHeader,
  getString,
  requestJson,
} from './payment-gateway-http';
import {
  CancelPaymentInput,
  CreatePaymentInput,
  CreatePaymentResult,
  GetPaymentInput,
  GetPaymentResult,
  PaymentGateway,
  PaymentGatewayStatus,
  RefundPaymentInput,
  RefundPaymentResult,
  VerifiedPaymentWebhookEvent,
  VerifyPaymentWebhookInput,
} from './payment-gateway.types';

interface XenditPaymentGatewayOptions {
  baseUrl: string;
  secretKey: string;
  callbackToken?: string;
}

export class XenditPaymentGateway implements PaymentGateway {
  constructor(private readonly options: XenditPaymentGatewayOptions) {}

  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    const response = await requestJson({
      method: 'POST',
      url: `${this.options.baseUrl}/v2/invoices`,
      headers: this.headers(),
      body: {
        external_id: input.externalId,
        amount: input.amount,
        currency: input.currency,
        description: input.description,
        customer: input.customer
          ? {
              given_names: input.customer.name,
              email: input.customer.email,
              mobile_number: input.customer.phone,
            }
          : undefined,
        success_redirect_url: input.successRedirectUrl,
        failure_redirect_url: input.failureRedirectUrl,
        metadata: input.metadata,
      },
    });

    return {
      provider: 'xendit',
      providerReference:
        getString(response, 'id') ?? getString(response, 'external_id') ?? '',
      status: this.mapStatus(getString(response, 'status')),
      paymentUrl: getString(response, 'invoice_url'),
      raw: response,
    };
  }

  async getPayment(input: GetPaymentInput): Promise<GetPaymentResult> {
    const response = await requestJson({
      method: 'GET',
      url: `${this.options.baseUrl}/v2/invoices/${input.providerReference}`,
      headers: this.headers(),
    });

    return {
      provider: 'xendit',
      providerReference: getString(response, 'id') ?? input.providerReference,
      status: this.mapStatus(getString(response, 'status')),
      raw: response,
    };
  }

  async cancelPayment(input: CancelPaymentInput): Promise<void> {
    await requestJson({
      method: 'POST',
      url: `${this.options.baseUrl}/invoices/${input.providerReference}/expire`,
      headers: this.headers(),
    });
  }

  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentResult> {
    const response = await requestJson({
      method: 'POST',
      url: `${this.options.baseUrl}/refunds`,
      headers: this.headers(),
      body: {
        payment_id: input.providerReference,
        amount: input.amount,
        reason: input.reason,
      },
    });

    return {
      provider: 'xendit',
      providerReference: input.providerReference,
      refundReference: getString(response, 'id'),
      status: this.mapStatus(getString(response, 'status')),
      raw: response,
    };
  }

  verifyWebhook(
    input: VerifyPaymentWebhookInput,
  ): Promise<VerifiedPaymentWebhookEvent> {
    const callbackToken = getHeader(input.headers, 'x-callback-token');
    const verified = this.verifyCallbackToken(callbackToken);
    const status = this.mapStatus(getString(input.payload, 'status'));

    return Promise.resolve({
      provider: 'xendit',
      verified,
      eventType: getString(input.payload, 'event') ?? 'payment.updated',
      providerEventId: getString(input.payload, 'id'),
      providerReference:
        getString(input.payload, 'payment_id') ??
        getString(input.payload, 'id'),
      status,
      payload: input.payload,
    });
  }

  private headers(): Record<string, string> {
    return {
      Authorization: basicAuth(this.options.secretKey),
    };
  }

  private verifyCallbackToken(callbackToken: string | undefined): boolean {
    if (!this.options.callbackToken) {
      return true;
    }

    if (!callbackToken) {
      return false;
    }

    const expected = Buffer.from(this.options.callbackToken);
    const actual = Buffer.from(callbackToken);

    return (
      expected.length === actual.length && timingSafeEqual(expected, actual)
    );
  }

  private mapStatus(status: string | undefined): PaymentGatewayStatus {
    switch (status?.toUpperCase()) {
      case 'PAID':
      case 'SUCCEEDED':
      case 'SETTLED':
        return 'paid';
      case 'PENDING':
        return 'pending';
      case 'EXPIRED':
        return 'expired';
      case 'FAILED':
        return 'failed';
      case 'CANCELLED':
        return 'cancelled';
      case 'REFUNDED':
        return 'refunded';
      default:
        return 'unknown';
    }
  }
}
