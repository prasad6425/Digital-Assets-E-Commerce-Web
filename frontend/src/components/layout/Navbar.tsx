import React from 'react';
import Link from 'next/link';
import { useCart } from '@/lib/CartContext';
import { Button } from '@/components/ui/button';

export const Navbar = () => {
  const { cart } = useCart();

  return (
    <nav className="w-full bg-white border-b border-[#E9ECEF] sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center">
            <Link href="/" className="text-xl font-bold text-[#0066FF]">
              CreatorVault
            </Link>
          </div>

          {/* Center Search (Hidden on mobile) */}
          <div className="hidden md:flex flex-1 justify-center px-8">
            <div className="w-full max-w-[32rem] relative group">
              <input
                type="text"
                placeholder="Search templates, presets, ebooks..."
                className="w-full pl-11 pr-4 py-2.5 rounded-full border border-[#DDE2E5] bg-[#F8F9FA] focus:outline-none focus:ring-2 focus:ring-[#0066FF]/50 focus:border-[#0066FF] focus:bg-white transition-all text-[15px] text-[#1A1A1A] placeholder-gray-500 shadow-sm group-hover:border-gray-300"
              />
              <svg className="w-5 h-5 text-gray-400 absolute left-3.5 top-3 transition-colors group-hover:text-gray-500 group-focus-within:text-[#0066FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </div>

          {/* Right side links */}
          <div className="flex items-center gap-5">
            <Link href="/products" className="text-[15px] font-semibold text-[#424656] hover:text-[#0066FF] transition-colors hidden sm:block">
              Browse
            </Link>
            
            <Link href="/cart" className="relative p-2 text-gray-600 hover:text-[#0066FF] hover:bg-blue-50 rounded-full transition-all active:scale-95 flex items-center justify-center group">
              <svg className="w-6 h-6 transition-transform group-hover:-translate-y-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {cart.length > 0 && (
                <span className="absolute top-0 right-0 inline-flex items-center justify-center px-1.5 py-0.5 text-[10px] font-bold leading-none text-white transform translate-x-1/4 -translate-y-1/4 bg-[#0066FF] rounded-full shadow-sm">
                  {cart.length}
                </span>
              )}
            </Link>

            <div className="hidden sm:flex gap-3 ml-2 items-center">
              <Link href="/login">
                <Button variant="ghost" size="sm" className="font-semibold px-4">Log In</Button>
              </Link>
              <Link href="/register">
                <Button variant="primary" size="sm" className="font-semibold px-5 shadow-sm hover:shadow">Sign Up</Button>
              </Link>
            </div>
          </div>

        </div>
      </div>
    </nav>
  );
};
