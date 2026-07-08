import { Provider } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { FirebasePushNotificationSender } from './firebase-push-notification.sender';
import { NoopPushNotificationSender } from './noop-push-notification.sender';
import { PUSH_NOTIFICATION_SENDER } from './push-notification.tokens';
import type { PushNotificationSender } from './push-notification.types';

export const pushNotificationSenderProvider: Provider = {
  provide: PUSH_NOTIFICATION_SENDER,
  inject: [ConfigService],
  useFactory: (config: ConfigService): PushNotificationSender => {
    if (config.pushNotificationProvider === 'none') {
      return new NoopPushNotificationSender();
    }

    return new FirebasePushNotificationSender({
      projectId: config.firebaseProjectId,
      clientEmail: config.firebaseClientEmail,
      privateKey: config.firebasePrivateKey,
    });
  },
};
