import { Module, Provider } from '@nestjs/common';
import { APP_FILTER } from '@nestjs/core';
import { AppController } from './app.controller';
import { BillingModule } from './modules/billing/billing.module';
import { CatalogModule } from './modules/catalog/catalog.module';
import { IdentityModule } from './modules/identity/identity.module';
import { InboundModule } from './modules/inbound/inbound.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { OutboundModule } from './modules/outbound/outbound.module';
import { WarehouseModule } from './modules/warehouse/warehouse.module';
import { ConfigModule } from './shared/infrastructure/config/config.module';
import { DatabaseModule } from './shared/infrastructure/database/database.module';
import { RedisModule } from './shared/infrastructure/redis/redis.module';
import { ObjectStorageModule } from './shared/infrastructure/object-storage/object-storage.module';
import { MailModule } from './shared/infrastructure/mail/mail.module';
import { PaymentGatewayModule } from './shared/infrastructure/payment-gateway/payment-gateway.module';
import { PushNotificationModule } from './shared/infrastructure/push-notification/push-notification.module';
import { DomainExceptionFilter } from './shared/interfaces/http/errors/domain-exception.filter';

const domainExceptionFilterProvider: Provider = {
  provide: APP_FILTER,
  useClass: DomainExceptionFilter,
};

@Module({
  imports: [
    ConfigModule,
    DatabaseModule,
    RedisModule,
    ObjectStorageModule,
    MailModule,
    PaymentGatewayModule,
    PushNotificationModule,
    BillingModule,
    IdentityModule,
    WarehouseModule,
    CatalogModule,
    InventoryModule,
    InboundModule,
    OutboundModule,
  ],
  controllers: [AppController],
  providers: [domainExceptionFilterProvider],
})
export class AppModule {}
