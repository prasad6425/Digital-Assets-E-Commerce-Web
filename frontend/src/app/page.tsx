'use client';

import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0055D4] to-[#003B99] text-white">
        <div className="absolute top-0 right-0 -mr-20 -mt-20 w-[40rem] h-[40rem] bg-white opacity-10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-[30rem] h-[30rem] bg-[#00E5FF] opacity-10 rounded-full blur-3xl"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 relative z-10">
          <div className="text-center max-w-4xl mx-auto flex flex-col items-center">
            <span className="bg-white/10 text-white border border-white/20 px-5 py-2 rounded-full text-sm font-semibold mb-8 backdrop-blur-md shadow-sm">
              ✨ The easiest way to sell digital products
            </span>
            
            <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-[1.15]">
              Turn your audience into <br className="hidden md:block"/> a business.
            </h1>
            
            <p className="text-xl md:text-2xl text-blue-50 mb-10 max-w-2xl leading-relaxed opacity-95">
              Sell templates, presets, e-books, and courses directly to your audience. No coding required. Get paid instantly.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto justify-center">
              <Link href="/register">
                <Button variant="white" size="lg" className="h-14 px-8 text-lg w-full sm:w-auto shadow-lg hover:shadow-xl">
                  Start Selling for Free
                </Button>
              </Link>
              <Link href="/products">
                <Button variant="whiteOutline" size="lg" className="h-14 px-8 text-lg w-full sm:w-auto">
                  Browse Store
                </Button>
              </Link>
            </div>
            <p className="text-sm text-blue-100 mt-6 font-medium">No credit card required. 0% fees on your first ₹5,000.</p>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-24 bg-[#F8F9FA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-[#1A1A1A] mb-4">Everything you need to succeed</h2>
            <p className="text-lg text-gray-500 max-w-2xl mx-auto">CreatorVault gives you the premium tools required to run a digital storefront on autopilot.</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-10">
            {/* Feature 1 */}
            <div className="bg-white p-8 rounded-2xl border border-[#E9ECEF] shadow-sm hover:-translate-y-1 transition-transform">
              <div className="w-14 h-14 bg-blue-50 text-[#0066FF] rounded-xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#1A1A1A] mb-3">Secure File Hosting</h3>
              <p className="text-[#424656] leading-relaxed">We securely host your large files and automatically generate expiring download links for buyers.</p>
            </div>

            {/* Feature 2 */}
            <div className="bg-white p-8 rounded-2xl border border-[#E9ECEF] shadow-sm hover:-translate-y-1 transition-transform">
              <div className="w-14 h-14 bg-green-50 text-[#00B88A] rounded-xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#1A1A1A] mb-3">Instant Payouts</h3>
              <p className="text-[#424656] leading-relaxed">Integrated directly with Razorpay. Money goes straight to your bank account with industry-low fees.</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-white p-8 rounded-2xl border border-[#E9ECEF] shadow-sm hover:-translate-y-1 transition-transform">
              <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center mb-6">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-[#1A1A1A] mb-3">Powerful Analytics</h3>
              <p className="text-[#424656] leading-relaxed">Track views, conversion rates, and total sales. Understand your audience and grow your revenue.</p>
            </div>
          </div>
        </div>
      </div>
      
      {/* CTA Section */}
      <div className="py-24 bg-white border-t border-[#E9ECEF]">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold text-[#1A1A1A] mb-6">Ready to monetize your audience?</h2>
          <p className="text-xl text-gray-500 mb-10">Join thousands of creators who are building independent businesses.</p>
          <Link href="/register">
            <Button size="lg" className="h-14 px-10 text-lg font-bold">Create Your Free Store</Button>
          </Link>
        </div>
      </div>

    </div>
  );
}
