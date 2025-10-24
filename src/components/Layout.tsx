'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

interface LayoutProps {
  children: React.ReactNode
}

/**
 * Main layout component with SENIT branding and navigation
 * @param children - The page content to render
 */
export default function Layout({ children }: LayoutProps) {
  const pathname = usePathname()

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-navy to-blue rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">S</span>
              </div>
              <span className="text-xl font-bold text-navy">SENIT</span>
            </Link>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <Link
                href="/"
                className={`text-sm font-medium transition-colors ${
                  pathname === '/'
                    ? 'text-blue'
                    : 'text-gray-600 hover:text-navy'
                }`}
              >
                Home
              </Link>
              <Link
                href="/invoice"
                className={`text-sm font-medium transition-colors ${
                  pathname === '/invoice'
                    ? 'text-blue'
                    : 'text-gray-600 hover:text-navy'
                }`}
              >
                Generate Invoice
              </Link>
            </nav>

            {/* Mobile menu button */}
            <div className="md:hidden">
              <button
                type="button"
                className="text-gray-600 hover:text-navy focus:outline-none focus:text-navy"
                aria-label="Open menu"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <p className="text-sm text-gray-600">
              Built with love in Lisbon 💙 by{' '}
              <span className="font-semibold text-navy">SENIT BANK</span>
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Simple. Secure. Sophisticated.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}

