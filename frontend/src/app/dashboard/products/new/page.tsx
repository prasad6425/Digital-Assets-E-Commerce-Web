'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

export default function CreateProductPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    price: '',
    categoryId: '1', // Default to 1 (Assuming 1 is Templates)
    description: '',
    coverImageUrl: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError('');
    
    try {
      await api.post('/products', {
        title: formData.title,
        price: parseFloat(formData.price),
        categoryId: parseInt(formData.categoryId),
        description: formData.description,
        coverImageUrl: formData.coverImageUrl,
        tags: [],
        licenseType: 'standard'
      });
      
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <header className="bg-white border-b border-[#E9ECEF] h-16 flex items-center px-8">
         <Link href="/dashboard" className="flex items-center text-gray-500 hover:text-[#0066FF] font-medium text-sm">
           <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" /></svg>
           Back to Dashboard
         </Link>
      </header>

      <main className="p-8 max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-[#1A1A1A]">Create New Product</h1>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-[#FFDAD6] text-[#93000A] text-sm rounded-md border border-[#FFB4AB]">
            {error}
          </div>
        )}

        <div className="bg-white rounded-xl border border-[#E9ECEF] shadow-sm p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Product Title</label>
                <input type="text" name="title" value={formData.title} onChange={handleChange} required placeholder="e.g. Minimal Notion Dashboard" className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF]" />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Price (₹)</label>
                <input type="number" name="price" value={formData.price} onChange={handleChange} required min="0" placeholder="99" className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF]" />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Category</label>
                <select name="categoryId" value={formData.categoryId} onChange={handleChange} className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#0066FF]">
                  <option value="1">Templates</option>
                  <option value="2">E-books</option>
                  <option value="3">Presets</option>
                  <option value="4">Tools</option>
                  <option value="5">Courses</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Description</label>
                <textarea name="description" value={formData.description} onChange={handleChange} required rows={5} placeholder="Describe what makes your product great..." className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF]"></textarea>
              </div>

              <div className="md:col-span-2 border-t border-[#E9ECEF] pt-6">
                <h3 className="text-lg font-bold text-[#1A1A1A] mb-4">Files & Media</h3>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Cover Image URL</label>
                  <input type="url" name="coverImageUrl" value={formData.coverImageUrl} onChange={handleChange} required placeholder="https://images.unsplash.com/..." className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF]" />
                  <p className="text-xs text-gray-500 mt-1">Provide a direct link to an image (e.g., from Unsplash) for this mock.</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Upload Digital File (ZIP, PDF, etc)</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
                    <div className="space-y-1 text-center">
                      <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <div className="flex text-sm text-gray-600 justify-center">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-white rounded-md font-medium text-[#0066FF] hover:text-[#0052CC] focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-[#0066FF]">
                          <span>Upload a file (Mocked)</span>
                          <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                        </label>
                        <p className="pl-1">or drag and drop</p>
                      </div>
                      <p className="text-xs text-gray-500">
                        File uploads skipped in MVP
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 flex justify-end gap-3 border-t border-[#E9ECEF]">
              <Link href="/dashboard">
                <Button type="button" variant="ghost">Cancel</Button>
              </Link>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Publishing...' : 'Publish Product'}
              </Button>
            </div>
            
          </form>
        </div>
      </main>
    </div>
  );
}
