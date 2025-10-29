import {
  sqliteTable,
  text,
  integer,
  index,
  uniqueIndex,
} from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

export const actionQueues = sqliteTable(
  'action_queues',
  {
    id: text('id').primaryKey(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull(),
    action: text('action').notNull(), // 'CREATE', 'UPDATE', 'DELETE'
    data: text('data').notNull(), // JSON string des PersistenceDTO
    version: integer('version').notNull(),
    timestamp: text('timestamp')
      .default(sql`(CURRENT_TIMESTAMP)`)
      .notNull(),
  },
  table => ({
    entityComposite: index('action_queues_entity_idx').on(
      table.entityType,
      table.entityId
    ),
    uniqueAction: uniqueIndex('action_queues_unique').on(
      table.entityId,
      table.action
    ),
  })
);
