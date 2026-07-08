import { Global, Module } from '@nestjs/common';
import { objectStorageProvider } from './object-storage.provider';
import { ObjectStorageService } from './object-storage.service';
import { S3_CLIENT } from './object-storage.tokens';

@Global()
@Module({
  providers: [objectStorageProvider, ObjectStorageService],
  exports: [S3_CLIENT, ObjectStorageService],
})
export class ObjectStorageModule {}
