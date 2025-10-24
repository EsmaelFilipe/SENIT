# SENIT Environment Setup Guide

## Required Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# Supabase Configuration (Required)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Resend Email Configuration (Optional - for email functionality)
RESEND_API_KEY=re_your_resend_api_key

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to Settings > API to get your URL and keys
3. Run the SQL commands from the README.md in the SQL editor

## Resend Setup (Optional)

1. Sign up at [resend.com](https://resend.com)
2. Get your API key from the dashboard
3. Configure your domain for production use

## Development

```bash
npm run dev
```

## Production Build

```bash
npm run build
npm start
```

## Deployment

The app is ready for deployment on:
- Vercel (recommended)
- Netlify
- Any Node.js hosting platform

Make sure to set all environment variables in your deployment platform.

