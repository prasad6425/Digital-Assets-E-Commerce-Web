'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { Navbar } from '@/components/layout/Navbar';
import { Button } from '@/components/ui/button';
import { useCart } from '@/lib/CartContext';
import api from '@/lib/api';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { addToCart } = useCart();
  
  const [product, setProduct] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        if (!params?.id) return;
        const response = await api.get(`/products/${params.id}`);
        setProduct(response.data.product);
      } catch (err) {
        console.error('Failed to fetch product details', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProduct();
  }, [params?.id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#F8F9FA]">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <p className="text-xl text-gray-500">Loading product details...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#F8F9FA]">
        <Navbar />
        <div className="flex items-center justify-center py-32">
          <p className="text-xl text-red-500">Product not found.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F9FA]">
      <Navbar />
      
      {/* Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex text-sm text-gray-500">
          <Link href="/" className="hover:text-[#0066FF]">Home</Link>
          <span className="mx-2">/</span>
          <Link href="/products" className="hover:text-[#0066FF]">Products</Link>
          <span className="mx-2">/</span>
          <Link href={`/products?category=${product.category?.slug}`} className="hover:text-[#0066FF]">{product.category?.name}</Link>
          <span className="mx-2">/</span>
          <span className="text-[#1A1A1A] font-medium truncate">{product.title}</span>
        </nav>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Left: Images & Info */}
          <div className="lg:col-span-7 xl:col-span-8">
            <div className="rounded-2xl overflow-hidden border border-[#E9ECEF] bg-white aspect-[4/3] relative">
              <img 
                src={product.coverImageUrl || 'https://images.unsplash.com/photo-1611224923853-80b023f02d71?auto=format&fit=crop&q=80&w=1200'} 
                alt={product.title} 
                className="w-full h-full object-cover"
              />
            </div>
            
            <div className="mt-12 bg-white p-8 rounded-2xl border border-[#E9ECEF]">
              <h2 className="text-2xl font-bold text-[#1A1A1A] mb-4">Description</h2>
              <p className="text-[#424656] leading-relaxed mb-8">
                {product.description}
              </p>
              
              <h3 className="text-xl font-bold text-[#1A1A1A] mb-4">Features</h3>
              <ul className="space-y-3">
                {product.tags && product.tags.map((feature: string, idx: number) => (
                  <li key={idx} className="flex items-center text-[#424656]">
                    <svg className="w-5 h-5 text-[#00B88A] mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    {feature}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          {/* Right: Checkout Sticky Card */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="sticky top-24 bg-white p-6 rounded-2xl border border-[#E9ECEF] shadow-sm">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1A1A] leading-tight mb-2">
                {product.title}
              </h1>
              
              <div className="flex items-center gap-2 mb-6">
                <div className="flex items-center text-[#FFB800]">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                </div>
                <span className="font-semibold text-[#1A1A1A]">{product.averageRating || 5.0}</span>
                <span className="text-gray-500">({product.reviews?.length || 0} reviews)</span>
              </div>
              
              <div className="mb-6 pb-6 border-b border-[#E9ECEF]">
                <div className="flex items-end gap-3 mb-1">
                  <span className="text-4xl font-bold text-[#1A1A1A]">₹{product.price}</span>
                  {product.originalPrice && (
                    <span className="text-lg text-gray-400 line-through mb-1">₹{product.originalPrice}</span>
                  )}
                </div>
                <p className="text-sm text-[#00B88A] font-medium mt-1">One-time payment, lifetime access</p>
              </div>
              
              <Button fullWidth size="lg" className="mb-3" onClick={() => {
                addToCart({
                  id: product.id || 1,
                  title: product.title,
                  price: product.price,
                  creator: product.creator?.storeName || 'Creator',
                  image: product.coverImageUrl,
                });
                router.push('/checkout');
              }}>
                Buy Now
              </Button>
              <Button variant="secondary" fullWidth size="lg" onClick={() => {
                addToCart({
                  id: product.id || 1,
                  title: product.title,
                  price: product.price,
                  creator: product.creator?.storeName || 'Creator',
                  image: product.coverImageUrl,
                });
                alert('Added to cart!');
              }}>
                Add to Cart
              </Button>
              
              <div className="mt-8 pt-6 border-t border-[#E9ECEF]">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-4">Created By</p>
                <div className="flex items-center gap-3">
                  <img src={product.creator?.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'} alt="Creator" className="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <Link href={`/creator/${product.creator?.storeSlug || '#'}`} className="font-bold text-[#1A1A1A] hover:text-[#0066FF]">
                      {product.creator?.storeName || 'Creator'}
                    </Link>
                    <p className="text-sm text-gray-500">{product.creator?.totalSalesCount || 0} sales</p>
                  </div>
                </div>
              </div>

              {/* Trust badges */}
              <div className="mt-6 p-4 bg-gray-50 rounded-lg flex items-center justify-center gap-2 text-sm text-gray-600">
                <svg className="w-5 h-5 text-[#00B88A]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Secure Checkout with Razorpay
              </div>
            </div>
          </div>
          
        </div>
      </div>
    </div>
  );
}
