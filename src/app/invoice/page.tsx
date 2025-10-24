'use client'

import Layout from '@/components/Layout'
import InvoiceForm from '@/components/InvoiceForm'

/**
 * Invoice generator page
 */
export default function InvoicePage() {
  return (
    <Layout>
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <div className="text-center mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-navy mb-4">
              Generate Invoice
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Create professional invoices in minutes. Fill out the form below and download your PDF instantly.
            </p>
          </div>

          {/* Invoice Form */}
          <InvoiceForm />

          {/* Help Section */}
          <div className="mt-12 bg-white p-6 rounded-xl shadow-soft">
            <h3 className="text-lg font-semibold text-navy mb-4">Need Help?</h3>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Tips for Better Invoices</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• Use clear, descriptive service names</li>
                  <li>• Include your IBAN for easy payments</li>
                  <li>• Set realistic due dates (30 days is standard)</li>
                  <li>• Double-check all amounts before sending</li>
                </ul>
              </div>
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Common Questions</h4>
                <ul className="text-sm text-gray-600 space-y-1">
                  <li>• PDFs are generated client-side for privacy</li>
                  <li>• Email sending requires Resend API setup</li>
                  <li>• Tax rates can be customized per invoice</li>
                  <li>• All data stays secure and private</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}




