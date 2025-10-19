CREATE TABLE `next_nutritional_diagnostics` (
	`next_nutritional_diagnostic_id` text PRIMARY KEY NOT NULL,
	`created_at` text(50) NOT NULL,
	`updated_at` text(50) NOT NULL,
	`patient_id` text(50) NOT NULL,
	`next_nutritional_diagnostic_result` text NOT NULL,
	`next_nutritional_diagnostic_date` text(50) NOT NULL,
	`next_nutritional_diagnostic_notes` text NOT NULL,
	`next_nutritional_diagnostic_at_init` integer NOT NULL,
	`next_nutritional_diagnostic_modification_histories` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `next_medical_records` (
	`medical_record_id` text PRIMARY KEY NOT NULL,
	`created_at` text(50) NOT NULL,
	`updated_at` text(50) NOT NULL,
	`patient_id` text(50) NOT NULL,
	`anthropometric_data` text NOT NULL,
	`ical_data` text NOT NULL,
	`complications` text NOT NULL,
	`data_fields_response` text NOT NULL,
	`appetite_tests` text NOT NULL,
	`orientation_records` text NOT NULL
);
