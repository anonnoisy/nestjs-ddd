import { Provider } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { MidtransPaymentGateway } from './midtrans-payment-gateway';
import { NoopPaymentGateway } from './noop-payment-gateway';
import { PAYMENT_GATEWAY } from './payment-gateway.tokens';
import type { PaymentGateway } from './payment-gateway.types';
import { XenditPaymentGateway } from './xendit-payment-gateway';

export const paymentGatewayProvider: Provider = {
  provide: PAYMENT_GATEWAY,
  inject: [ConfigService],
  useFactory: (config: ConfigService): PaymentGateway => {
    switch (config.paymentGatewayProvider) {
      case 'xendit':
        return new XenditPaymentGateway({
          baseUrl: config.xenditBaseUrl,
          secretKey: config.xenditSecretKey,
          callbackToken: config.xenditCallbackToken,
        });
      case 'midtrans':
        return new MidtransPaymentGateway({
          coreApiBaseUrl: config.midtransCoreApiBaseUrl,
          snapBaseUrl: config.midtransSnapBaseUrl,
          serverKey: config.midtransServerKey,
        });
      case 'none':
        return new NoopPaymentGateway();
    }
  },
};
