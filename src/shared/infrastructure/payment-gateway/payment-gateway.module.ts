import { Global, Module } from '@nestjs/common';
import { paymentGatewayProvider } from './payment-gateway.provider';
import { PaymentGatewayService } from './payment-gateway.service';
import { PAYMENT_GATEWAY } from './payment-gateway.tokens';

@Global()
@Module({
  providers: [paymentGatewayProvider, PaymentGatewayService],
  exports: [PAYMENT_GATEWAY, PaymentGatewayService],
})
export class PaymentGatewayModule {}
