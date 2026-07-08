import { PushNotificationService } from './push-notification.service';
import { PushNotificationSender } from './push-notification.types';

describe('PushNotificationService', () => {
  it('delegates device sends to the configured sender', async () => {
    const sendToDevice = jest.fn().mockResolvedValue({
      provider: 'fcm',
      messageId: 'message-1',
    });
    const sender = {
      sendToDevice,
      sendToDevices: jest.fn(),
      sendToTopic: jest.fn(),
    } as PushNotificationSender;
    const service = new PushNotificationService(sender);

    await expect(
      service.sendToDevice({
        token: 'device-token',
        title: 'Task assigned',
        data: {
          type: 'TASK.ASSIGNED',
        },
      }),
    ).resolves.toEqual({
      provider: 'fcm',
      messageId: 'message-1',
    });
    expect(sendToDevice).toHaveBeenCalledWith({
      token: 'device-token',
      title: 'Task assigned',
      data: {
        type: 'TASK.ASSIGNED',
      },
    });
  });
});
