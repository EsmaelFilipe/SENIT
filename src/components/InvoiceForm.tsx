'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { toast } from 'react-hot-toast'
import { Plus, Trash2, Download, Mail } from 'lucide-react'
import { generateInvoicePDF, downloadPDF } from '@/lib/pdfUtils'
import { sendInvoiceEmail } from '@/lib/emailUtils'
import { Invoice } from '@/lib/supabase'

// Form validation schema
const invoiceSchema = z.object({
  sender_name: z.string().min(1, 'Sender name is required'),
  sender_business: z.string().optional(),
  sender_iban: z.string().optional(),
  sender_email: z.string().email('Valid email is required'),
  client_name: z.string().min(1, 'Client name is required'),
  client_company: z.string().optional(),
  client_email: z.string().email('Valid email is required'),
  invoice_number: z.string().min(1, 'Invoice number is required'),
  invoice_date: z.string().min(1, 'Invoice date is required'),
  due_date: z.string().min(1, 'Due date is required'),
  line_items: z.array(z.object({
    description: z.string().min(1, 'Description is required'),
    quantity: z.number().min(0.01, 'Quantity must be greater than 0'),
    unit_price: z.number().min(0, 'Unit price must be 0 or greater'),
    total: z.number(),
  })).min(1, 'At least one line item is required'),
  tax_rate: z.number().min(0).max(100),
})

type InvoiceFormData = z.infer<typeof invoiceSchema>

/**
 * Invoice form component with validation and PDF generation
 */
