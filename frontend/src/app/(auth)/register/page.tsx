'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/lib/AuthContext';
import api from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  
  const [role, setRole] = useState<'customer' | 'creator'>('customer');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    
    try {
      const response = await api.post('/auth/register', {
        ...formData,
        role: role.toUpperCase() // 'CUSTOMER' or 'CREATOR'
      });
      
      const { user, accessToken, refreshToken } = response.data;
      
      // Use the AuthContext login function to save session
      login(accessToken, refreshToken, user);
      
      // Redirect based on role
      if (user.role === 'CREATOR') {
        router.push('/dashboard');
      } else {
        router.push('/products');
      }
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create account. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full">
      {/* Left Side - Visual */}
      <div className="hidden lg:flex flex-col w-[60%] bg-gradient-to-br from-[#0066FF] to-[#0047B3] p-12 text-white justify-center relative overflow-hidden">
        <div className="z-10 max-w-lg">
          <Link href="/" className="text-3xl font-bold mb-8 block">
            CreatorVault
          </Link>
          <h1 className="text-5xl font-bold mb-6 leading-tight">
            Join thousands of creators
          </h1>
          <p className="text-xl text-blue-100 mb-12">
            Start selling or buying premium digital assets today. The best tools for your next project.
          </p>
        </div>
        <div className="absolute top-1/4 right-[-10%] w-96 h-96 bg-white opacity-5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-10%] left-1/4 w-80 h-80 bg-[#00B88A] opacity-20 rounded-full blur-3xl"></div>
      </div>

      {/* Right Side - Form */}
      <div className="flex flex-col w-full lg:w-[40%] bg-white justify-center items-center p-8 py-12 h-screen overflow-y-auto">
        <div className="w-full max-w-md my-auto">
          <Link href="/" className="text-2xl font-bold text-[#0066FF] lg:hidden mb-8 block text-center">
            CreatorVault
          </Link>
          
          <div className="mb-8 text-center lg:text-left">
            <h2 className="text-3xl font-bold text-[#1A1A1A] mb-2">Create your account</h2>
            <p className="text-[#424656]">Get started in less than a minute</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-[#FFDAD6] text-[#93000A] text-sm rounded-md border border-[#FFB4AB]">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="flex gap-4">
              <Input
                name="firstName"
                label="First Name"
                placeholder="John"
                value={formData.firstName}
                onChange={handleChange}
                required
              />
              <Input
                name="lastName"
                label="Last Name"
                placeholder="Doe"
                value={formData.lastName}
                onChange={handleChange}
                required
              />
            </div>

            <Input
              name="email"
              label="Email address"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
            
            <Input
              name="password"
              label="Password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
            />

            <div className="pt-2">
              <label className="text-sm font-medium text-[#1A1A1A] mb-3 block">I want to...</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole('customer')}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    role === 'customer' 
                      ? 'border-[#0066FF] bg-blue-50' 
                      : 'border-[#E9ECEF] hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold mb-1 text-sm text-[#1A1A1A]">Buy Assets</div>
                  <div className="text-xs text-gray-600">I'm here to purchase products</div>
                </button>
                <button
                  type="button"
                  onClick={() => setRole('creator')}
                  className={`p-4 rounded-lg border-2 text-left transition-all ${
                    role === 'creator' 
                      ? 'border-[#0066FF] bg-blue-50' 
                      : 'border-[#E9ECEF] hover:border-gray-300'
                  }`}
                >
                  <div className="font-semibold mb-1 text-sm text-[#1A1A1A]">Sell Creations</div>
                  <div className="text-xs text-gray-600">I want to open a store</div>
                </button>
              </div>
            </div>

            <Button type="submit" fullWidth size="lg" className="mt-6" disabled={isLoading}>
              {isLoading ? 'Creating account...' : 'Create Account'}
            </Button>
            
            <p className="text-xs text-center text-gray-500 mt-4">
              By signing up, you agree to our Terms & Privacy Policy
            </p>
          </form>

          <div className="mt-8 relative flex items-center justify-center">
            <div className="border-t border-[#E9ECEF] absolute w-full"></div>
            <span className="bg-white px-4 text-sm text-gray-500 relative z-10">
              or continue with
            </span>
          </div>

          <div className="mt-8">
            <Button variant="outline" fullWidth size="lg" type="button">
              <svg className="w-5 h-5 mr-3" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Google
            </Button>
          </div>

          <div className="mt-10 text-center text-sm text-[#424656]">
            Already have an account?{' '}
            <Link href="/login" className="font-semibold text-[#0066FF] hover:underline">
              Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
