import { Provider } from '@nestjs/common';
import { S3Client, S3ClientConfig } from '@aws-sdk/client-s3';
import { ConfigService } from '../config/config.service';
import { S3_CLIENT } from './object-storage.tokens';
import { ObjectStorageClient } from './object-storage.types';

export const objectStorageProvider: Provider = {
  provide: S3_CLIENT,
  inject: [ConfigService],
  useFactory: (config: ConfigService): ObjectStorageClient => {
    const accessKeyId = config.s3AccessKeyId;
    const secretAccessKey = config.s3SecretAccessKey;
    const clientConfig: S3ClientConfig = {
      endpoint: config.s3Endpoint,
      region: config.s3Region,
      forcePathStyle: config.s3ForcePathStyle,
      credentials:
        accessKeyId && secretAccessKey
          ? {
              accessKeyId,
              secretAccessKey,
            }
          : undefined,
    };

    return new S3Client(clientConfig);
  },
};
