import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Company Settings
export const companySettings = pgTable("company_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  companyName: text("company_name").notNull(),
  address: text("address").notNull(),
  contactInfo: text("contact_info").notNull(),
  logoPath: text("logo_path"),
  apiKey: text("api_key"),
});

export const insertCompanySettingsSchema = createInsertSchema(companySettings).omit({
  id: true,
});

export type InsertCompanySettings = z.infer<typeof insertCompanySettingsSchema>;
export type CompanySettings = typeof companySettings.$inferSelect;

// Documents
export const documents = pgTable("documents", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // 'BRD' or 'PO'
  content: text("content").notNull(),
  title: text("title").notNull(),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const insertDocumentSchema = createInsertSchema(documents).omit({
  id: true,
  createdAt: true,
});

export type InsertDocument = z.infer<typeof insertDocumentSchema>;
export type Document = typeof documents.$inferSelect;

// Request/Response Types
export const refineRequestSchema = z.object({
  text: z.string().min(1, "Text is required"),
  apiKey: z.string().min(1, "API key is required"),
});

export type RefineRequest = z.infer<typeof refineRequestSchema>;

export const generateDocumentRequestSchema = z.object({
  content: z.string().min(1, "Content is required"),
  type: z.enum(['BRD', 'PO']),
  title: z.string().min(1, "Title is required"),
});

export type GenerateDocumentRequest = z.infer<typeof generateDocumentRequestSchema>;

export const sendEmailRequestSchema = z.object({
  to: z.string().email("Valid email is required"),
  subject: z.string().min(1, "Subject is required"),
  body: z.string().min(1, "Email body is required"),
  documentId: z.string().min(1, "Document ID is required"),
  format: z.enum(['docx', 'pdf']),
});

export type SendEmailRequest = z.infer<typeof sendEmailRequestSchema>;
