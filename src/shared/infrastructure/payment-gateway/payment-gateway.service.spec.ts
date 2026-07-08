import { PaymentGatewayService } from './payment-gateway.service';
import { PaymentGateway } from './payment-gateway.types';

describe('PaymentGatewayService', () => {
  it('delegates payment creation to the configured gateway', async () => {
    const createPayment = jest.fn().mockResolvedValue({
      provider: 'xendit',
      providerReference: 'inv-1',
      status: 'pending',
      paymentUrl: 'https://checkout.example.test/inv-1',
      raw: {},
    });
    const gateway = {
      createPayment,
      getPayment: jest.fn(),
      cancelPayment: jest.fn(),
      refundPayment: jest.fn(),
      verifyWebhook: jest.fn(),
    } as PaymentGateway;
    const service = new PaymentGatewayService(gateway);

    await expect(
      service.createPayment({
        externalId: 'INV-001',
        amount: 100000,
        currency: 'IDR',
      }),
    ).resolves.toEqual({
      provider: 'xendit',
      providerReference: 'inv-1',
      status: 'pending',
      paymentUrl: 'https://checkout.example.test/inv-1',
      raw: {},
    });
    expect(createPayment).toHaveBeenCalledWith({
      externalId: 'INV-001',
      amount: 100000,
      currency: 'IDR',
    });
  });
});
