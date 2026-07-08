export type PushNotificationProvider = 'fcm' | 'none';

export type PushNotificationPlatform = 'android' | 'ios' | 'web';

export interface PushNotificationContent {
  title?: string;
  body?: string;
  imageUrl?: string;
  data?: Record<string, string>;
}

export interface SendPushToDeviceInput extends PushNotificationContent {
  token: string;
}

export interface SendPushToDevicesInput extends PushNotificationContent {
  tokens: string[];
}

export interface SendPushToTopicInput extends PushNotificationContent {
  topic: string;
}

export interface PushSendResult {
  provider: PushNotificationProvider;
  messageId?: string;
  skipped?: boolean;
}

export interface PushBatchSendResult {
  provider: PushNotificationProvider;
  successCount: number;
  failureCount: number;
  responses: PushSendResult[];
  skipped?: boolean;
}

export interface PushNotificationSender {
  sendToDevice(input: SendPushToDeviceInput): Promise<PushSendResult>;
  sendToDevices(input: SendPushToDevicesInput): Promise<PushBatchSendResult>;
  sendToTopic(input: SendPushToTopicInput): Promise<PushSendResult>;
}
