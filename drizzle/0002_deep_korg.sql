CREATE TABLE `users` (
	`user_id` text PRIMARY KEY NOT NULL,
	`createdAt` text(50) NOT NULL,
	`updatedAt` text(50) NOT NULL,
	`user_email` text NOT NULL,
	`user_full_name` text NOT NULL,
	`user_firebase_id` text NOT NULL,
	`user_last_login_at` text(50) NOT NULL,
	`user_profile` text,
	`user_preferences` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `users_user_email_unique` ON `users` (`user_email`);--> statement-breakpoint
CREATE UNIQUE INDEX `users_user_firebase_id_unique` ON `users` (`user_firebase_id`);