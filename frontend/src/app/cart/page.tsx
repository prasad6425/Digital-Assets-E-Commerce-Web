'use client';

import React from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/CartContext';

export default function CartPage() {
  const { cart, removeFromCart, subtotal, tax, total } = useCart();

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-[#1A1A1A] mb-8">Your Cart</h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Cart Items */}
          <div className="lg:col-span-8">
            <div className="bg-white rounded-2xl border border-[#E9ECEF] overflow-hidden shadow-sm">
              <div className="px-6 py-4 border-b border-[#E9ECEF] flex justify-between font-semibold text-gray-500">
                <span>Product</span>
                <span>Price</span>
              </div>
              
              <div className="divide-y divide-[#E9ECEF]">
                {cart.length === 0 ? (
                  <div className="p-12 text-center text-gray-500">
                    <p className="mb-4">Your cart is empty.</p>
                    <Link href="/products">
                      <Button variant="outline">Browse Store</Button>
                    </Link>
                  </div>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
                      <div className="flex items-center gap-4">
                        <div className="w-24 h-24 rounded-lg overflow-hidden border border-[#E9ECEF] flex-shrink-0 bg-gray-100">
                          <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <h3 className="font-bold text-[#1A1A1A] text-lg">{item.title}</h3>
                          <p className="text-gray-500 text-sm mb-2">by {item.creator}</p>
                          <button onClick={() => removeFromCart(item.id)} className="text-sm font-medium text-red-500 hover:text-red-700 transition-colors">Remove</button>
                        </div>
                      </div>
                      
                      <div className="font-bold text-xl text-[#1A1A1A]">
                        ₹{item.price}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
          
          {/* Order Summary */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-2xl border border-[#E9ECEF] p-6 sticky top-24 shadow-sm">
              <h2 className="text-xl font-bold text-[#1A1A1A] mb-6">Order Summary</h2>
              
              <div className="space-y-4 mb-6 text-[#424656]">
                <div className="flex justify-between">
                  <span>Subtotal ({cart.length} items)</span>
                  <span className="font-medium">₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST (18%)</span>
                  <span className="font-medium">₹{tax.toFixed(2)}</span>
                </div>
              </div>
              
              <div className="border-t border-[#E9ECEF] pt-4 mb-6">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-bold text-[#1A1A1A] text-lg">Total</span>
                  <span className="font-bold text-[#1A1A1A] text-2xl">₹{total.toFixed(2)}</span>
                </div>
                <p className="text-xs text-right text-gray-500">Including taxes</p>
              </div>
              
              <Link href="/checkout">
                <Button size="lg" fullWidth disabled={cart.length === 0}>
                  Proceed to Checkout
                </Button>
              </Link>
              
              <div className="mt-6 flex items-center justify-center gap-2 text-sm text-gray-500">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Secure checkout
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
