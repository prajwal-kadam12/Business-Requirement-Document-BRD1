import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import crypto from "crypto";
import multer from "multer";
import path from "path";
import fs from "fs/promises";
import { Document, Packer, Paragraph, TextRun, AlignmentType, HeadingLevel } from "docx";
import PDFDocument from "pdfkit";
import nodemailer from "nodemailer";
import { storage } from "./storage";
import {
  refineRequestSchema,
  generateDocumentRequestSchema,
  sendEmailRequestSchema,
  insertCompanySettingsSchema,
} from "@shared/schema";

// Configure multer for file uploads
const uploadsDir = path.join(process.cwd(), "uploads");
fs.mkdir(uploadsDir, { recursive: true }).catch(() => {});

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadsDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      cb(null, "logo-" + uniqueSuffix + path.extname(file.originalname));
    },
  }),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Only PNG and JPG images are allowed"));
    }
  },
});

// Encryption helpers for API key using AES-256-GCM
const ENCRYPTION_KEY = process.env.SESSION_SECRET
  ? crypto.createHash("sha256").update(process.env.SESSION_SECRET).digest()
  : crypto.randomBytes(32); // Fallback for development

function encryptApiKey(key: string): string {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv("aes-256-gcm", ENCRYPTION_KEY, iv);
  
  let encrypted = cipher.update(key, "utf8", "hex");
  encrypted += cipher.final("hex");
  
  const authTag = cipher.getAuthTag();
  
  // Format: iv:authTag:encryptedData
  return `${iv.toString("hex")}:${authTag.toString("hex")}:${encrypted}`;
}

function decryptApiKey(encrypted: string): string {
  const parts = encrypted.split(":");
  if (parts.length !== 3) {
    throw new Error("Invalid encrypted format");
  }
  
  const iv = Buffer.from(parts[0], "hex");
  const authTag = Buffer.from(parts[1], "hex");
  const encryptedData = parts[2];
  
  const decipher = crypto.createDecipheriv("aes-256-gcm", ENCRYPTION_KEY, iv);
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encryptedData, "hex", "utf8");
  decrypted += decipher.final("utf8");
  
  return decrypted;
}

// Generate Word document
async function generateWordDocument(
  content: string,
  type: string,
  title: string,
  companySettings: any
): Promise<Buffer> {
  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          // Header - Company Name
          new Paragraph({
            text: companySettings?.companyName || "Company Name",
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 200 },
          }),
          
          // Document Type
          new Paragraph({
            text: type === "BRD" ? "Business Requirement Document" : "Purchase Order",
            heading: HeadingLevel.HEADING_2,
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          
          // Title
          new Paragraph({
            text: title,
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          
          // Date
          new Paragraph({
            text: new Date().toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
            }),
            alignment: AlignmentType.CENTER,
            spacing: { after: 400 },
          }),
          
          // Content - Parse HTML and convert to paragraphs
          ...parseHtmlToDocxParagraphs(content),
          
          // Footer
          new Paragraph({
            text: "",
            spacing: { before: 400 },
          }),
          new Paragraph({
            text: companySettings?.address || "Company Address",
            alignment: AlignmentType.CENTER,
          }),
          new Paragraph({
            text: companySettings?.contactInfo || "Contact Information",
            alignment: AlignmentType.CENTER,
          }),
        ],
      },
    ],
  });

  return await Packer.toBuffer(doc);
}

