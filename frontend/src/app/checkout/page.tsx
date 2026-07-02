'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useCart } from '@/lib/CartContext';
import api from '@/lib/api';

export default function CheckoutPage() {
  const router = useRouter();
  const { total, clearCart, cart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState('');

  // Redirect if cart is empty
  useEffect(() => {
    if (cart.length === 0 && !isProcessing) {
      router.push('/cart');
    }
  }, [cart, router, isProcessing]);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setError('');
    
    try {
      await api.post('/orders', {
        items: cart,
        totalAmount: total
      });
      clearCart();
      alert('Payment successful! Redirecting to your purchases...');
      router.push('/purchases');
    } catch (err: any) {
      console.error('Checkout failed', err);
      setError(err.response?.data?.error || 'Failed to process payment');
      setIsProcessing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <Navbar />
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="text-3xl font-bold text-[#1A1A1A] mb-8 text-center">Secure Checkout</h1>
        
        <div className="bg-white rounded-2xl border border-[#E9ECEF] overflow-hidden shadow-sm">
          <div className="p-8 border-b border-[#E9ECEF] bg-gray-50 flex justify-between items-center">
            <div>
              <p className="text-sm font-medium text-gray-500 mb-1">Amount to pay</p>
              <h2 className="text-3xl font-bold text-[#1A1A1A]">₹{total.toFixed(2)}</h2>
            </div>
            <div className="bg-white p-3 rounded-lg border border-[#E9ECEF]">
              <span className="font-bold text-[#0066FF]">CreatorVault</span>
            </div>
          </div>
          
          <div className="p-8">
            <h3 className="text-xl font-bold text-[#1A1A1A] mb-6">Payment Details (Mock)</h3>
            
            <form onSubmit={handleCheckout} className="space-y-6">
              <Input
                label="Cardholder Name"
                placeholder="John Doe"
                required
                defaultValue="John Doe"
              />
              
              <Input
                label="Card Number"
                placeholder="4111 1111 1111 1111"
                required
                defaultValue="4111 1111 1111 1111"
              />
              
              <div className="grid grid-cols-2 gap-6">
                <Input
                  label="Expiry Date"
                  placeholder="MM/YY"
                  required
                  defaultValue="12/25"
                />
                <Input
                  label="CVV"
                  placeholder="123"
                  type="password"
                  required
                  defaultValue="123"
                  maxLength={3}
                />
              </div>
              
              <div className="pt-6">
                <Button type="submit" size="lg" fullWidth disabled={isProcessing}>
                  {isProcessing ? 'Processing Payment...' : `Pay ₹${total.toFixed(2)} Securely`}
                </Button>
              </div>
              
              <div className="flex justify-center items-center gap-4 mt-6 grayscale opacity-60">
                {/* Mock card logos */}
                <div className="h-8 w-12 bg-gray-200 rounded"></div>
                <div className="h-8 w-12 bg-gray-200 rounded"></div>
                <div className="h-8 w-12 bg-gray-200 rounded"></div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
