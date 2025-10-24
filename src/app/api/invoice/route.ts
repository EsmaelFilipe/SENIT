import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { generateInvoicePDF } from '@/lib/pdfUtils'
import { Invoice } from '@/lib/supabase'

/**
 * POST /api/invoice
 * Generates PDF and optionally saves invoice data
 */
export async function POST(request: NextRequest) {
  try {
    const invoiceData: Invoice = await request.json()

    // Validate required fields
    if (!invoiceData.sender_name || !invoiceData.client_name || !invoiceData.client_email) {
      return NextResponse.json(
        { message: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Generate PDF
    const pdfBytes = await generateInvoicePDF(invoiceData)
    const pdfBase64 = Buffer.from(pdfBytes).toString('base64')

    // Save invoice to database (optional)
    const { error } = await supabase
      .from('invoices')
      .insert([
        {
          id: invoiceData.id,
          sender_name: invoiceData.sender_name,
          sender_business: invoiceData.sender_business,
          sender_iban: invoiceData.sender_iban,
          sender_email: invoiceData.sender_email,
          client_name: invoiceData.client_name,
          client_company: invoiceData.client_company,
          client_email: invoiceData.client_email,
          invoice_number: invoiceData.invoice_number,
          invoice_date: invoiceData.invoice_date,
          due_date: invoiceData.due_date,
          line_items: invoiceData.line_items,
          subtotal: invoiceData.subtotal,
          tax_rate: invoiceData.tax_rate,
          tax_amount: invoiceData.tax_amount,
          total: invoiceData.total,
          created_at: invoiceData.created_at,
        },
      ])
      .select()

    if (error) {
      console.error('Supabase error:', error)
      // Continue even if database save fails
    }

    return NextResponse.json({
      message: 'Invoice generated successfully',
      pdf: pdfBase64,
      filename: `invoice-${invoiceData.invoice_number}.pdf`,
      invoiceId: invoiceData.id
    })

  } catch (error) {
    console.error('Invoice API error:', error)
    return NextResponse.json(
      { message: 'Failed to generate invoice' },
      { status: 500 }
    )
  }
}

/**
 * GET /api/invoice
 * Returns invoice statistics (for admin use)
 */
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('invoices')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Supabase error:', error)
      return NextResponse.json(
        { message: 'Failed to fetch invoices' },
        { status: 500 }
      )
    }

    // Calculate total invoiced amount
    const totalInvoiced = data?.reduce((sum, invoice) => sum + invoice.total, 0) || 0

    return NextResponse.json({
      count: data?.length || 0,
      totalInvoiced: totalInvoiced,
      invoices: data || []
    })

  } catch (error) {
    console.error('Invoice GET API error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}
