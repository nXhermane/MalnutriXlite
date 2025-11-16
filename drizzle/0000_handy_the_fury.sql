CREATE TABLE `anthropometric_measures` (
	`anthropometric_measure_id` text PRIMARY KEY NOT NULL,
	`created_at` text(50) NOT NULL,
	`updated_at` text(50) NOT NULL,
	`anthropometric_measure_name` text(200) NOT NULL,
	`anthropometric_measure_code` text(10) NOT NULL,
	`anthropometric_measure_validation_rules` text,
	`anthropometric_measure_available_unit` text,
	`anthropometric_measure_unit` text(10) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `anthropometric_measures_anthropometric_measure_code_unique` ON `anthropometric_measures` (`anthropometric_measure_code`);--> statement-breakpoint
CREATE TABLE `biochemical_references` (
	`biochemical_reference_id` text PRIMARY KEY NOT NULL,
	`created_at` text(50) NOT NULL,
	`updated_at` text(50) NOT NULL,
	`biochemical_reference_name` text(255) NOT NULL,
	`biochemical_reference_code` text(10) NOT NULL,
	`biochemical_reference_unit` text(10) NOT NULL,
	`biochemical_reference_available_units` text NOT NULL,
	`biochemical_reference_ranges` text NOT NULL,
	`biochemical_reference_source` text(255) NOT NULL,
	`biochemical_reference_notes` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `biochemical_references_biochemical_reference_code_unique` ON `biochemical_references` (`biochemical_reference_code`);--> statement-breakpoint
CREATE TABLE `data_field_references` (
	`field_id` text PRIMARY KEY NOT NULL,
	`field_code` text(50) NOT NULL,
	`field_label` text(250) NOT NULL,
	`field_question` text(500) NOT NULL,
	`field_category` text NOT NULL,
	`field_type` text NOT NULL,
	`field_range` text,
	`field_enum` text,
	`field_units` text,
	`field_value` text,
	`createdAt` text(50) NOT NULL,
	`updatedAt` text(50) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `data_field_references_field_code_unique` ON `data_field_references` (`field_code`);--> statement-breakpoint
CREATE TABLE `formula_field_references` (
	`field_id` text PRIMARY KEY NOT NULL,
	`field_code` text(50) NOT NULL,
	`field_formula` text NOT NULL,
	`createdAt` text(50) NOT NULL,
	`updatedAt` text(50) NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `formula_field_references_field_code_unique` ON `formula_field_references` (`field_code`);--> statement-breakpoint
CREATE TABLE `growth_reference_charts` (
	`growth_reference_chart_id` text PRIMARY KEY NOT NULL,
	`created_at` text(50) NOT NULL,
	`updated_at` text(50) NOT NULL,
	`growth_reference_chart_code` text(10) NOT NULL,
	`growth_reference_chart_name` text(255) NOT NULL,
	`growth_reference_chart_standard` text NOT NULL,
	`growth_reference_sex` text NOT NULL,
	`growth_reference_chart_data` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `growth_reference_charts_growth_reference_chart_code_unique` ON `growth_reference_charts` (`growth_reference_chart_code`);--> statement-breakpoint
CREATE TABLE `growth_reference_tables` (
	`growth_reference_table_id` text PRIMARY KEY NOT NULL,
	`created_at` text(50) NOT NULL,
	`updated_at` text(50) NOT NULL,
	`growth_reference_table_name` text(255) NOT NULL,
	`growth_reference_table_code` text(10) NOT NULL,
	`growth_reference_table_standard` text NOT NULL,
	`growth_reference_table_data` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `growth_reference_tables_growth_reference_table_code_unique` ON `growth_reference_tables` (`growth_reference_table_code`);--> statement-breakpoint
CREATE TABLE `indicators` (
	`indicator_id` text PRIMARY KEY NOT NULL,
	`created_at` text(50) NOT NULL,
	`updated_at` text(50) NOT NULL,
	`indicator_name` text(255) NOT NULL,
	`indicator_code` text(10) NOT NULL,
	`indicator_needed_measure_codes` text NOT NULL,
	`indicator_axe_x` text NOT NULL,
	`indicator_axe_y` text NOT NULL,
	`indicator_available_ref_charts` text NOT NULL,
	`indicator_usage_conditions` text NOT NULL,
	`indicator_interpretations` text NOT NULL,
	`indicator_z_score_computing_strategy` text NOT NULL,
	`indicator_standard_shape` text NOT NULL,
	`indicator_available_ref_tables` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `indicators_indicator_code_unique` ON `indicators` (`indicator_code`);--> statement-breakpoint
CREATE TABLE `next_appetite_test_references` (
	`appetite_test_reference_id` text PRIMARY KEY NOT NULL,
	`created_at` text(50) NOT NULL,
	`updated_at` text(50) NOT NULL,
	`name` text(255) NOT NULL,
	`code` text(255) NOT NULL,
	`product_type` text,
	`appetite_test_table` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `next_appetite_test_references_code_unique` ON `next_appetite_test_references` (`code`);--> statement-breakpoint
CREATE TABLE `next_clinical_sign_references` (
	`clinical_sign_reference_id` text PRIMARY KEY NOT NULL,
	`created_at` text(50) NOT NULL,
	`updated_at` text(50) NOT NULL,
	`clinical_sign_reference_name` text(255) NOT NULL,
	`clinical_sign_reference_code` text(10) NOT NULL,
	`clinical_sign_reference_description` text NOT NULL,
	`clinical_sign_reference_evaluation_rule` text NOT NULL,
	`clinical_sign_reference_data` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `next_clinical_sign_references_clinical_sign_reference_code_unique` ON `next_clinical_sign_references` (`clinical_sign_reference_code`);--> statement-breakpoint
CREATE TABLE `next_diagnostic_rule` (
	`diagnostic_rule_id` text PRIMARY KEY NOT NULL,
	`created_at` text(50) NOT NULL,
	`updated_at` text(50) NOT NULL,
	`diagnostic_rule_name` text(255) NOT NULL,
	`diagnostic_rule_code` text(10) NOT NULL,
	`diagnostic_rule_priority` integer,
	`diagnostic_rule_criterions` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `next_diagnostic_rule_diagnostic_rule_code_unique` ON `next_diagnostic_rule` (`diagnostic_rule_code`);--> statement-breakpoint
CREATE TABLE `nutritional_risk_factors` (
	`nutritional_risk_factor_id` text PRIMARY KEY NOT NULL,
	`created_at` text(50) NOT NULL,
	`updated_at` text(50) NOT NULL,
	`nutritional_risk_factor_clinical_sign_code` text(10) NOT NULL,
	`nutritional_risk_factor_associated_nutrients` text NOT NULL,
	`nutritional_risk_factor_modulating_condition` text NOT NULL,
	`nutritional_risk_factor_recommended_tests` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `next_medicines` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text(50) NOT NULL,
	`name` text NOT NULL,
	`category` text NOT NULL,
	`administration_routes` text NOT NULL,
	`dosage_cases` text NOT NULL,
	`warnings` text NOT NULL,
	`contraindications` text NOT NULL,
	`interactions` text NOT NULL,
	`notes` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `next_medicines_code_unique` ON `next_medicines` (`code`);--> statement-breakpoint
CREATE TABLE `next_milks` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text(50) NOT NULL,
	`name` text NOT NULL,
	`notes` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `next_milks_code_unique` ON `next_milks` (`code`);--> statement-breakpoint
CREATE TABLE `next_nutritional_products` (
	`id` text PRIMARY KEY NOT NULL,
	`code` text(50) NOT NULL,
	`dosage_tables` text NOT NULL,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `next_nutritional_products_code_unique` ON `next_nutritional_products` (`code`);--> statement-breakpoint
CREATE TABLE `next_orientation_references` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`code` text(50) NOT NULL,
	`criteria` text NOT NULL,
	`treatment_phase` text,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `units` (
	`unit_id` text PRIMARY KEY NOT NULL,
	`createdAt` text(50) NOT NULL,
	`updatedAt` text(50) NOT NULL,
	`unit_name` text(200) NOT NULL,
	`unit_code` text(10) NOT NULL,
	`unit_conversion_factor` integer NOT NULL,
	`unit_base_unit` text(10) NOT NULL,
	`unit_type` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `units_unit_code_unique` ON `units` (`unit_code`);