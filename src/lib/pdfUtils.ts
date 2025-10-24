import { PDFDocument, rgb, StandardFonts } from 'pdf-lib'
import { Invoice, LineItem } from './supabase'

/**
 * Generates a PDF invoice from invoice data
 * @param invoiceData - The invoice data to generate PDF from
 * @returns Promise<Uint8Array> - The generated PDF as bytes
 */
export async function generateInvoicePDF(invoiceData: Invoice): Promise<Uint8Array> {
  // Create a new PDF document
  const pdfDoc = await PDFDocument.create()
  const page = pdfDoc.addPage([595.28, 841.89]) // A4 size
  const { width, height } = page.getSize()

  // Load fonts
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica)
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold)

  // Colors
  const navyColor = rgb(0.047, 0.137, 0.251) // #0C2340
  const grayColor = rgb(0.4, 0.4, 0.4)

  // Header
  page.drawText('SENIT', {
    x: 50,
    y: height - 50,
    size: 24,
    font: boldFont,
    color: navyColor,
  })

  page.drawText('Simple. Secure. Sophisticated.', {
    x: 50,
    y: height - 75,
    size: 10,
    font: font,
    color: grayColor,
  })

  // Invoice title
  page.drawText('INVOICE', {
    x: width - 150,
    y: height - 50,
    size: 20,
    font: boldFont,
    color: navyColor,
  })

  // Invoice number and dates
  page.drawText(`Invoice #: ${invoiceData.invoice_number}`, {
    x: width - 150,
    y: height - 75,
    size: 10,
    font: font,
    color: grayColor,
  })

  page.drawText(`Date: ${new Date(invoiceData.invoice_date).toLocaleDateString()}`, {
    x: width - 150,
    y: height - 90,
    size: 10,
    font: font,
    color: grayColor,
  })

  page.drawText(`Due: ${new Date(invoiceData.due_date).toLocaleDateString()}`, {
    x: width - 150,
    y: height - 105,
    size: 10,
    font: font,
    color: grayColor,
  })

  // Sender info
  let yPos = height - 150
  page.drawText('From:', {
    x: 50,
    y: yPos,
    size: 12,
    font: boldFont,
    color: navyColor,
  })
  yPos -= 20

  page.drawText(invoiceData.sender_name, {
    x: 50,
    y: yPos,
    size: 10,
    font: font,
    color: grayColor,
  })
  yPos -= 15

  if (invoiceData.sender_business) {
    page.drawText(invoiceData.sender_business, {
      x: 50,
      y: yPos,
      size: 10,
      font: font,
      color: grayColor,
    })
    yPos -= 15
  }

  page.drawText(invoiceData.sender_email, {
    x: 50,
    y: yPos,
    size: 10,
    font: font,
    color: grayColor,
  })
  yPos -= 15

  if (invoiceData.sender_iban) {
    page.drawText(`IBAN: ${invoiceData.sender_iban}`, {
      x: 50,
      y: yPos,
      size: 10,
      font: font,
      color: grayColor,
    })
    yPos -= 30
  }

  // Client info
  page.drawText('To:', {
    x: 50,
    y: yPos,
    size: 12,
    font: boldFont,
    color: navyColor,
  })
  yPos -= 20

  page.drawText(invoiceData.client_name, {
    x: 50,
    y: yPos,
    size: 10,
    font: font,
    color: grayColor,
  })
  yPos -= 15

  if (invoiceData.client_company) {
    page.drawText(invoiceData.client_company, {
      x: 50,
      y: yPos,
      size: 10,
      font: font,
      color: grayColor,
    })
    yPos -= 15
  }

  page.drawText(invoiceData.client_email, {
    x: 50,
    y: yPos,
    size: 10,
    font: font,
    color: grayColor,
  })

  // Line items table
  yPos = height - 350
  const tableLeft = 50

  // Table headers
  page.drawText('Description', {
    x: tableLeft,
    y: yPos,
    size: 10,
    font: boldFont,
    color: navyColor,
  })
  page.drawText('Qty', {
    x: tableLeft + 300,
    y: yPos,
    size: 10,
    font: boldFont,
    color: navyColor,
  })
  page.drawText('Unit Price', {
    x: tableLeft + 350,
    y: yPos,
    size: 10,
    font: boldFont,
    color: navyColor,
  })
  page.drawText('Total', {
    x: tableLeft + 450,
    y: yPos,
    size: 10,
    font: boldFont,
    color: navyColor,
  })

  yPos -= 20

  // Draw line items
  invoiceData.line_items.forEach((item: LineItem) => {
    page.drawText(item.description, {
      x: tableLeft,
      y: yPos,
      size: 10,
      font: font,
      color: grayColor,
    })
    page.drawText(item.quantity.toString(), {
      x: tableLeft + 300,
      y: yPos,
      size: 10,
      font: font,
      color: grayColor,
    })
    page.drawText(`E${item.unit_price.toFixed(2)}`, {
      x: tableLeft + 350,
      y: yPos,
      size: 10,
      font: font,
      color: grayColor,
    })
    page.drawText(`E${item.total.toFixed(2)}`, {
      x: tableLeft + 450,
      y: yPos,
      size: 10,
      font: font,
      color: grayColor,
    })
    yPos -= 20
  })

  // Totals section
  yPos -= 20
  const totalsY = yPos

  page.drawText(`Subtotal: E${invoiceData.subtotal.toFixed(2)}`, {
    x: tableLeft + 350,
    y: totalsY,
    size: 10,
    font: font,
    color: grayColor,
  })

  page.drawText(`Tax (${invoiceData.tax_rate}%): E${invoiceData.tax_amount.toFixed(2)}`, {
    x: tableLeft + 350,
    y: totalsY - 15,
    size: 10,
    font: font,
    color: grayColor,
  })

  page.drawText(`Total: E${invoiceData.total.toFixed(2)}`, {
    x: tableLeft + 350,
    y: totalsY - 35,
    size: 12,
    font: boldFont,
    color: navyColor,
  })

  // Footer
  page.drawText('Built with love in Lisbon by SENIT BANK', {
    x: 50,
    y: 50,
    size: 8,
    font: font,
    color: grayColor,
  })

  // Return the PDF as bytes
  return await pdfDoc.save()
}

/**
 * Downloads a PDF blob as a file
 * @param pdfBytes - The PDF bytes
 * @param filename - The filename for the download
 */
export function downloadPDF(pdfBytes: Uint8Array, filename: string): void {
  // Convert Uint8Array to ArrayBuffer for Blob constructor
  const arrayBuffer = new ArrayBuffer(pdfBytes.length)
  const view = new Uint8Array(arrayBuffer)
  view.set(pdfBytes)
  const blob = new Blob([arrayBuffer], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
