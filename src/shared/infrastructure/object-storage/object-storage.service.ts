import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '../config/config.service';
import { S3_CLIENT } from './object-storage.tokens';
import { ObjectStorageClient } from './object-storage.types';

interface PutObjectInput {
  key: string;
  body: Buffer | Uint8Array | string;
  contentType?: string;
  metadata?: Record<string, string>;
}

interface PresignedUrlInput {
  key: string;
  expiresInSeconds?: number;
  contentType?: string;
}

@Injectable()
export class ObjectStorageService {
  constructor(
    @Inject(S3_CLIENT) private readonly client: ObjectStorageClient,
    private readonly config: ConfigService,
  ) {}

  async putObject(input: PutObjectInput): Promise<void> {
    await this.client.send(
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: this.resolveKey(input.key),
        Body: input.body,
        ContentType: input.contentType,
        Metadata: input.metadata,
      }),
    );
  }

  async deleteObject(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({
        Bucket: this.bucket,
        Key: this.resolveKey(key),
      }),
    );
  }

  async objectExists(key: string): Promise<boolean> {
    try {
      await this.client.send(
        new HeadObjectCommand({
          Bucket: this.bucket,
          Key: this.resolveKey(key),
        }),
      );

      return true;
    } catch {
      return false;
    }
  }

  createGetObjectCommand(key: string): GetObjectCommand {
    return new GetObjectCommand({
      Bucket: this.bucket,
      Key: this.resolveKey(key),
    });
  }

  async createPresignedGetUrl(input: PresignedUrlInput): Promise<string> {
    return getSignedUrl(this.client, this.createGetObjectCommand(input.key), {
      expiresIn: input.expiresInSeconds ?? 900,
    });
  }

  async createPresignedPutUrl(input: PresignedUrlInput): Promise<string> {
    return getSignedUrl(
      this.client,
      new PutObjectCommand({
        Bucket: this.bucket,
        Key: this.resolveKey(input.key),
        ContentType: input.contentType,
      }),
      {
        expiresIn: input.expiresInSeconds ?? 900,
      },
    );
  }

  private get bucket(): string {
    const bucket = this.config.s3Bucket;

    if (!bucket) {
      throw new Error('S3_BUCKET is required');
    }

    return bucket;
  }

  private resolveKey(key: string): string {
    const normalizedKey = key.replace(/^\/+/, '');
    const rootDir = this.config.s3RootDir.replace(/^\/+|\/+$/g, '');

    if (!rootDir) {
      return normalizedKey;
    }

    return `${rootDir}/${normalizedKey}`;
  }
}
