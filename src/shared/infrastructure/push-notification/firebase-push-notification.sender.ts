import { cert, getApps, initializeApp } from 'firebase-admin/app';
import {
  BaseMessage,
  getMessaging,
  Messaging,
  MulticastMessage,
  TokenMessage,
  TopicMessage,
} from 'firebase-admin/messaging';
import {
  PushBatchSendResult,
  PushNotificationContent,
  PushNotificationSender,
  SendPushToDeviceInput,
  SendPushToDevicesInput,
  SendPushToTopicInput,
} from './push-notification.types';

interface FirebasePushNotificationSenderOptions {
  projectId: string;
  clientEmail: string;
  privateKey: string;
}

export class FirebasePushNotificationSender implements PushNotificationSender {
  private readonly messaging: Messaging;

  constructor(options: FirebasePushNotificationSenderOptions) {
    const app =
      getApps().find((currentApp) => currentApp.name === options.projectId) ??
      initializeApp(
        {
          credential: cert({
            projectId: options.projectId,
            clientEmail: options.clientEmail,
            privateKey: options.privateKey,
          }),
          projectId: options.projectId,
        },
        options.projectId,
      );

    this.messaging = getMessaging(app);
  }

  async sendToDevice(input: SendPushToDeviceInput) {
    const messageId = await this.messaging.send({
      ...this.createMessagePayload(input),
      token: input.token,
    });

    return {
      provider: 'fcm' as const,
      messageId,
    };
  }

  async sendToDevices(
    input: SendPushToDevicesInput,
  ): Promise<PushBatchSendResult> {
    if (input.tokens.length === 0) {
      return {
        provider: 'fcm',
        successCount: 0,
        failureCount: 0,
        responses: [],
      };
    }

    const response = await this.messaging.sendEachForMulticast({
      ...this.createMulticastMessagePayload(input),
      tokens: input.tokens,
    });

    return {
      provider: 'fcm',
      successCount: response.successCount,
      failureCount: response.failureCount,
      responses: response.responses.map((sendResponse) => ({
        provider: 'fcm',
        messageId: sendResponse.messageId,
      })),
    };
  }

  async sendToTopic(input: SendPushToTopicInput) {
    const messageId = await this.messaging.send({
      ...this.createMessagePayload(input),
      topic: input.topic,
    });

    return {
      provider: 'fcm' as const,
      messageId,
    };
  }

  private createMessagePayload(
    content: PushNotificationContent,
  ): Omit<TokenMessage | TopicMessage, 'token' | 'topic'> {
    return this.createBasePayload(content);
  }

  private createMulticastMessagePayload(
    content: PushNotificationContent,
  ): Omit<MulticastMessage, 'tokens'> {
    return this.createBasePayload(content);
  }

  private createBasePayload(content: PushNotificationContent): BaseMessage {
    return {
      notification:
        content.title || content.body || content.imageUrl
          ? {
              title: content.title,
              body: content.body,
              imageUrl: content.imageUrl,
            }
          : undefined,
      data: content.data,
    };
  }
}
