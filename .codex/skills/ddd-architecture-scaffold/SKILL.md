---
name: ddd-architecture-scaffold
description: Build or refactor backend foundations using pragmatic Domain-Driven Design boundaries. Use when Codex is asked to scaffold a backend project, split modules by bounded context, add shared infrastructure wrappers, design database schemas around context ownership, set up unit of work/transactions, standardize API validation/error/response contracts, or review whether code belongs in shared vs a domain context. This skill is domain-agnostic and should not assume any specific business domain.
---

# DDD Architecture Scaffold

Use this skill to keep backend architecture coherent while still moving fast. Favor the existing repository conventions over introducing a new style.

## Core Rule

Keep **shared** for reusable mechanisms, not business language.

- Put provider clients, config, database connection, transaction helpers, response envelopes, validation formatters, and technical adapters in shared infrastructure.
- Put domain vocabulary, use cases, permissions, templates, provider ownership, and persistence tables in the bounded context that owns them.
- Add a shared abstraction only when it protects application/domain code from external provider churn or removes repeated technical glue.

## Workflow

1. Read the existing project structure, module imports, config service, database schema, and tests before editing.
2. Identify bounded contexts from actual business language in the request. Do not invent extra contexts unless the workflow clearly has its own lifecycle.
3. Decide ownership:
   - Domain-specific data and rules go in `modules/<context>`.
   - Cross-cutting technical mechanisms go in `shared`.
   - External-provider wrappers can be shared if multiple contexts may call them, but provider-specific business records should remain context-owned.
4. Scaffold the smallest useful base. Avoid adding business logic unless explicitly requested.
5. Keep bootstrap safe. Local/dev defaults should not require real third-party credentials unless the feature is actively used.
6. Add focused tests for new contracts, wrappers, filters, or response shapes.
7. Run the repo’s relevant format/build/lint/test commands. If validation is blocked, report the exact blocker.

## Layering

Prefer this shape when the repo has no stronger pattern:

```txt
src/
  modules/
    <bounded-context>/
      <context>.module.ts
      domain/
        errors/
      application/
      infrastructure/
        persistence/
        <provider-or-adapter>/
      interfaces/
        http/

  shared/
    application/
    domain/
      errors/
    infrastructure/
      config/
      database/
      <technical-adapter>/
    interfaces/
      http/
```

Do not create every folder by default. Create folders when a real file belongs there.

## Shared vs Context

Use this decision table:

```txt
Question                                      Place
-------------------------------------------  -------------------------------
Is it business vocabulary?                    modules/<context>
Does it model a lifecycle owned by a context? modules/<context>
Is it a database table for provider records?  Usually modules/<context>
Is it a transport/client adapter?             shared/infrastructure or context infra
Could many contexts call it technically?      shared/infrastructure
Does it define API response/error shape?      shared/interfaces/http
Is it a context-specific template/message?    modules/<context>/infrastructure
```

Examples:

- OAuth account linking belongs to Identity.
- Payment lifecycle belongs to Billing/Finance, while gateway clients may be shared wrappers.
- Email transport/rendering belongs to shared, but email templates belong to the context.
- Object storage client belongs to shared, but document meaning and metadata belong to the owning context.

## Database Design

Use context-owned schema files when the project supports it.

- Split schema by bounded context.
- Export all context schemas from a shared database barrel only for ORM/migration discovery.
- Add `created_at`, `updated_at`, and `deleted_at` consistently when soft delete is required.
- Use partial unique indexes for active rows when soft delete is present.
- Prefer explicit status enums for lifecycle-bearing records.
- Add idempotency keys for provider calls, webhooks, payments, jobs, or any retryable write.
- Store raw provider payloads for audit when integrating external systems.
- Keep transaction boundaries around application use cases that must be ACID.

## External Providers

Wrap replaceable providers behind interfaces:

```txt
shared/infrastructure/<capability>/
  <capability>.module.ts
  <capability>.service.ts
  <capability>.provider.ts
  <capability>.tokens.ts
  <capability>.types.ts
  noop-<capability>.ts
  <provider>-<capability>.ts
```

Use a `none` or `noop` adapter for local development when practical. Real credentials should be required only when the configured provider is selected.

Provider wrappers should expose stable application operations, not provider-specific endpoints. Keep raw provider data in `raw` fields when useful for debugging/audit.

## API Contracts

Preserve global contracts once established:

- Validation errors should have a stable shape across all controllers.
- Successful responses should be enveloped consistently.
- Domain errors should carry a code and kind, then HTTP filters map them to status codes.
- Context-specific error codes belong in the context; common mechanics belong in shared.

## NestJS/TypeScript Reference

When the project uses NestJS + TypeScript, read `references/nestjs-typescript.md` for concrete provider, module, config, and test patterns.
