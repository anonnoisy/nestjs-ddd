import {
  PushBatchSendResult,
  PushNotificationSender,
  PushSendResult,
  SendPushToDeviceInput,
  SendPushToDevicesInput,
  SendPushToTopicInput,
} from './push-notification.types';

export class NoopPushNotificationSender implements PushNotificationSender {
  sendToDevice(_input: SendPushToDeviceInput): Promise<PushSendResult> {
    void _input;

    return Promise.resolve({
      provider: 'none',
      skipped: true,
    });
  }

  sendToDevices(input: SendPushToDevicesInput): Promise<PushBatchSendResult> {
    return Promise.resolve({
      provider: 'none',
      successCount: 0,
      failureCount: 0,
      responses: input.tokens.map(() => ({
        provider: 'none',
        skipped: true,
      })),
      skipped: true,
    });
  }

  sendToTopic(_input: SendPushToTopicInput): Promise<PushSendResult> {
    void _input;

    return Promise.resolve({
      provider: 'none',
      skipped: true,
    });
  }
}
