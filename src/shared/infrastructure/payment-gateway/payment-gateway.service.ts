import { Inject, Injectable } from '@nestjs/common';
import { PAYMENT_GATEWAY } from './payment-gateway.tokens';
import type {
  CancelPaymentInput,
  CreatePaymentInput,
  GetPaymentInput,
  PaymentGateway,
  RefundPaymentInput,
  VerifyPaymentWebhookInput,
} from './payment-gateway.types';

@Injectable()
export class PaymentGatewayService {
  constructor(
    @Inject(PAYMENT_GATEWAY)
    private readonly paymentGateway: PaymentGateway,
  ) {}

  createPayment(input: CreatePaymentInput) {
    return this.paymentGateway.createPayment(input);
  }

  getPayment(input: GetPaymentInput) {
    return this.paymentGateway.getPayment(input);
  }

  cancelPayment(input: CancelPaymentInput) {
    return this.paymentGateway.cancelPayment(input);
  }

  refundPayment(input: RefundPaymentInput) {
    return this.paymentGateway.refundPayment(input);
  }

  verifyWebhook(input: VerifyPaymentWebhookInput) {
    return this.paymentGateway.verifyWebhook(input);
  }
}
