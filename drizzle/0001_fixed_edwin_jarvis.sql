CREATE TABLE `action_queues` (
	`id` text PRIMARY KEY NOT NULL,
	`entity_type` text NOT NULL,
	`entity_id` text NOT NULL,
	`action` text NOT NULL,
	`data` text NOT NULL,
	`version` integer NOT NULL,
	`timestamp` text DEFAULT (CURRENT_TIMESTAMP) NOT NULL
);
--> statement-breakpoint
CREATE INDEX `action_queues_entity_idx` ON `action_queues` (`entity_type`,`entity_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `action_queues_unique` ON `action_queues` (`entity_id`,`action`);