import { NextRequest, NextResponse } from 'next/server'
import { sendInvoiceEmail } from '@/lib/emailUtils'
import { generateInvoicePDF } from '@/lib/pdfUtils'
import { Invoice } from '@/lib/supabase'

/**
 * POST /api/send-email
 * Sends invoice PDF via email using Resend
 */
export async function POST(request: NextRequest) {
  try {
    const invoiceData: Invoice = await request.json()

    // Validate required fields
    if (!invoiceData.sender_email || !invoiceData.client_email) {
      return NextResponse.json(
        { message: 'Sender and client email addresses are required' },
        { status: 400 }
      )
    }

    // Check if Resend API key is configured
    if (!process.env.RESEND_API_KEY) {
      return NextResponse.json(
        { message: 'Email service not configured. Please contact support.' },
        { status: 503 }
      )
    }

    // Generate PDF
    const pdfBytes = await generateInvoicePDF(invoiceData)

    // Send email
    const success = await sendInvoiceEmail(invoiceData, pdfBytes, invoiceData.sender_email)

    if (success) {
      return NextResponse.json({
        message: 'Invoice sent successfully',
        sentTo: invoiceData.client_email,
        cc: invoiceData.sender_email
      })
    } else {
      return NextResponse.json(
        { message: 'Failed to send email. Please try again.' },
        { status: 500 }
      )
    }

  } catch (error) {
    console.error('Send email API error:', error)
    return NextResponse.json(
      { message: 'Internal server error' },
      { status: 500 }
    )
  }
}


