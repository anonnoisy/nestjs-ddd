# NestJS + TypeScript DDD Patterns

Use this reference only for NestJS/TypeScript backend projects.

## Global Shared Module Pattern

Use global modules sparingly for technical capabilities that many contexts may need:

```ts
import { Global, Module } from '@nestjs/common';

@Global()
@Module({
  providers: [technicalProvider, TechnicalService],
  exports: [TECHNICAL_TOKEN, TechnicalService],
})
export class TechnicalModule {}
```

Keep context modules non-global unless there is a clear reason.

## Provider Wrapper Pattern

Use tokens for replaceable infrastructure:

```ts
export const CAPABILITY_CLIENT = Symbol('CAPABILITY_CLIENT');
```

```ts
import { Provider } from '@nestjs/common';

export const capabilityProvider: Provider = {
  provide: CAPABILITY_CLIENT,
  inject: [ConfigService],
  useFactory: (config: ConfigService): CapabilityClient => {
    if (config.capabilityProvider === 'none') {
      return new NoopCapabilityClient();
    }

    return new ProviderCapabilityClient({
      apiKey: config.providerApiKey,
    });
  },
};
```

Annotate Nest providers with `Provider` when strict ESLint reports unsafe assignment from inferred Nest types.

## Config Pattern

Use typed getters on `ConfigService`. Keep optional credentials optional until a concrete provider is selected.

```ts
get capabilityProvider(): 'none' | 'provider-a' {
  const provider = this.read('CAPABILITY_PROVIDER', 'none');

  if (provider !== 'none' && provider !== 'provider-a') {
    throw new Error('CAPABILITY_PROVIDER must be either none or provider-a');
  }

  return provider;
}
```

Do not make third-party credentials globally required if local app bootstrap should work without them.

## HTTP Setup

If the runtime uses Fastify, e2e tests should also create a Fastify app:

```ts
app = moduleFixture.createNestApplication<NestFastifyApplication>(
  new FastifyAdapter(),
);
await app.init();
await app.getHttpAdapter().getInstance().ready();
```

Register global pipes, interceptors, and filters in both runtime and e2e when the project does not use global `APP_*` providers for them.

## Error Pattern

Keep a shared base error:

```ts
export class DomainError extends Error {
  constructor(
    readonly code: string,
    message: string,
    readonly kind = 'business_rule',
    readonly details?: Record<string, unknown>,
  ) {
    super(message);
    this.name = new.target.name;
  }
}
```

Put context error dictionaries in the context:

```ts
export const IdentityErrorCodes = {
  EmailAlreadyUsed: 'IDENTITY.EMAIL_ALREADY_USED',
} as const;
```

## Drizzle Schema Pattern

Use context schema files:

```txt
src/modules/<context>/infrastructure/persistence/<context>.schema.ts
```

Export them from a shared barrel:

```ts
export * from '../../../modules/<context>/infrastructure/persistence/<context>.schema';
```

For soft deletes, use partial unique indexes:

```ts
uniqueIndex('table_code_unique')
  .on(table.code)
  .where(isNotDeleted(table.deletedAt));
```

If TypeScript complains that inferred Drizzle exports cannot be named portably, prefer direct type annotations for enums and/or disable declaration emit for application projects when declarations are not needed.

## Tests

Add narrow tests for:

- service delegation to provider interfaces
- response envelope behavior
- validation error formatting
- domain exception filters
- provider registry behavior

Avoid live network calls in unit tests. Mock provider interfaces or use noop adapters.
