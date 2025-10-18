import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { UserProfilePersistenceDto } from "../../dtos";
import { UserPreferencesDto } from "@/core/user/application";

export const users = sqliteTable("users", {
  id: text("user_id").primaryKey(),
  createdAt: text("createdAt", { length: 50 }).notNull(),
  updatedAt: text("updatedAt", { length: 50 }).notNull(),
  email: text("user_email").notNull().unique(),
  fullName: text("user_full_name").notNull(),
  firebaseId: text("user_firebase_id").notNull().unique(),
  lastLoginAt: text("user_last_login_at", { length: 50 }).notNull(),
  profile: text("user_profile", { mode: "json" }).$type<
    UserProfilePersistenceDto | undefined
  >(),
  preferences: text("user_preferences", { mode: "json" })
    .$type<UserPreferencesDto>()
    .notNull(),
});
