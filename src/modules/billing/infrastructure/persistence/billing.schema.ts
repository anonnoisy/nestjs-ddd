import {
  index,
  jsonb,
  PgEnum,
  pgEnum,
  pgTable,
  boolean,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';
import { users } from '../../../identity/infrastructure/persistence/identity.schema';
import {
  createdAt,
  deletedAt,
  id,
  isNotDeleted,
  quantity,
  updatedAt,
} from '../../../../shared/infrastructure/database/schema-helpers';

export const billingInvoiceStatusEnum: PgEnum<
  ['draft', 'open', 'partially_paid', 'paid', 'void', 'expired']
> = pgEnum('billing_invoice_status', [
  'draft',
  'open',
  'partially_paid',
  'paid',
  'void',
  'expired',
]);

export const paymentProviderEnum: PgEnum<['manual', 'midtrans', 'xendit']> =
  pgEnum('payment_provider', ['manual', 'midtrans', 'xendit']);

export const paymentMethodEnum: PgEnum<
  ['cash', 'bank_transfer_manual', 'virtual_account', 'qris', 'ewallet', 'card']
> = pgEnum('payment_method', [
  'cash',
  'bank_transfer_manual',
  'virtual_account',
  'qris',
  'ewallet',
  'card',
]);

export const paymentStatusEnum: PgEnum<
  [
    'pending',
    'requires_review',
    'paid',
    'failed',
    'cancelled',
    'expired',
    'rejected',
    'refunded',
  ]
> = pgEnum('payment_status', [
  'pending',
  'requires_review',
  'paid',
  'failed',
  'cancelled',
  'expired',
  'rejected',
  'refunded',
]);

export const paymentAttemptStatusEnum: PgEnum<
  ['pending', 'succeeded', 'failed', 'cancelled', 'expired']
> = pgEnum('payment_attempt_status', [
  'pending',
  'succeeded',
  'failed',
  'cancelled',
  'expired',
]);

export const refundStatusEnum: PgEnum<
  ['pending', 'succeeded', 'failed', 'cancelled']
> = pgEnum('refund_status', ['pending', 'succeeded', 'failed', 'cancelled']);

export const billingInvoices = pgTable(
  'billing_invoices',
  {
    id: id(),
    number: varchar('number', { length: 80 }).notNull(),
    customerName: varchar('customer_name', { length: 255 }),
    customerEmail: varchar('customer_email', { length: 255 }),
    status: billingInvoiceStatusEnum('status').default('draft').notNull(),
    currency: varchar('currency', { length: 3 }).default('IDR').notNull(),
    amount: quantity('amount').notNull(),
    amountPaid: quantity('amount_paid').default(0).notNull(),
    description: text('description'),
    dueAt: timestamp('due_at', { withTimezone: true }),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('billing_invoices_number_unique')
      .on(table.number)
      .where(isNotDeleted(table.deletedAt)),
    index('billing_invoices_status_idx').on(table.status),
    index('billing_invoices_deleted_at_idx').on(table.deletedAt),
  ],
);

export const billingPayments = pgTable(
  'billing_payments',
  {
    id: id(),
    invoiceId: uuid('invoice_id')
      .notNull()
      .references(() => billingInvoices.id, { onDelete: 'cascade' }),
    provider: paymentProviderEnum('provider').notNull(),
    method: paymentMethodEnum('method').notNull(),
    status: paymentStatusEnum('status').default('pending').notNull(),
    currency: varchar('currency', { length: 3 }).default('IDR').notNull(),
    amount: quantity('amount').notNull(),
    providerReference: varchar('provider_reference', { length: 255 }),
    paymentUrl: text('payment_url'),
    proofFileKey: text('proof_file_key'),
    notes: text('notes'),
    verifiedByUserId: uuid('verified_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    paidAt: timestamp('paid_at', { withTimezone: true }),
    expiresAt: timestamp('expires_at', { withTimezone: true }),
    rawPayload: jsonb('raw_payload').$type<Record<string, unknown>>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('billing_payments_provider_reference_unique')
      .on(table.provider, table.providerReference)
      .where(isNotDeleted(table.deletedAt)),
    index('billing_payments_invoice_id_idx').on(table.invoiceId),
    index('billing_payments_provider_idx').on(table.provider),
    index('billing_payments_status_idx').on(table.status),
    index('billing_payments_deleted_at_idx').on(table.deletedAt),
  ],
);

export const billingPaymentAttempts = pgTable(
  'billing_payment_attempts',
  {
    id: id(),
    paymentId: uuid('payment_id')
      .notNull()
      .references(() => billingPayments.id, { onDelete: 'cascade' }),
    provider: paymentProviderEnum('provider').notNull(),
    status: paymentAttemptStatusEnum('status').default('pending').notNull(),
    idempotencyKey: varchar('idempotency_key', { length: 255 }).notNull(),
    providerReference: varchar('provider_reference', { length: 255 }),
    requestPayload: jsonb('request_payload').$type<Record<string, unknown>>(),
    responsePayload: jsonb('response_payload').$type<Record<string, unknown>>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('billing_payment_attempts_idempotency_unique')
      .on(table.provider, table.idempotencyKey)
      .where(isNotDeleted(table.deletedAt)),
    index('billing_payment_attempts_payment_id_idx').on(table.paymentId),
    index('billing_payment_attempts_provider_reference_idx').on(
      table.providerReference,
    ),
    index('billing_payment_attempts_deleted_at_idx').on(table.deletedAt),
  ],
);

export const billingRefunds = pgTable(
  'billing_refunds',
  {
    id: id(),
    paymentId: uuid('payment_id')
      .notNull()
      .references(() => billingPayments.id, { onDelete: 'cascade' }),
    provider: paymentProviderEnum('provider').notNull(),
    status: refundStatusEnum('status').default('pending').notNull(),
    amount: quantity('amount').notNull(),
    reason: text('reason'),
    providerReference: varchar('provider_reference', { length: 255 }),
    rawPayload: jsonb('raw_payload').$type<Record<string, unknown>>(),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('billing_refunds_provider_reference_unique')
      .on(table.provider, table.providerReference)
      .where(isNotDeleted(table.deletedAt)),
    index('billing_refunds_payment_id_idx').on(table.paymentId),
    index('billing_refunds_status_idx').on(table.status),
    index('billing_refunds_deleted_at_idx').on(table.deletedAt),
  ],
);

export const billingWebhookEvents = pgTable(
  'billing_webhook_events',
  {
    id: id(),
    provider: paymentProviderEnum('provider').notNull(),
    eventType: varchar('event_type', { length: 120 }).notNull(),
    providerEventId: varchar('provider_event_id', { length: 255 }),
    providerReference: varchar('provider_reference', { length: 255 }),
    signatureValid: boolean('signature_valid').notNull(),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    processedAt: timestamp('processed_at', { withTimezone: true }),
    createdAt: createdAt(),
    updatedAt: updatedAt(),
    deletedAt: deletedAt(),
  },
  (table) => [
    uniqueIndex('billing_webhook_events_provider_event_unique')
      .on(table.provider, table.providerEventId)
      .where(isNotDeleted(table.deletedAt)),
    index('billing_webhook_events_provider_reference_idx').on(
      table.providerReference,
    ),
    index('billing_webhook_events_processed_at_idx').on(table.processedAt),
    index('billing_webhook_events_deleted_at_idx').on(table.deletedAt),
  ],
);
