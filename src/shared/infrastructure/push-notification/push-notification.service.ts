import { Inject, Injectable } from '@nestjs/common';
import { PUSH_NOTIFICATION_SENDER } from './push-notification.tokens';
import type {
  PushNotificationSender,
  SendPushToDeviceInput,
  SendPushToDevicesInput,
  SendPushToTopicInput,
} from './push-notification.types';

@Injectable()
export class PushNotificationService {
  constructor(
    @Inject(PUSH_NOTIFICATION_SENDER)
    private readonly sender: PushNotificationSender,
  ) {}

  sendToDevice(input: SendPushToDeviceInput) {
    return this.sender.sendToDevice(input);
  }

  sendToDevices(input: SendPushToDevicesInput) {
    return this.sender.sendToDevices(input);
  }

  sendToTopic(input: SendPushToTopicInput) {
    return this.sender.sendToTopic(input);
  }
}
