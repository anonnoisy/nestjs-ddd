export type PaymentGatewayProvider = 'midtrans' | 'none' | 'xendit';

export type PaymentGatewayStatus =
  | 'pending'
  | 'paid'
  | 'failed'
  | 'cancelled'
  | 'expired'
  | 'refunded'
  | 'unknown';

export interface PaymentGatewayCustomer {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
}

export interface CreatePaymentInput {
  externalId: string;
  amount: number;
  currency: string;
  description?: string;
  customer?: PaymentGatewayCustomer;
  expiresAt?: Date;
  successRedirectUrl?: string;
  failureRedirectUrl?: string;
  metadata?: Record<string, unknown>;
}

export interface CreatePaymentResult {
  provider: PaymentGatewayProvider;
  providerReference: string;
  status: PaymentGatewayStatus;
  paymentUrl?: string;
  raw: Record<string, unknown>;
}

export interface GetPaymentInput {
  providerReference: string;
}

export interface GetPaymentResult {
  provider: PaymentGatewayProvider;
  providerReference: string;
  status: PaymentGatewayStatus;
  raw: Record<string, unknown>;
}

export interface CancelPaymentInput {
  providerReference: string;
}

export interface RefundPaymentInput {
  providerReference: string;
  amount?: number;
  reason?: string;
}

export interface RefundPaymentResult {
  provider: PaymentGatewayProvider;
  providerReference: string;
  refundReference?: string;
  status: PaymentGatewayStatus;
  raw: Record<string, unknown>;
}

export interface VerifyPaymentWebhookInput {
  headers: Record<string, string | string[] | undefined>;
  payload: Record<string, unknown>;
}

export interface VerifiedPaymentWebhookEvent {
  provider: PaymentGatewayProvider;
  verified: boolean;
  eventType: string;
  providerEventId?: string;
  providerReference?: string;
  status: PaymentGatewayStatus;
  payload: Record<string, unknown>;
}

export interface PaymentGateway {
  createPayment(input: CreatePaymentInput): Promise<CreatePaymentResult>;
  getPayment(input: GetPaymentInput): Promise<GetPaymentResult>;
  cancelPayment(input: CancelPaymentInput): Promise<void>;
  refundPayment(input: RefundPaymentInput): Promise<RefundPaymentResult>;
  verifyWebhook(
    input: VerifyPaymentWebhookInput,
  ): Promise<VerifiedPaymentWebhookEvent>;
}
