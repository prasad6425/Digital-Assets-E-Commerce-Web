'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/AuthContext';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      if (!user) return; // wait for user
      try {
        const response = await api.get('/creator/dashboard');
        setDashboardData(response.data);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, [user]);

  const stats = dashboardData ? [
    { label: 'Total Revenue', value: `₹${dashboardData.stats.totalRevenue}`, increase: 'Lifetime earnings' },
    { label: 'Total Sales', value: dashboardData.stats.totalSales, increase: 'Lifetime sales' },
    { label: 'Store Views', value: dashboardData.stats.storeViews, increase: 'Lifetime views' },
  ] : [];

  const recentOrders = dashboardData?.recentOrders || [];
  const myProducts = dashboardData?.products || [];

  return (
    <div className="min-h-screen bg-[#F8F9FA] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E9ECEF] flex flex-col hidden md:flex">
        <div className="p-6 border-b border-[#E9ECEF]">
          <Link href="/" className="text-xl font-bold text-[#0066FF]">CreatorVault</Link>
          <div className="mt-4 flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-bold">
              {user?.firstName?.charAt(0) || 'C'}
            </div>
            <div>
              <p className="text-sm font-bold text-[#1A1A1A]">{user?.firstName} {user?.lastName}</p>
              <p className="text-xs text-gray-500">Creator Account</p>
            </div>
          </div>
        </div>
        
        <nav className="flex-1 p-4 space-y-1">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'overview' ? 'bg-blue-50 text-[#0066FF]' : 'text-[#424656] hover:bg-gray-50'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
            Overview
          </button>
          <button 
            onClick={() => setActiveTab('products')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'products' ? 'bg-blue-50 text-[#0066FF]' : 'text-[#424656] hover:bg-gray-50'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
            Products
          </button>
          <button 
            onClick={() => setActiveTab('sales')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'sales' ? 'bg-blue-50 text-[#0066FF]' : 'text-[#424656] hover:bg-gray-50'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
            Sales & Orders
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'settings' ? 'bg-blue-50 text-[#0066FF]' : 'text-[#424656] hover:bg-gray-50'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Store Settings
          </button>
        </nav>
        
        <div className="p-4 border-t border-[#E9ECEF]">
          <button onClick={logout} className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-md">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="bg-white border-b border-[#E9ECEF] h-16 flex items-center justify-between px-8 md:hidden">
           <Link href="/" className="text-xl font-bold text-[#0066FF]">CreatorVault</Link>
           <button onClick={logout} className="text-sm font-medium text-gray-500">Log Out</button>
        </header>

        <div className="p-8 max-w-6xl mx-auto">
          {activeTab === 'overview' && (
            <>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-[#1A1A1A]">Dashboard Overview</h1>
                <Link href="/dashboard/products/new">
                  <Button size="sm">
                    + Create Product
                  </Button>
                </Link>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {stats.map((stat, idx) => (
                  <div key={idx} className="bg-white p-6 rounded-xl border border-[#E9ECEF] shadow-sm">
                    <p className="text-sm font-medium text-gray-500 mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold text-[#1A1A1A] mb-2">{stat.value}</p>
                    <p className="text-xs font-medium text-[#00B88A]">{stat.increase}</p>
                  </div>
                ))}
              </div>

              {/* Recent Orders */}
              <div className="bg-white rounded-xl border border-[#E9ECEF] shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-[#E9ECEF] flex justify-between items-center">
                  <h3 className="font-bold text-[#1A1A1A]">Recent Orders</h3>
                  <button onClick={() => setActiveTab('sales')} className="text-sm font-medium text-[#0066FF] hover:underline">View All</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 text-gray-500 font-medium">
                      <tr>
                        <th className="px-6 py-3">Order ID</th>
                        <th className="px-6 py-3">Product</th>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Amount</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E9ECEF]">
                      {recentOrders.map((orderItem: any, idx: number) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium text-[#1A1A1A]">{orderItem.order?.orderNumber || `#${orderItem.id}`}</td>
                          <td className="px-6 py-4 text-[#424656]">{orderItem.product?.title}</td>
                          <td className="px-6 py-4 text-gray-500">{new Date(orderItem.createdAt).toLocaleDateString()}</td>
                          <td className="px-6 py-4 font-medium text-[#1A1A1A]">₹{orderItem.priceAtPurchase}</td>
                          <td className="px-6 py-4">
                            <span className="bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                              {orderItem.order?.status || 'Paid'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'products' && (
            <>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-[#1A1A1A]">My Products</h1>
                <Link href="/dashboard/products/new">
                  <Button size="sm">
                    + Create New
                  </Button>
                </Link>
              </div>

              <div className="bg-white rounded-xl border border-[#E9ECEF] shadow-sm overflow-hidden">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 text-gray-500 font-medium">
                    <tr>
                      <th className="px-6 py-3">Product Name</th>
                      <th className="px-6 py-3">Price</th>
                      <th className="px-6 py-3">Sales</th>
                      <th className="px-6 py-3">Status</th>
                      <th className="px-6 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E9ECEF]">
                    {myProducts.map((product: any) => (
                      <tr key={product.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-[#1A1A1A]">{product.title}</td>
                        <td className="px-6 py-4 text-[#424656]">₹{product.price}</td>
                        <td className="px-6 py-4 text-gray-500">{product.salesCount || 0}</td>
                        <td className="px-6 py-4">
                          <span className="bg-blue-100 text-blue-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                            {product.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <Link href={`/dashboard/products/${product.id}/edit`} className="text-[#0066FF] hover:underline font-medium">
                            Edit
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === 'sales' && (
            <>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-[#1A1A1A]">Sales & Orders</h1>
              </div>

              <div className="bg-white rounded-xl border border-[#E9ECEF] shadow-sm overflow-hidden mb-8">
                <div className="px-6 py-4 border-b border-[#E9ECEF] bg-gray-50">
                  <h3 className="font-bold text-[#1A1A1A]">All Time Sales</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-100 text-gray-500 font-medium">
                      <tr>
                        <th className="px-6 py-3">Order ID</th>
                        <th className="px-6 py-3">Product</th>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Buyer</th>
                        <th className="px-6 py-3">Amount</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E9ECEF]">
                      {/* For MVP we are repeating recentOrders but adding a Buyer column */}
                      {recentOrders.map((orderItem: any, idx: number) => (
                        <tr key={idx} className="hover:bg-gray-50">
                          <td className="px-6 py-4 font-medium text-[#1A1A1A]">{orderItem.order?.orderNumber || `#${orderItem.id}`}</td>
                          <td className="px-6 py-4 text-[#424656]">{orderItem.product?.title}</td>
                          <td className="px-6 py-4 text-gray-500">{new Date(orderItem.createdAt).toLocaleDateString()}</td>
                          <td className="px-6 py-4 text-gray-500">{orderItem.order?.buyer?.email || 'customer@email.com'}</td>
                          <td className="px-6 py-4 font-medium text-[#1A1A1A]">₹{orderItem.priceAtPurchase}</td>
                          <td className="px-6 py-4">
                            <span className="bg-green-100 text-green-700 px-2.5 py-0.5 rounded-full text-xs font-semibold">
                              {orderItem.order?.status || 'Paid'}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'settings' && (
            <>
              <div className="flex justify-between items-center mb-8">
                <h1 className="text-2xl font-bold text-[#1A1A1A]">Store Settings</h1>
                <Button size="sm">Save Changes</Button>
              </div>

              <div className="bg-white rounded-xl border border-[#E9ECEF] shadow-sm p-8 max-w-3xl">
                <form className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Store Name</label>
                    <input type="text" defaultValue="My Awesome Store" className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Store URL Slug</label>
                    <div className="flex">
                      <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-[#E9ECEF] bg-gray-50 text-gray-500 text-sm">
                        creatorvault.com/
                      </span>
                      <input type="text" defaultValue="my-store" className="flex-1 rounded-none rounded-r-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] focus:outline-none focus:ring-2 focus:ring-[#0066FF]" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Store Bio</label>
                    <textarea rows={4} className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF]" placeholder="Tell your customers about what you create..."></textarea>
                  </div>
                  <div className="pt-6 border-t border-[#E9ECEF]">
                    <h3 className="text-lg font-bold text-[#1A1A1A] mb-4">Payout Settings</h3>
                    <label className="block text-sm font-medium text-[#1A1A1A] mb-1">Bank Account UPI ID or Number</label>
                    <input type="text" placeholder="e.g. name@okhdfcbank" className="w-full rounded-md border border-[#E9ECEF] bg-white px-3 py-2 text-sm text-[#1A1A1A] placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0066FF]" />
                    <p className="text-xs text-gray-500 mt-2">Payouts are processed automatically every week.</p>
                  </div>
                </form>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
