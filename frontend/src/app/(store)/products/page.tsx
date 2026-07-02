'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/layout/Navbar';
import api from '@/lib/api';

const MOCK_CATEGORIES = ['All', 'Templates', 'E-Books', 'Design Assets', 'Software', 'Audio'];

export default function StorefrontPage() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setIsLoading(true);
      try {
        let url = '/products';
        // Note: Our mock backend category structure might differ. 
        // We'll just fetch all for now and filter client-side if needed, 
        // or rely on the query parameter. Let's do client side filtering for simplicity.
        const response = await api.get(url);
        setProducts(response.data.products || []);
      } catch (err) {
        console.error('Failed to fetch products', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = activeCategory === 'All' 
    ? products 
    : products.filter(p => p.category?.name === activeCategory || p.category?.slug === activeCategory.toLowerCase());

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <Navbar />
      
      {/* Hero Section */}
      <div className="bg-white border-b border-[#E9ECEF] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-[#1A1A1A] mb-4">
            Discover Premium Digital Assets
          </h1>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto mb-8">
            Elevate your work with high-quality templates, tools, and resources created by top professionals around the world.
          </p>
          
          {/* Categories */}
          <div className="flex flex-wrap justify-center gap-3">
            {MOCK_CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                  activeCategory === category
                    ? 'bg-[#1A1A1A] text-white shadow-md'
                    : 'bg-[#F8F9FA] text-[#424656] hover:bg-[#E9ECEF] border border-[#E9ECEF]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-2xl font-bold text-[#1A1A1A]">
            {activeCategory === 'All' ? 'Trending Products' : `${activeCategory} Products`}
          </h2>
          <div className="flex gap-2 items-center">
            <span className="text-sm text-gray-500">Sort by:</span>
            <select className="bg-transparent text-sm font-medium focus:outline-none cursor-pointer">
              <option>Recommended</option>
              <option>Newest Arrivals</option>
              <option>Price: Low to High</option>
              <option>Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="py-20 text-center">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-20 text-center text-gray-500">No products found.</div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          {filteredProducts.map(product => (
            <Link href={`/products/${product.id}`} key={product.id} className="group flex flex-col bg-white rounded-xl overflow-hidden border border-[#E9ECEF] hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
              {/* Image Container */}
              <div className="relative aspect-[4/3] w-full bg-gray-100 overflow-hidden">
                <img 
                  src={product.image} 
                  alt={product.title}
                  className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-md text-xs font-semibold text-[#1A1A1A]">
                  {product.category}
                </div>
              </div>
              
              {/* Content */}
              <div className="p-5 flex flex-col flex-1">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="font-bold text-[#1A1A1A] line-clamp-2 leading-snug group-hover:text-[#0066FF] transition-colors">
                    {product.title}
                  </h3>
                </div>
                
                <p className="text-sm text-gray-500 mb-4">by {product.creator}</p>
                
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-md border border-gray-100">
                    <svg className="w-4 h-4 text-[#FFB800]" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="text-sm font-medium text-[#1A1A1A]">{product.rating}</span>
                  </div>
                  
                  <div className="font-bold text-lg text-[#1A1A1A]">
                    ₹{product.price}
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
        )}
      </div>
    </div>
  );
}
