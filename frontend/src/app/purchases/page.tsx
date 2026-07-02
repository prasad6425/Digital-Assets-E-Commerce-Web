'use client';

import React, { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

export default function PurchasesPage() {
  const [downloading, setDownloading] = useState<number | null>(null);
  const [purchases, setPurchases] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        const response = await api.get('/orders');
        const orders = response.data.orders || [];
        
        const extractedPurchases = orders.flatMap((order: any) => 
          order.items.map((item: any) => ({
            id: item.id,
            title: item.product?.title || 'Unknown Product',
            creator: item.creator?.storeName || 'Unknown Creator',
            purchaseDate: new Date(order.createdAt).toLocaleDateString(),
            orderId: order.orderNumber,
            image: item.product?.coverImageUrl || 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?auto=format&fit=crop&q=80&w=200',
            fileSize: 'N/A', // Mock size
            fileType: 'Digital Download',
          }))
        );
        
        setPurchases(extractedPurchases);
      } catch (err) {
        console.error('Failed to fetch purchases', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchPurchases();
  }, []);

  const handleDownload = (id: number) => {
    setDownloading(id);
    // Simulate download generation delay
    setTimeout(() => {
      setDownloading(null);
      alert('Your download has started (Mocked)');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8 border-b border-[#E9ECEF] pb-6 flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold text-[#1A1A1A] mb-2">My Purchases</h1>
            <p className="text-gray-500">Access and download your purchased digital products.</p>
          </div>
        </div>
        
        <div className="grid grid-cols-1 gap-6">
          {purchases.map((item) => (
            <div key={item.id} className="bg-white p-6 rounded-2xl border border-[#E9ECEF] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 hover:shadow-md transition-shadow">
              
              <div className="flex items-center gap-6">
                <div className="w-32 h-32 rounded-xl overflow-hidden border border-[#E9ECEF] bg-gray-100 flex-shrink-0">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                </div>
                
                <div>
                  <h2 className="text-xl font-bold text-[#1A1A1A] mb-1">{item.title}</h2>
                  <p className="text-sm text-gray-500 mb-4">by {item.creator}</p>
                  
                  <div className="flex flex-wrap gap-4 text-xs font-medium text-gray-500">
                    <div className="bg-gray-100 px-3 py-1 rounded-full">
                      Order: {item.orderId}
                    </div>
                    <div className="bg-gray-100 px-3 py-1 rounded-full">
                      Date: {item.purchaseDate}
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="w-full md:w-auto flex flex-col gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-[#E9ECEF] md:pl-6 md:border-l">
                <div className="flex justify-between items-center text-sm mb-1">
                  <span className="text-gray-500">Format:</span>
                  <span className="font-semibold text-[#1A1A1A]">{item.fileType}</span>
                </div>
                <div className="flex justify-between items-center text-sm mb-4">
                  <span className="text-gray-500">Size:</span>
                  <span className="font-semibold text-[#1A1A1A]">{item.fileSize}</span>
                </div>
                
                <Button 
                  onClick={() => handleDownload(item.id)} 
                  disabled={downloading === item.id}
                  className="w-full shadow-md"
                >
                  {downloading === item.id ? (
                    <span className="flex items-center gap-2">
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Generating Link...
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                      </svg>
                      Download File
                    </span>
                  )}
                </Button>
              </div>
              
            </div>
          ))}
        </div>
        
      </div>
    </div>
  );
}
