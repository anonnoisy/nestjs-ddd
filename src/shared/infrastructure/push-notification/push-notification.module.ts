import { Global, Module } from '@nestjs/common';
import { pushNotificationSenderProvider } from './push-notification.provider';
import { PushNotificationService } from './push-notification.service';
import { PUSH_NOTIFICATION_SENDER } from './push-notification.tokens';

@Global()
@Module({
  providers: [pushNotificationSenderProvider, PushNotificationService],
  exports: [PUSH_NOTIFICATION_SENDER, PushNotificationService],
})
export class PushNotificationModule {}
