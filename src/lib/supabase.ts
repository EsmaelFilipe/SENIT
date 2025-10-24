import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database types
export interface EarlyAccess {
  id: string
  email: string
  created_at: string
}

export interface Invoice {
  id: string
  sender_name: string
  sender_business: string
  sender_iban: string
  sender_email: string
  client_name: string
  client_company: string
  client_email: string
  invoice_number: string
  invoice_date: string
  due_date: string
  line_items: LineItem[]
  subtotal: number
  tax_rate: number
  tax_amount: number
  total: number
  pdf_url?: string
  created_at: string
}

export interface LineItem {
  description: string
  quantity: number
  unit_price: number
  total: number
}
