import { type CompanySettings, type InsertCompanySettings, type Document, type InsertDocument } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Company Settings
  getSettings(): Promise<CompanySettings | undefined>;
  saveSettings(settings: InsertCompanySettings & { logoPath?: string }): Promise<CompanySettings>;
  
  // Documents
  getDocument(id: string): Promise<Document | undefined>;
  getAllDocuments(): Promise<Document[]>;
  createDocument(document: InsertDocument): Promise<Document>;
}

export class MemStorage implements IStorage {
  private settings: CompanySettings | undefined;
  private documents: Map<string, Document>;

  constructor() {
    this.settings = undefined;
    this.documents = new Map();
  }

  async getSettings(): Promise<CompanySettings | undefined> {
    return this.settings;
  }

  async saveSettings(insertSettings: InsertCompanySettings & { logoPath?: string }): Promise<CompanySettings> {
    const settings: CompanySettings = {
      id: this.settings?.id || randomUUID(),
      companyName: insertSettings.companyName,
      address: insertSettings.address,
      contactInfo: insertSettings.contactInfo,
      logoPath: insertSettings.logoPath || this.settings?.logoPath || null,
      apiKey: insertSettings.apiKey || this.settings?.apiKey || null,
    };
    this.settings = settings;
    return settings;
  }

  async getDocument(id: string): Promise<Document | undefined> {
    return this.documents.get(id);
  }

  async getAllDocuments(): Promise<Document[]> {
    return Array.from(this.documents.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async createDocument(insertDocument: InsertDocument): Promise<Document> {
    const id = randomUUID();
    const document: Document = {
      ...insertDocument,
      id,
      createdAt: new Date(),
    };
    this.documents.set(id, document);
    return document;
  }
}

export const storage = new MemStorage();
