'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, useParams } from 'next/navigation';
import { Button } from '@/components/ui/button';

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Mock save delay
    setTimeout(() => {
      setIsSubmitting(false);
      alert('Product updated successfully! (Mocked)');
      router.push('/dashboard');
    }, 1500);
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
          <h1 className="text-3xl font-bold text-[#1A1A1A]">Edit Product #{params?.id}</h1>
          <Button variant="danger" size="sm">Delete Product</Button>
        </div>

        <div className="bg-white rounded-xl border border-[#E9ECEF] shadow-sm p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Product Title</label>
                <input type="text" required defaultValue="Notion Life OS Template" className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF]" />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Price (₹)</label>
                <input type="number" required min="0" defaultValue="49" className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF]" />
              </div>

              <div>
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Category</label>
                <select className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#0066FF]">
                  <option selected>Templates</option>
                  <option>E-books</option>
                  <option>Presets</option>
                  <option>Tools</option>
                  <option>Courses</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Description</label>
                <textarea required rows={5} defaultValue="The ultimate Life OS template to organize your entire life..." className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF]"></textarea>
              </div>

              <div className="md:col-span-2 border-t border-[#E9ECEF] pt-6">
                <h3 className="text-lg font-bold text-[#1A1A1A] mb-4">Files & Media</h3>
                
                <div className="mb-6">
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Cover Image URL</label>
                  <input type="url" defaultValue="https://images.unsplash.com/photo-1611224923853-80b023f02d71?auto=format&fit=crop&q=80&w=200" className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF]" />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Upload Digital File (ZIP, PDF, etc)</label>
                  <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md bg-gray-50">
                    <div className="space-y-1 text-center">
                      <p className="text-sm font-medium text-[#1A1A1A]">File already uploaded: <span className="text-[#0066FF]">notion_template.zip</span></p>
                      <div className="flex text-sm text-gray-600 justify-center mt-2">
                        <label htmlFor="file-upload" className="relative cursor-pointer bg-transparent rounded-md font-medium text-[#0066FF] hover:text-[#0052CC]">
                          <span>Replace file</span>
                          <input id="file-upload" name="file-upload" type="file" className="sr-only" />
                        </label>
                      </div>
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
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
            
          </form>
        </div>
      </main>
    </div>
  );
}
