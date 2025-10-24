# SENIT - Smart Invoicing MVP

> **Simple. Secure. Sophisticated.**

SENIT is a minimal, production-quality invoicing app that serves as the first feature of SENIT BANK. Built for freelancers who need professional invoices, PDF exports, and optional email delivery.

## 🚀 Features

- **Professional Invoice Generation**: Create beautiful invoices with client-side PDF generation
- **Email Integration**: Send invoices directly to clients via Resend API
- **Waitlist Management**: Collect early-access emails for SENIT BANK beta launch
- **Responsive Design**: Mobile-first approach with TailwindCSS
- **Type Safety**: Full TypeScript implementation with Zod validation
- **Secure**: Bank-grade security with Supabase backend

## 🛠 Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, TailwindCSS
- **Forms**: React Hook Form + Zod validation
- **PDF Generation**: pdf-lib (client-side)
- **Email**: Resend API
- **Database**: Supabase (PostgreSQL)
- **Styling**: TailwindCSS with custom SENIT brand colors
- **Notifications**: React Hot Toast

## 📋 Prerequisites

- Node.js 18+ 
- npm or yarn
- Supabase account
- Resend account (for email functionality)

## ⚙️ Setup Instructions

### 1. Clone and Install

```bash
git clone <repository-url>
cd senit
npm install
```

### 2. Environment Configuration

Create a `.env.local` file in the root directory:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Resend Email Configuration
RESEND_API_KEY=your_resend_api_key_here

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 3. Supabase Database Setup

Run these SQL commands in your Supabase SQL editor:

```sql
-- Create early_access table for waitlist
CREATE TABLE early_access (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create invoices table
CREATE TABLE invoices (
  id UUID PRIMARY KEY,
  sender_name TEXT NOT NULL,
  sender_business TEXT,
  sender_iban TEXT,
  sender_email TEXT NOT NULL,
  client_name TEXT NOT NULL,
  client_company TEXT,
  client_email TEXT NOT NULL,
  invoice_number TEXT NOT NULL,
  invoice_date DATE NOT NULL,
  due_date DATE NOT NULL,
  line_items JSONB NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  tax_rate DECIMAL(5,2) NOT NULL,
  tax_amount DECIMAL(10,2) NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  pdf_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_early_access_email ON early_access(email);
CREATE INDEX idx_invoices_created_at ON invoices(created_at);
CREATE INDEX idx_invoices_sender_email ON invoices(sender_email);
```

### 4. Resend Setup (Optional)

1. Sign up at [Resend](https://resend.com)
2. Get your API key from the dashboard
3. Add it to your `.env.local` file
4. Configure your domain (or use the default for testing)

### 5. Run Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to see the application.

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── waitlist/route.ts      # Waitlist email management
│   │   ├── invoice/route.ts       # Invoice generation API
│   │   └── send-email/route.ts    # Email sending API
│   ├── invoice/
│   │   └── page.tsx               # Invoice generator page
│   ├── globals.css                # Global styles
│   ├── layout.tsx                 # Root layout
│   └── page.tsx                   # Landing page
├── components/
│   ├── Layout.tsx                 # Main layout with navigation
│   └── InvoiceForm.tsx           # Invoice form component
└── lib/
    ├── supabase.ts               # Supabase client & types
    ├── pdfUtils.ts               # PDF generation utilities
    └── emailUtils.ts             # Email sending utilities
```

## 🎨 Brand Guidelines

- **Primary Colors**: Navy (#0C2340), Blue (#0F62FE)
- **Typography**: Inter font family
- **Design**: Minimalist, clean, sophisticated
- **Tone**: Professional, trustworthy, innovative

## 🔧 API Endpoints

### POST /api/waitlist
Save user email to early access waitlist.

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response:**
```json
{
  "message": "Successfully added to waitlist",
  "data": { "id": "uuid", "email": "user@example.com", "created_at": "timestamp" }
}
```

### POST /api/invoice
Generate PDF invoice from form data.

**Request:**
```json
{
  "sender_name": "John Doe",
  "client_name": "Jane Smith",
  "line_items": [...],
  // ... other invoice fields
}
```

**Response:**
```json
{
  "message": "Invoice generated successfully",
  "pdf": "base64_encoded_pdf",
  "filename": "invoice-INV-001.pdf"
}
```

### POST /api/send-email
Send invoice PDF via email.

**Request:**
```json
{
  "sender_email": "john@example.com",
  "client_email": "jane@client.com",
  // ... invoice data
}
```

**Response:**
```json
{
  "message": "Invoice sent successfully",
  "sentTo": "jane@client.com",
  "cc": "john@example.com"
}
```

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy!

### Manual Deployment

```bash
npm run build
npm start
```

## 🧪 Testing

```bash
# Run linting
npm run lint

# Type checking
npm run type-check

# Build test
npm run build
```

## 📊 Analytics

The app includes optional analytics widgets:
- Total invoiced amount display
- Invoice generation statistics
- Waitlist growth tracking

## 🔒 Security Features

- Client-side PDF generation (no server-side data storage)
- Input validation with Zod schemas
- Rate limiting on API endpoints
- Secure environment variable handling
- Supabase RLS (Row Level Security) ready

## 🎯 Future Enhancements

- User authentication system
- Dashboard with analytics
- Dark mode toggle
- Multi-language support
- Advanced invoice templates
- Payment integration
- Client management system

## 📞 Support

For questions or support, contact the SENIT BANK team.

---

**Built with love in Lisbon 💙 by SENIT BANK**

*Simple. Secure. Sophisticated.*