// Helper to parse HTML to docx paragraphs (basic implementation)
function parseHtmlToDocxParagraphs(html: string): Paragraph[] {
  // Strip HTML tags and create paragraphs
  const text = html
    .replace(/<\/p>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"');

  const lines = text.split("\n").filter((line) => line.trim());

  return lines.map((line) => new Paragraph({ text: line.trim(), spacing: { after: 120 } }));
}

// Generate PDF document
async function generatePdfDocument(
  content: string,
  type: string,
  title: string,
  companySettings: any
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];

    doc.on("data", (chunk: Buffer) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    // Header - Company Name
    doc.fontSize(20).text(companySettings?.companyName || "Company Name", { align: "center" });
    doc.moveDown(0.5);

    // Document Type
    doc.fontSize(16).text(
      type === "BRD" ? "Business Requirement Document" : "Purchase Order",
      { align: "center" }
    );
    doc.moveDown(0.5);

    // Title
    doc.fontSize(14).text(title, { align: "center" });
    doc.moveDown(0.3);

    // Date
    doc.fontSize(10).text(
      new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      { align: "center" }
    );
    doc.moveDown(2);

    // Content - Strip HTML and add text
    const plainText = content
      .replace(/<\/p>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/li>/gi, "\n")
      .replace(/<[^>]+>/g, "")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"');

    doc.fontSize(11).text(plainText, {
      align: "left",
      lineGap: 5,
    });

    // Footer
    doc.moveDown(3);
    doc.fontSize(9).text(companySettings?.address || "Company Address", { align: "center" });
    doc.text(companySettings?.contactInfo || "Contact Information", { align: "center" });

    doc.end();
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // GET /api/settings - Fetch company settings
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      if (!settings) {
        return res.json(null);
      }

      // Decrypt API key before sending (or mask it)
      const response = {
        ...settings,
        apiKey: settings.apiKey ? decryptApiKey(settings.apiKey) : null,
      };

      res.json(response);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // POST /api/settings - Save company settings with logo upload
  app.post("/api/settings", upload.single("logo"), async (req, res) => {
    try {
      const { companyName, address, contactInfo, apiKey } = req.body;

      // Validate required fields
      if (!companyName || !address || !contactInfo) {
        return res.status(400).send("Company name, address, and contact info are required");
      }

      const logoPath = req.file ? `/uploads/${req.file.filename}` : undefined;

      const settings = await storage.saveSettings({
        companyName,
        address,
        contactInfo,
        apiKey: apiKey ? encryptApiKey(apiKey) : undefined,
        logoPath,
      });

      res.json(settings);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // POST /api/refine - Refine text using Hugging Face
  app.post("/api/refine", async (req, res) => {
    try {
      const validation = refineRequestSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).send(validation.error.message);
      }

      const { text, apiKey } = validation.data;

      // Call Hugging Face API
      const response = await fetch(
        "https://api-inference.huggingface.co/models/facebook/bart-large-cnn",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            inputs: text,
            parameters: {
              max_length: 500,
              min_length: 50,
            },
          }),
        }
      );

      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Hugging Face API error: ${error}`);
      }

      const data = await response.json();
      
      // Format the refined text
      let refinedText = Array.isArray(data) ? data[0]?.summary_text || text : text;
      
      // Convert to HTML with basic formatting
      refinedText = `<p>${refinedText.replace(/\n\n/g, "</p><p>").replace(/\n/g, "<br>")}</p>`;

      res.json({ refinedText });
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // POST /api/generate - Generate document
  app.post("/api/generate", async (req, res) => {
    try {
      const validation = generateDocumentRequestSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).send(validation.error.message);
      }

      const { content, type, title } = validation.data;

      // Create document record
      const document = await storage.createDocument({
        content,
        type,
        title,
      });

      res.json({ documentId: document.id, message: "Document generated successfully" });
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // GET /api/documents - List all documents
  app.get("/api/documents", async (req, res) => {
    try {
      const documents = await storage.getAllDocuments();
      res.json(documents);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // GET /api/download/:id/:format - Download document
  app.get("/api/download/:id/:format", async (req, res) => {
    try {
      const { id, format } = req.params;

      if (format !== "docx" && format !== "pdf") {
        return res.status(400).send("Invalid format. Use 'docx' or 'pdf'");
      }

      const document = await storage.getDocument(id);
      if (!document) {
        return res.status(404).send("Document not found");
      }

      const settings = await storage.getSettings();

      let buffer: Buffer;
      let contentType: string;
      let filename: string;

      if (format === "docx") {
        buffer = await generateWordDocument(document.content, document.type, document.title, settings);
        contentType = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        filename = `${document.title}.docx`;
      } else {
        buffer = await generatePdfDocument(document.content, document.type, document.title, settings);
        contentType = "application/pdf";
        filename = `${document.title}.pdf`;
      }

      res.setHeader("Content-Type", contentType);
      res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
      res.send(buffer);
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // POST /api/send-email - Send document via email
  app.post("/api/send-email", async (req, res) => {
    try {
      const validation = sendEmailRequestSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).send(validation.error.message);
      }

      const { to, subject, body, documentId, format } = validation.data;

      const document = await storage.getDocument(documentId);
      if (!document) {
        return res.status(404).send("Document not found");
      }

      const settings = await storage.getSettings();

      // Generate document buffer
      let buffer: Buffer;
      let filename: string;

      if (format === "docx") {
        buffer = await generateWordDocument(document.content, document.type, document.title, settings);
        filename = `${document.title}.docx`;
      } else {
        buffer = await generatePdfDocument(document.content, document.type, document.title, settings);
        filename = `${document.title}.pdf`;
      }

      // Configure email transporter (using ethereal for demo - configure with real SMTP in production)
      const transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: "ethereal.user@ethereal.email",
          pass: "ethereal.pass",
        },
      });

      // Send email
      const info = await transporter.sendMail({
        from: settings?.contactInfo || "noreply@reqgen.com",
        to,
        subject,
        text: body,
        attachments: [
          {
            filename,
            content: buffer,
          },
        ],
      });

      res.json({
        message: "Email sent successfully",
        messageId: info.messageId,
        previewUrl: nodemailer.getTestMessageUrl(info),
      });
    } catch (error: any) {
      res.status(500).send(error.message);
    }
  });

  // Serve uploaded files
  app.use("/uploads", express.static(uploadsDir));
  
  const httpServer = createServer(app);
  return httpServer;
}
