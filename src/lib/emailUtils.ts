import { Resend } from 'resend'
import { Invoice } from './supabase'

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null

/**
 * Sends an invoice PDF via email
 * @param invoiceData - The invoice data
 * @param pdfBytes - The PDF bytes to attach
 * @param senderEmail - The sender's email address
 * @returns Promise<boolean> - Success status
 */
export async function sendInvoiceEmail(
  invoiceData: Invoice,
  pdfBytes: Uint8Array,
  senderEmail: string
): Promise<boolean> {
  try {
    if (!resend) {
      console.error('Resend API key not configured')
      return false
    }

    const pdfBuffer = Buffer.from(pdfBytes) as Buffer

    const { data, error } = await resend.emails.send({
      from: 'SENIT <noreply@senitbank.com>',
      to: [invoiceData.client_email],
      cc: [senderEmail],
      subject: `Invoice #${invoiceData.invoice_number} from ${invoiceData.sender_name}`,
      html: generateInvoiceEmailHTML(invoiceData),
      attachments: [
        {
          filename: `invoice-${invoiceData.invoice_number}.pdf`,
          content: pdfBuffer,
        },
      ],
    })

    if (error) {
      console.error('Error sending email:', error)
      return false
    }

    console.log('Email sent successfully:', data)
    return true
  } catch (error) {
    console.error('Error sending email:', error)
    return false
  }
}

/**
 * Generates HTML content for invoice email
 * @param invoiceData - The invoice data
 * @returns string - HTML email content
 */
function generateInvoiceEmailHTML(invoiceData: Invoice): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Invoice #${invoiceData.invoice_number}</title>
        <style>
          body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
          }
          .header {
            background: linear-gradient(135deg, #0C2340 0%, #0F62FE 100%);
            color: white;
            padding: 30px;
            border-radius: 8px;
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            font-size: 28px;
            font-weight: bold;
            margin-bottom: 10px;
          }
          .tagline {
            font-size: 14px;
            opacity: 0.9;
          }
          .content {
            background: #f8f9fa;
            padding: 30px;
            border-radius: 8px;
            margin-bottom: 20px;
          }
          .invoice-details {
            background: white;
            padding: 20px;
            border-radius: 6px;
            margin-bottom: 20px;
            border-left: 4px solid #0F62FE;
          }
          .amount {
            font-size: 24px;
            font-weight: bold;
            color: #0C2340;
            text-align: center;
            margin: 20px 0;
          }
          .footer {
            text-align: center;
            color: #666;
            font-size: 12px;
            margin-top: 30px;
          }
          .button {
            display: inline-block;
            background: #0F62FE;
            color: white;
            padding: 12px 24px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 500;
            margin: 20px 0;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="logo">SENIT</div>
          <div class="tagline">Simple. Secure. Sophisticated.</div>
        </div>
        
        <div class="content">
          <h2>Invoice #${invoiceData.invoice_number}</h2>
          
          <div class="invoice-details">
            <p><strong>From:</strong> ${invoiceData.sender_name}</p>
            ${invoiceData.sender_business ? `<p><strong>Business:</strong> ${invoiceData.sender_business}</p>` : ''}
            <p><strong>Email:</strong> ${invoiceData.sender_email}</p>
            ${invoiceData.sender_iban ? `<p><strong>IBAN:</strong> ${invoiceData.sender_iban}</p>` : ''}
          </div>
          
          <div class="invoice-details">
            <p><strong>To:</strong> ${invoiceData.client_name}</p>
            ${invoiceData.client_company ? `<p><strong>Company:</strong> ${invoiceData.client_company}</p>` : ''}
            <p><strong>Email:</strong> ${invoiceData.client_email}</p>
          </div>
          
          <div class="invoice-details">
            <p><strong>Invoice Date:</strong> ${new Date(invoiceData.invoice_date).toLocaleDateString()}</p>
            <p><strong>Due Date:</strong> ${new Date(invoiceData.due_date).toLocaleDateString()}</p>
          </div>
          
          <div class="amount">
            Total Amount: €${invoiceData.total.toFixed(2)}
          </div>
          
          <p>Please find the detailed invoice attached as a PDF. If you have any questions, please don't hesitate to contact us.</p>
          
          <p>Thank you for your business!</p>
        </div>
        
        <div class="footer">
          <p>Built with love in Lisbon 💙 by SENIT BANK</p>
          <p>This email was sent via SENIT's smart invoicing platform.</p>
        </div>
      </body>
    </html>
  `
}
