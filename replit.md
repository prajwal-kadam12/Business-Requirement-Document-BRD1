# ReqGen - AI-Powered Document Generator

## Overview
ReqGen is a professional web application that helps business users transform rough notes into polished Business Requirement Documents (BRD) and Purchase Orders (PO). The application uses AI-powered refinement via Hugging Face API and generates downloadable documents in Word and PDF formats with email delivery capabilities.

## Project Architecture

### Frontend
- **React** with TypeScript for UI components
- **Tailwind CSS** + **Shadcn UI** for design system
- **React Quill** for rich text editing
- **TanStack Query** for data fetching and caching
- **Wouter** for client-side routing

### Backend
- **Express.js** server with TypeScript
- **In-memory storage** (MemStorage) for company settings and documents
- **Multer** for file upload handling (company logo)
- **Docx** library for Word document generation
- **PDFKit** for PDF generation
- **Nodemailer** for email delivery
- **Hugging Face API** integration for AI text refinement

## Key Features

### 1. Company Settings
- Upload company logo
- Configure company name, address, and contact information
- Securely store Hugging Face API key (encrypted)

### 2. Notes Editor
- Rich text editor with formatting toolbar
- AI-powered content refinement using Hugging Face
- Real-time preview of refined content
- Document type selection (BRD or PO)

### 3. Document Generation
- Professional document preview with company branding
- Generate documents in Word (.docx) and PDF formats
- Template-based document structure
- Includes company logo, header, and footer

### 4. Email Delivery
- Send generated documents via email
- Customizable subject and body
- Choice of PDF or Word attachment format

### 5. Document Management
- View all previously generated documents
- Download documents in multiple formats
- Organize by type and date

## User Workflow

1. **Setup**: User configures company settings and Hugging Face API key
2. **Create**: User writes rough notes in the Notes Editor
3. **Refine**: Click "Refine with AI" to transform notes into structured content
4. **Generate**: Select document type (BRD/PO) and preview with company branding
5. **Deliver**: Download as Word/PDF or email directly to clients

## Data Models

### CompanySettings
- Company name, address, contact information
- Company logo (file path)
- Hugging Face API key (encrypted)

### Document
- ID, type (BRD/PO), title
- HTML content
- Creation timestamp

## API Endpoints

### Settings
- `GET /api/settings` - Fetch company settings
- `POST /api/settings` - Save/update settings with logo upload

### AI Refinement
- `POST /api/refine` - Refine text using Hugging Face API

### Document Operations
- `POST /api/generate` - Generate document and return ID
- `GET /api/documents` - List all generated documents
- `GET /api/download/:id/:format` - Download document in specified format

### Email
- `POST /api/send-email` - Send document via email

## Design System
The application follows a professional, document-centric design inspired by productivity tools like Linear and Notion:

- **Typography**: Inter for UI, JetBrains Mono for code/API keys
- **Colors**: Professional blue primary, neutral grays, subtle accents
- **Spacing**: Consistent 2/4/6/8/12 spacing scale
- **Components**: Shadcn UI with custom elevation system
- **Interactions**: Subtle hover states, smooth transitions

## Technical Decisions

- **In-memory storage**: Fast prototyping, suitable for MVP
- **Hugging Face**: Industry-leading AI models for text refinement
- **Shadcn UI**: High-quality, accessible components
- **React Quill**: Feature-rich text editor with minimal setup

## Environment Variables
- `SESSION_SECRET` - Session encryption key (provided by Replit)
- SMTP credentials for email (configurable in code)

## Development Status
- ✅ Frontend components complete with polished UI
- ⏳ Backend API implementation in progress
- ⏳ Integration and testing pending
