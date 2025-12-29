import { pgTable, text, serial, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sessions = pgTable("sessions", {
  id: serial("id").primaryKey(),
  code: text("code").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  username: text("username").notNull(),
});

export const files = pgTable("files", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  name: text("name").notNull(),
  content: text("content").notNull(),
  language: text("language").notNull(), // 'html', 'css', 'javascript'
  lockedBy: integer("locked_by"), // user_id, null if unlocked
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  sessionId: integer("session_id").notNull(),
  userId: integer("user_id").notNull(),
  username: text("username").notNull(),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

// Zod Schemas
export const insertSessionSchema = createInsertSchema(sessions).omit({ id: true, createdAt: true });
export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export const insertFileSchema = createInsertSchema(files).omit({ id: true });
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, timestamp: true });

// Types
export type Session = typeof sessions.$inferSelect;
export type User = typeof users.$inferSelect;
export type File = typeof files.$inferSelect;
export type Message = typeof messages.$inferSelect;
