'use client'

import { useState } from 'react'
import Link from 'next/link'
import { toast } from 'react-hot-toast'
import Layout from '@/components/Layout'

/**
 * Landing page component with hero section and email capture
 */
export default function Home() {
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  /**
   * Handles email submission for the waitlist
   */
  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/waitlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      })

      if (response.ok) {
        toast.success('Welcome to the SENIT waitlist! 🎉')
        setEmail('')
      } else {
        const error = await response.json()
        toast.error(error.message || 'Something went wrong. Please try again.')
      }
      } catch {
        toast.error('Something went wrong. Please try again.')
      } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-navy via-navy to-blue text-white overflow-hidden">
        <div className="absolute inset-0 bg-black opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6">
              Smart invoicing for freelancers
            </h1>
            <p className="text-xl sm:text-2xl text-blue-100 mb-8 max-w-3xl mx-auto">
              Simple. Secure. Borderless.
            </p>
            <p className="text-lg text-blue-200 mb-12 max-w-2xl mx-auto">
              Join early users and get notified when SENIT BANK launches. 
              Generate professional invoices, export PDFs, and streamline your freelance business.
            </p>
            
            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-16">
              <Link
                href="/invoice"
                className="bg-white text-navy px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-colors shadow-lg"
              >
                Generate Invoice
              </Link>
              <button
                onClick={() => document.getElementById('waitlist')?.scrollIntoView({ behavior: 'smooth' })}
                className="border-2 border-white text-white px-8 py-4 rounded-lg font-semibold text-lg hover:bg-white hover:text-navy transition-colors"
              >
                Join Waitlist
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-navy mb-4">
              Why Choose SENIT?
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Built for freelancers who value simplicity, security, and sophistication.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-xl shadow-soft">
              <div className="w-12 h-12 bg-blue bg-opacity-10 rounded-lg flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-navy mb-4">Professional Invoices</h3>
              <p className="text-gray-600">
                Create beautiful, professional invoices in minutes with our intuitive form builder.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-soft">
              <div className="w-12 h-12 bg-blue bg-opacity-10 rounded-lg flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-navy mb-4">Secure & Private</h3>
              <p className="text-gray-600">
                Your data is protected with bank-grade security. We never share your information.
              </p>
            </div>

            <div className="bg-white p-8 rounded-xl shadow-soft">
              <div className="w-12 h-12 bg-blue bg-opacity-10 rounded-lg flex items-center justify-center mb-6">
                <svg className="w-6 h-6 text-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-navy mb-4">Lightning Fast</h3>
              <p className="text-gray-600">
                Generate and download PDF invoices instantly. No waiting, no delays.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Email Capture Section */}
      <section id="waitlist" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-navy mb-4">
            Join the SENIT Revolution
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
            Be among the first to experience SENIT BANK&apos;s smart banking ecosystem. 
            Get early access to advanced features and exclusive benefits.
          </p>

          <form onSubmit={handleEmailSubmit} className="max-w-md mx-auto">
            <div className="flex flex-col sm:flex-row gap-4">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue focus:border-transparent"
                disabled={isSubmitting}
              />
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-navy text-white px-8 py-3 rounded-lg font-semibold hover:bg-blue transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Joining...' : 'Join Waitlist'}
              </button>
            </div>
          </form>

          <p className="text-sm text-gray-500 mt-4">
            We&apos;ll never spam you. Unsubscribe anytime.
          </p>
        </div>
      </section>

      {/* Preview Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-navy mb-4">
              See SENIT in Action
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Experience the future of invoicing with our smart, intuitive platform.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-nav p-8 max-w-4xl mx-auto">
            <div className="bg-gray-100 rounded-lg p-8 text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-navy to-blue rounded-lg flex items-center justify-center mx-auto mb-4">
                <span className="text-white font-bold text-2xl">S</span>
              </div>
              <h3 className="text-xl font-semibold text-navy mb-2">Invoice Preview</h3>
              <p className="text-gray-600 mb-6">
                Professional invoices generated in seconds
              </p>
              <Link
                href="/invoice"
                className="inline-block bg-blue text-white px-6 py-3 rounded-lg font-semibold hover:bg-navy transition-colors"
              >
                Try It Now
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  )
}
