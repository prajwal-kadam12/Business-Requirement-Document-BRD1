# ReqGen Design Guidelines

## Design Approach
**System-Based Approach** using principles from **Linear + Notion** for productivity-focused, document-centric interface. This B2B tool prioritizes clarity, efficiency, and professional aesthetics over marketing flash.

## Core Design Principles
1. **Document-First Design**: Interface recedes to let content shine
2. **Professional Precision**: Clean, structured layouts that convey reliability
3. **Efficient Workflows**: Minimal clicks between actions, clear visual hierarchy
4. **Trust Through Clarity**: Transparent processes, visible system states

---

## Typography System

**Font Families** (via Google Fonts):
- Primary: `Inter` (400, 500, 600) - UI, labels, body text
- Monospace: `JetBrains Mono` (400) - API keys, technical data

**Type Scale**:
- Page Titles: text-3xl font-semibold (Dashboard, Settings headers)
- Section Headers: text-xl font-semibold (Document type selection, form sections)
- Card Titles: text-lg font-medium (Feature cards, document previews)
- Body Text: text-base (Forms, descriptions, editor content)
- Metadata: text-sm text-gray-600 (Timestamps, helper text, labels)
- Micro Text: text-xs (Badges, status indicators)

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12** for consistent rhythm
- Micro spacing: p-2, gap-2 (tight groupings)
- Component padding: p-4, p-6 (cards, form fields)
- Section spacing: p-8, gap-8 (page margins, major sections)
- Page margins: p-12 (outer containers on desktop)

**Container Strategy**:
- App Shell: max-w-7xl mx-auto (main content area)
- Document Editor: max-w-4xl mx-auto (optimal reading/editing width)
- Forms: max-w-2xl (settings forms, email composition)
- Modals: max-w-3xl (preview modal)

**Grid Patterns**:
- Dashboard Cards: grid-cols-1 md:grid-cols-3 gap-6
- Settings Forms: Single column, full-width within container
- Document Preview: Single column with header/footer zones

---

## Component Library

### Navigation
**Sidebar Navigation** (persistent left sidebar):
- Width: w-64 on desktop, collapsible to icons on mobile
- Items: Dashboard, Notes Editor, Settings, Generated Files
- Visual: Subtle hover states, active page indicator with accent border-l-4
- Icons: Heroicons (24px) beside labels

### Dashboard Layout
**Card-Based Interface**:
- Three primary action cards: "Create Document", "View Settings", "Recent Files"
- Each card: rounded-lg border shadow-sm with hover:shadow-md transition
- Content: Icon (48px), title (text-lg), description (text-sm), CTA button
- Recent files list below cards: Table-style with document name, type, date, actions

### Notes Editor
**Dual-Pane Layout** (desktop):
- Left pane (60%): Rich text editor (React Quill) with toolbar
- Right pane (40%): AI refinement controls and preview
- Mobile: Stack vertically with tabs to switch views

**Editor Toolbar**:
- Minimal formatting: Bold, Italic, Lists, Headings
- Sticky at top when scrolling
- Actions row below: "Refine with AI" (primary), "Generate Document" (secondary)

### Settings Page
**Form Structure**:
- Organized sections with dividers: Company Info, Branding, API Configuration
- Company Logo Upload: Drag-drop zone with preview thumbnail
- Text inputs: Full-width with clear labels above, helper text below
- API Key field: Monospace font, password-style input with show/hide toggle
- Save button: Sticky footer bar with "Save Changes" (primary) and "Cancel" (ghost)

### Preview Modal
**Full-Screen Overlay** with document simulation:
- Header zone: Company logo (left), company details (right)
- Body: Rendered document content with professional spacing
- Footer zone: Page numbers, contact info
- Action bar (bottom): "Go Back" (ghost), "Download .docx", "Download .pdf", "Send Email" (primary)

### Email Composition Modal
**Simple Form Over Dark Overlay**:
- Fields: To (email input), Subject (text), Body (textarea, 6 rows)
- Attachment indicator: Shows document name and size
- Actions: "Cancel" (ghost), "Send Email" (primary with loading state)

### Document Type Selection
**Card Selection Pattern**:
- Two cards side-by-side: "Business Requirement Document (BRD)" and "Purchase Order (PO)"
- Visual: Large radio-style selection, icon, description
- Selected state: Border accent, subtle background tint

---

## Interactive States

**Buttons**:
- Primary: Solid fill, medium font-weight, subtle shadow, scale-95 on active
- Secondary: Border with transparent background, same hover behavior
- Ghost: Text-only, underline on hover
- Disabled: Reduced opacity (50%), cursor-not-allowed

**Form Inputs**:
- Default: Border, subtle shadow on focus, transition
- Error: Red border, error message below in text-sm
- Success: Green border (after save confirmation)

**Loading States**:
- AI Refinement: Spinner with "Refining..." text, pulse animation on editor
- Document Generation: Progress indicator "Generating document..."
- Email Sending: Button disabled with spinner and "Sending..."

---

## Images

**No Hero Images** - This is a productivity tool, not a marketing site.

**Functional Images Only**:
1. **Company Logo** (Settings + Document Headers): User-uploaded, displayed at ~120px width, contained within defined zones
2. **Empty State Illustrations** (Generated Files page when empty): Simple line art illustration ~200px suggesting "no documents yet" with CTA to create first document
3. **Document Preview Watermark** (Optional): Subtle "PREVIEW" diagonal text overlay on preview modal to indicate it's not final

**Icon Usage**: Heroicons throughout (outline style for navigation, solid for actions)

---

## Special Considerations

**Document Preview Fidelity**:
- Use CSS to simulate printed page: white background, shadow, page margins
- Apply actual fonts and spacing that will appear in generated document
- Show accurate header/footer placement

**Mobile Responsiveness**:
- Sidebar collapses to bottom navigation bar
- Editor switches to tabbed interface (Write → Refine → Generate)
- Form inputs stack to single column
- Preview modal scrollable with fixed action bar

**Professional Polish**:
- Smooth transitions (150-300ms) on all interactive elements
- Consistent border-radius: rounded-lg for cards, rounded-md for inputs
- Subtle shadows: shadow-sm default, shadow-md on hover, shadow-lg for modals
- Restrained animation: Focus on functional feedback, not decorative effects