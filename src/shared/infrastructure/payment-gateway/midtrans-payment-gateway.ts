import { createHash, timingSafeEqual } from 'crypto';
import {
  basicAuth,
  getNumber,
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

interface MidtransPaymentGatewayOptions {
  coreApiBaseUrl: string;
  snapBaseUrl: string;
  serverKey: string;
}

export class MidtransPaymentGateway implements PaymentGateway {
  constructor(private readonly options: MidtransPaymentGatewayOptions) {}

  async createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult> {
    const response = await requestJson({
      method: 'POST',
      url: `${this.options.snapBaseUrl}/snap/v1/transactions`,
      headers: this.headers(),
      body: {
        transaction_details: {
          order_id: input.externalId,
          gross_amount: input.amount,
        },
        customer_details: input.customer
          ? {
              first_name: input.customer.name,
              email: input.customer.email,
              phone: input.customer.phone,
            }
          : undefined,
        callbacks: {
          finish: input.successRedirectUrl,
          error: input.failureRedirectUrl,
        },
        custom_field1: input.currency,
        custom_field2: input.description,
        metadata: input.metadata,
      },
    });

    return {
      provider: 'midtrans',
      providerReference: input.externalId,
      status: 'pending',
      paymentUrl: getString(response, 'redirect_url'),
      raw: response,
    };
  }

  async getPayment(input: GetPaymentInput): Promise<GetPaymentResult> {
    const response = await requestJson({
      method: 'GET',
      url: `${this.options.coreApiBaseUrl}/v2/${input.providerReference}/status`,
      headers: this.headers(),
    });

    return {
      provider: 'midtrans',
      providerReference:
        getString(response, 'order_id') ?? input.providerReference,
      status: this.mapStatus(getString(response, 'transaction_status')),
      raw: response,
    };
  }

  async cancelPayment(input: CancelPaymentInput): Promise<void> {
    await requestJson({
      method: 'POST',
      url: `${this.options.coreApiBaseUrl}/v2/${input.providerReference}/cancel`,
      headers: this.headers(),
    });
  }

  async refundPayment(input: RefundPaymentInput): Promise<RefundPaymentResult> {
    const response = await requestJson({
      method: 'POST',
      url: `${this.options.coreApiBaseUrl}/v2/${input.providerReference}/refund`,
      headers: this.headers(),
      body: {
        refund_key: `${input.providerReference}-refund`,
        amount: input.amount,
        reason: input.reason,
      },
    });

    return {
      provider: 'midtrans',
      providerReference: input.providerReference,
      refundReference: getString(response, 'refund_key'),
      status: this.mapStatus(getString(response, 'transaction_status')),
      raw: response,
    };
  }

  verifyWebhook(
    input: VerifyPaymentWebhookInput,
  ): Promise<VerifiedPaymentWebhookEvent> {
    const status = this.mapStatus(
      getString(input.payload, 'transaction_status'),
    );

    return Promise.resolve({
      provider: 'midtrans',
      verified: this.verifySignature(input.payload),
      eventType: getString(input.payload, 'transaction_status') ?? 'unknown',
      providerEventId: getString(input.payload, 'transaction_id'),
      providerReference: getString(input.payload, 'order_id'),
      status,
      payload: input.payload,
    });
  }

  private headers(): Record<string, string> {
    return {
      Authorization: basicAuth(this.options.serverKey),
    };
  }

  private verifySignature(payload: Record<string, unknown>): boolean {
    const signatureKey = getString(payload, 'signature_key');
    const orderId = getString(payload, 'order_id');
    const statusCode = getString(payload, 'status_code');
    const grossAmount =
      getString(payload, 'gross_amount') ??
      getNumber(payload, 'gross_amount')?.toString();

    if (!signatureKey || !orderId || !statusCode || !grossAmount) {
      return false;
    }

    const expectedSignature = createHash('sha512')
      .update(`${orderId}${statusCode}${grossAmount}${this.options.serverKey}`)
      .digest('hex');
    const expected = Buffer.from(expectedSignature);
    const actual = Buffer.from(signatureKey);

    return (
      expected.length === actual.length && timingSafeEqual(expected, actual)
    );
  }

  private mapStatus(status: string | undefined): PaymentGatewayStatus {
    switch (status) {
      case 'capture':
      case 'settlement':
        return 'paid';
      case 'pending':
        return 'pending';
      case 'deny':
      case 'failure':
        return 'failed';
      case 'cancel':
        return 'cancelled';
      case 'expire':
        return 'expired';
      case 'refund':
      case 'partial_refund':
        return 'refunded';
      default:
        return 'unknown';
    }
  }
}