export default function InvoiceForm() {
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false)
  const [isSendingEmail, setIsSendingEmail] = useState(false)

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<InvoiceFormData>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      sender_name: '',
      sender_business: '',
      sender_iban: '',
      sender_email: '',
      client_name: '',
      client_company: '',
      client_email: '',
      invoice_number: `INV-${Date.now()}`,
      invoice_date: new Date().toISOString().split('T')[0],
      due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      line_items: [
        {
          description: '',
          quantity: 1,
          unit_price: 0,
          total: 0,
        },
      ],
      tax_rate: 23, // Portuguese VAT rate
    },
  })

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'line_items',
  })

  const watchedLineItems = watch('line_items')
  const watchedTaxRate = watch('tax_rate')

  // Calculate totals
  const subtotal = watchedLineItems.reduce((sum, item) => sum + (item.quantity * item.unit_price), 0)
  const taxAmount = (subtotal * watchedTaxRate) / 100
  const total = subtotal + taxAmount

  // Update line item totals when quantity or price changes
  const updateLineItemTotal = (index: number) => {
    const item = watchedLineItems[index]
    const newTotal = item.quantity * item.unit_price
    setValue(`line_items.${index}.total`, newTotal)
  }

  /**
   * Handles form submission and PDF generation
   */
  const onSubmit = async (data: InvoiceFormData) => {
    setIsGeneratingPDF(true)

    try {
      const invoiceData: Invoice = {
        id: crypto.randomUUID(),
        sender_name: data.sender_name,
        sender_business: data.sender_business || '',
        sender_iban: data.sender_iban || '',
        sender_email: data.sender_email,
        client_name: data.client_name,
        client_company: data.client_company || '',
        client_email: data.client_email,
        invoice_number: data.invoice_number,
        invoice_date: data.invoice_date,
        due_date: data.due_date,
        line_items: data.line_items.map(item => ({
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total: item.quantity * item.unit_price,
        })),
        subtotal,
        tax_rate: data.tax_rate,
        tax_amount: taxAmount,
        total,
        created_at: new Date().toISOString(),
      }

      // Generate PDF
      const pdfBytes = await generateInvoicePDF(invoiceData)
      
      // Download PDF
      downloadPDF(pdfBytes, `invoice-${data.invoice_number}.pdf`)
      
      toast.success('Invoice generated and downloaded successfully! 🎉')
    } catch (error) {
      console.error('Error generating PDF:', error)
      toast.error('Failed to generate PDF. Please try again.')
    } finally {
      setIsGeneratingPDF(false)
    }
  }

  /**
   * Handles sending invoice via email
   */
  const handleSendEmail = async (data: InvoiceFormData) => {
    setIsSendingEmail(true)

    try {
      const invoiceData: Invoice = {
        id: crypto.randomUUID(),
        sender_name: data.sender_name,
        sender_business: data.sender_business || '',
        sender_iban: data.sender_iban || '',
        sender_email: data.sender_email,
        client_name: data.client_name,
        client_company: data.client_company || '',
        client_email: data.client_email,
        invoice_number: data.invoice_number,
        invoice_date: data.invoice_date,
        due_date: data.due_date,
        line_items: data.line_items.map(item => ({
          description: item.description,
          quantity: item.quantity,
          unit_price: item.unit_price,
          total: item.quantity * item.unit_price,
        })),
        subtotal,
        tax_rate: data.tax_rate,
        tax_amount: taxAmount,
        total,
        created_at: new Date().toISOString(),
      }

      // Generate PDF
      const pdfBytes = await generateInvoicePDF(invoiceData)
      
      // Send email
      const success = await sendInvoiceEmail(invoiceData, pdfBytes, data.sender_email)
      
      if (success) {
        toast.success('Invoice sent successfully! 📧')
      } else {
        toast.error('Failed to send email. Please try again.')
      }
    } catch (error) {
      console.error('Error sending email:', error)
      toast.error('Failed to send email. Please try again.')
    } finally {
      setIsSendingEmail(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
      {/* Sender Information */}
      <div className="bg-white p-6 rounded-xl shadow-soft">
        <h3 className="text-lg font-semibold text-navy mb-4">Your Information</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Full Name *
            </label>
            <input
              {...register('sender_name')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
              placeholder="John Doe"
            />
            {errors.sender_name && (
              <p className="text-red-500 text-sm mt-1">{errors.sender_name.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Business Name
            </label>
            <input
              {...register('sender_business')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
              placeholder="Your Business Name"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email *
            </label>
            <input
              {...register('sender_email')}
              type="email"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
              placeholder="john@example.com"
            />
            {errors.sender_email && (
              <p className="text-red-500 text-sm mt-1">{errors.sender_email.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              IBAN
            </label>
            <input
              {...register('sender_iban')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
              placeholder="PT50 0000 0000 0000 0000 0000 0"
            />
          </div>
        </div>
      </div>

      {/* Client Information */}
      <div className="bg-white p-6 rounded-xl shadow-soft">
        <h3 className="text-lg font-semibold text-navy mb-4">Client Information</h3>
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Client Name *
            </label>
            <input
              {...register('client_name')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
              placeholder="Jane Smith"
            />
            {errors.client_name && (
              <p className="text-red-500 text-sm mt-1">{errors.client_name.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Company Name
            </label>
            <input
              {...register('client_company')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
              placeholder="Client Company"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Client Email *
            </label>
            <input
              {...register('client_email')}
              type="email"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
              placeholder="jane@clientcompany.com"
            />
            {errors.client_email && (
              <p className="text-red-500 text-sm mt-1">{errors.client_email.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Invoice Details */}
      <div className="bg-white p-6 rounded-xl shadow-soft">
        <h3 className="text-lg font-semibold text-navy mb-4">Invoice Details</h3>
        <div className="grid md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Invoice Number *
            </label>
            <input
              {...register('invoice_number')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
              placeholder="INV-001"
            />
            {errors.invoice_number && (
              <p className="text-red-500 text-sm mt-1">{errors.invoice_number.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Invoice Date *
            </label>
            <input
              {...register('invoice_date')}
              type="date"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
            />
            {errors.invoice_date && (
              <p className="text-red-500 text-sm mt-1">{errors.invoice_date.message}</p>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Due Date *
            </label>
            <input
              {...register('due_date')}
              type="date"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
            />
            {errors.due_date && (
              <p className="text-red-500 text-sm mt-1">{errors.due_date.message}</p>
            )}
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="bg-white p-6 rounded-xl shadow-soft">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold text-navy">Line Items</h3>
          <button
            type="button"
            onClick={() => append({ description: '', quantity: 1, unit_price: 0, total: 0 })}
            className="flex items-center gap-2 text-blue hover:text-navy transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Item
          </button>
        </div>

        <div className="space-y-4">
          {fields.map((field, index) => (
            <div key={field.id} className="grid md:grid-cols-5 gap-4 items-end">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <input
                  {...register(`line_items.${index}.description`)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
                  placeholder="Service description"
                />
                {errors.line_items?.[index]?.description && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.line_items[index]?.description?.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Quantity *
                </label>
                <input
                  {...register(`line_items.${index}.quantity`, { valueAsNumber: true })}
                  type="number"
                  step="0.01"
                  min="0"
                  onChange={(e) => {
                    register(`line_items.${index}.quantity`).onChange(e)
                    updateLineItemTotal(index)
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
                />
                {errors.line_items?.[index]?.quantity && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.line_items[index]?.quantity?.message}
                  </p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Unit Price *
                </label>
                <input
                  {...register(`line_items.${index}.unit_price`, { valueAsNumber: true })}
                  type="number"
                  step="0.01"
                  min="0"
                  onChange={(e) => {
                    register(`line_items.${index}.unit_price`).onChange(e)
                    updateLineItemTotal(index)
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
                />
                {errors.line_items?.[index]?.unit_price && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.line_items[index]?.unit_price?.message}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Total
                  </label>
                  <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-gray-700">
                    €{(watchedLineItems[index]?.quantity * watchedLineItems[index]?.unit_price || 0).toFixed(2)}
                  </div>
                </div>
                {fields.length > 1 && (
                  <button
                    type="button"
                    onClick={() => remove(index)}
                    className="p-2 text-red-500 hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
        {errors.line_items && (
          <p className="text-red-500 text-sm mt-2">{errors.line_items.message}</p>
        )}
      </div>

      {/* Tax Rate */}
      <div className="bg-white p-6 rounded-xl shadow-soft">
        <h3 className="text-lg font-semibold text-navy mb-4">Tax Settings</h3>
        <div className="max-w-xs">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Tax Rate (%)
          </label>
          <input
            {...register('tax_rate', { valueAsNumber: true })}
            type="number"
            min="0"
            max="100"
            step="0.01"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
          />
          {errors.tax_rate && (
            <p className="text-red-500 text-sm mt-1">{errors.tax_rate.message}</p>
          )}
        </div>
      </div>

      {/* Totals */}
      <div className="bg-white p-6 rounded-xl shadow-soft">
        <h3 className="text-lg font-semibold text-navy mb-4">Invoice Summary</h3>
        <div className="max-w-md ml-auto space-y-2">
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium">€{subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Tax ({watchedTaxRate}%):</span>
            <span className="font-medium">€{taxAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-semibold text-navy border-t pt-2">
            <span>Total:</span>
            <span>€{total.toFixed(2)}</span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button
          type="submit"
          disabled={isGeneratingPDF}
          className="flex items-center justify-center gap-2 bg-blue text-white px-8 py-3 rounded-lg font-semibold hover:bg-navy transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-5 h-5" />
          {isGeneratingPDF ? 'Generating...' : 'Download PDF'}
        </button>
        
        <button
          type="button"
          onClick={handleSubmit(handleSendEmail)}
          disabled={isSendingEmail}
          className="flex items-center justify-center gap-2 bg-gray-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Mail className="w-5 h-5" />
          {isSendingEmail ? 'Sending...' : 'Send via Email'}
        </button>
      </div>
    </form>
  )
}
