import {
  DeleteObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
} from '@aws-sdk/client-s3';
import { ConfigService } from '../config/config.service';
import { ObjectStorageService } from './object-storage.service';
import { ObjectStorageClient } from './object-storage.types';

describe('ObjectStorageService', () => {
  const send = jest.fn();
  const client = { send } as unknown as jest.Mocked<ObjectStorageClient>;
  const config = {
    s3Bucket: 'wms-test',
    s3RootDir: 'wms',
  } as ConfigService;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('puts an object into the configured bucket', async () => {
    const service = new ObjectStorageService(client, config);

    await service.putObject({
      key: 'users/avatar.png',
      body: 'file-content',
      contentType: 'image/png',
    });

    expect(send).toHaveBeenCalledWith(expect.any(PutObjectCommand));
  });

  it('prefixes object keys with the configured root dir', () => {
    const service = new ObjectStorageService(client, config);

    const command = service.createGetObjectCommand('/users/avatar.png');

    expect(command.input).toMatchObject({
      Bucket: 'wms-test',
      Key: 'wms/users/avatar.png',
    });
  });

  it('deletes an object from the configured bucket', async () => {
    const service = new ObjectStorageService(client, config);

    await service.deleteObject('users/avatar.png');

    expect(send).toHaveBeenCalledWith(expect.any(DeleteObjectCommand));
  });

  it('checks whether an object exists', async () => {
    send.mockResolvedValueOnce({});
    const service = new ObjectStorageService(client, config);

    const exists = await service.objectExists('users/avatar.png');

    expect(exists).toBe(true);
    expect(send).toHaveBeenCalledWith(expect.any(HeadObjectCommand));
  });

  it('returns false when head object fails', async () => {
    send.mockRejectedValueOnce(new Error('not found'));
    const service = new ObjectStorageService(client, config);

    const exists = await service.objectExists('users/avatar.png');

    expect(exists).toBe(false);
  });
});
