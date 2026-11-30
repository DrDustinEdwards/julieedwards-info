// Kept in step with the hand-written migrations in drizzle/. The packages' own tables are theirs.
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const sections = sqliteTable("sections", {
  id: text("id").primaryKey(),
  published: text("published").notNull(),
  draft: text("draft"),
  publishedAt: text("published_at").notNull(),
  updatedAt: text("updated_at").notNull(),
  // The draft's schedule from Carrel; NULL while none waits.
  publishAt: text("publish_at"),
  scheduleChangeId: text("schedule_change_id"),
  scheduledAt: text("scheduled_at"),
  // Who made the state the section holds (Carrel's actor); NULL where the change named no one.
  updatedBy: text("updated_by"),
});

export const sectionRevisions = sqliteTable("section_revisions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sectionId: text("section_id").notNull(),
  published: text("published").notNull(),
  draft: text("draft"),
  changeId: text("change_id").notNull(),
  createdAt: text("created_at").notNull(),
  // Who made the state this revision kept.
  author: text("author"),
});

export type SectionRow = typeof sections.$inferSelect;
