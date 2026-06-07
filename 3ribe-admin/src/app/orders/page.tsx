'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { ClipboardList, RefreshCw, X, Eye } from 'lucide-react';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  size: string;
  color: string;
  quantity: number;
}

interface PreOrder {
  id: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  order_items: OrderItem[];
  total_amount_naira: number;
  payment_status: string;
}

export default function Orders() {
  const [orders, setOrders] = useState<PreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Selection/Details state
  const [selectedOrder, setSelectedOrder] = useState<PreOrder | null>(null);

  // Toast state
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const { data, error } = await supabase
        .from('pre_orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        throw new Error(error.message);
      }

      setOrders(data || []);
    } catch (err: any) {
      console.error('Error fetching orders', err);
      setError(err.message || 'Could not load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('pre_orders')
        .update({ payment_status: newStatus })
        .eq('id', orderId);

      if (error) {
        throw new Error(error.message);
      }

      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, payment_status: newStatus } : o));
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, payment_status: newStatus } : null);
      }

      showToast(`Order status updated to "${newStatus}"`);
    } catch (err: any) {
      console.error('Error updating status', err);
      showToast(err.message || 'Failed to update order status.', 'error');
    }
  };

  const formatDate = (dateString: string) => {
    const d = new Date(dateString);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto flex flex-col gap-8">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-foreground/5 pb-6">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-sage">
            Fulfillment Center
          </span>
          <h1 className="text-2xl md:text-3xl font-light text-foreground tracking-tight">
            Orders
          </h1>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="flex items-center gap-2 border border-foreground/15 px-4 py-2.5 text-xs tracking-wider uppercase font-medium hover:bg-foreground/5 transition-all duration-300 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-500 font-light flex flex-col gap-2">
          <span>Error loading orders: {error}</span>
          <span className="text-foreground/50">Ensure the 'pre_orders' table exists in your database and policies permit reading.</span>
        </div>
      )}

      {/* Orders Table */}
      <div className="border border-foreground/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-foreground/5 bg-[#f4f1ea]/40 text-[10px] uppercase tracking-widest text-foreground/50 font-medium">
              <th className="py-4 px-6">Date</th>
              <th className="py-4 px-6">Customer Name</th>
              <th className="py-4 px-6">Contact info</th>
              <th className="py-4 px-6">Total Amount</th>
              <th className="py-4 px-6">Status</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-foreground/5 text-xs font-light">
            {loading ? (
              [...Array(3)].map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-5 px-6"><div className="h-4 w-24 bg-foreground/10" /></td>
                  <td className="py-5 px-6"><div className="h-4 w-32 bg-foreground/10" /></td>
                  <td className="py-5 px-6"><div className="h-4 w-40 bg-foreground/10" /></td>
                  <td className="py-5 px-6"><div className="h-4 w-16 bg-foreground/10" /></td>
                  <td className="py-5 px-6"><div className="h-6 w-28 bg-foreground/10" /></td>
                  <td className="py-5 px-6"><div className="h-4 w-6 bg-foreground/10 ml-auto" /></td>
                </tr>
              ))
            ) : orders.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-foreground/40 font-light">
                  <ClipboardList className="w-8 h-8 mx-auto mb-2 opacity-30 stroke-[1.5]" />
                  <span>No pre-orders found in database.</span>
                </td>
              </tr>
            ) : (
              orders.map((order) => (
                <tr key={order.id} className="hover:bg-[#f4f1ea]/25 transition-colors">
                  <td className="py-4 px-6 text-foreground/80 font-mono text-[11px]">
                    {formatDate(order.created_at)}
                  </td>
                  <td className="py-4 px-6 font-normal text-foreground">
                    {order.customer_name}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-normal text-foreground/85">{order.customer_phone}</span>
                      <span className="text-[10px] text-foreground/45 break-all">{order.customer_email}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-medium text-foreground">
                    ₦{order.total_amount_naira.toLocaleString()}
                  </td>
                  <td className="py-4 px-6">
                    <select
                      value={order.payment_status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      className="bg-transparent border border-foreground/10 px-2.5 py-1.5 text-[10px] tracking-wider uppercase focus:outline-none focus:border-foreground/30 text-foreground/80 font-medium cursor-pointer rounded-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="payment verified">Payment Verified</option>
                      <option value="processing">Processing</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => setSelectedOrder(order)}
                      className="flex items-center gap-1 hover:text-sage text-foreground/50 transition-colors py-1 px-2.5 text-[10px] tracking-wider uppercase font-medium border border-foreground/5 hover:border-foreground/15 ml-auto"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Details</span>
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* View Details Side-Drawer */}
      <div 
        className={`fixed inset-0 bg-black/35 backdrop-blur-sm z-50 transition-opacity duration-300 ${
          selectedOrder ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSelectedOrder(null)}
      >
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full max-w-lg bg-background border-l border-foreground/5 p-8 flex flex-col transition-transform duration-300 ease-out ${
            selectedOrder ? 'translate-x-0' : 'translate-x-full'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          {selectedOrder && (
            <>
              {/* Drawer Header */}
              <div className="flex justify-between items-center mb-8 border-b border-foreground/5 pb-4">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] uppercase tracking-widest text-sage font-semibold">Order Details</span>
                  <span className="text-[10px] text-foreground/40 font-mono">ID: {selectedOrder.id}</span>
                </div>
                <button 
                  onClick={() => setSelectedOrder(null)}
                  className="text-foreground/50 hover:text-foreground p-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 flex flex-col gap-8 overflow-y-auto pr-1 scrollbar-thin text-xs font-light">
                {/* Customer Information */}
                <div className="flex flex-col gap-3">
                  <h4 className="text-[10px] uppercase tracking-wider text-foreground/40 font-bold border-b border-foreground/5 pb-2">
                    Customer Info
                  </h4>
                  <div className="grid grid-cols-3 gap-2 py-1">
                    <span className="text-foreground/45 uppercase tracking-wider text-[9px] font-medium">Name:</span>
                    <span className="col-span-2 text-foreground font-medium">{selectedOrder.customer_name}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-1">
                    <span className="text-foreground/45 uppercase tracking-wider text-[9px] font-medium">Email:</span>
                    <span className="col-span-2 text-foreground break-all">{selectedOrder.customer_email}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-1">
                    <span className="text-foreground/45 uppercase tracking-wider text-[9px] font-medium">Phone:</span>
                    <span className="col-span-2 text-foreground font-mono">{selectedOrder.customer_phone}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 py-1">
                    <span className="text-foreground/45 uppercase tracking-wider text-[9px] font-medium">Address:</span>
                    <span className="col-span-2 text-foreground whitespace-pre-wrap leading-relaxed">{selectedOrder.delivery_address}</span>
                  </div>
                </div>

                {/* Order Status & Actions */}
                <div className="flex flex-col gap-3">
                  <h4 className="text-[10px] uppercase tracking-wider text-foreground/40 font-bold border-b border-foreground/5 pb-2">
                    Fulfillment Status
                  </h4>
                  <div className="flex items-center gap-4 py-1">
                    <span className="text-foreground/45 uppercase tracking-wider text-[9px] font-medium">Status:</span>
                    <select
                      value={selectedOrder.payment_status}
                      onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value)}
                      className="bg-transparent border border-foreground/15 px-3 py-1.5 text-[11px] tracking-wider uppercase focus:outline-none focus:border-foreground/50 text-foreground font-medium cursor-pointer rounded-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="payment verified">Payment Verified</option>
                      <option value="processing">Processing</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </div>
                </div>

                {/* Items Ordered */}
                <div className="flex flex-col gap-4">
                  <h4 className="text-[10px] uppercase tracking-wider text-foreground/40 font-bold border-b border-foreground/5 pb-2">
                    Items Ordered
                  </h4>
                  <div className="flex flex-col gap-3 divide-y divide-foreground/5">
                    {selectedOrder.order_items.map((item, idx) => (
                      <div key={idx} className="flex justify-between items-start pt-3 first:pt-0">
                        <div className="flex flex-col gap-1">
                          <span className="font-medium text-foreground">{item.name}</span>
                          <div className="flex gap-2 text-[10px] text-foreground/50">
                            <span className="uppercase font-medium">Size: {item.size}</span>
                            <span>•</span>
                            <span className="uppercase font-medium">Color: {item.color}</span>
                            <span>•</span>
                            <span>Qty: {item.quantity}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="font-medium text-foreground">₦{(item.price * item.quantity).toLocaleString()}</span>
                          {item.quantity > 1 && (
                            <span className="text-[9px] text-foreground/40">₦{item.price.toLocaleString()} each</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Total Summary */}
                <div className="border-t border-foreground/10 pt-4 flex justify-between items-center mt-auto">
                  <span className="text-[10px] uppercase tracking-widest text-foreground/40 font-semibold">Total Amount Paid</span>
                  <span className="text-xl font-normal text-foreground tracking-tight">₦{selectedOrder.total_amount_naira.toLocaleString()}</span>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Minimal Toast Notification */}
      {toast && (
        <div className={`fixed bottom-6 right-6 border px-4 py-3 text-xs tracking-wider uppercase font-medium shadow-xl z-50 flex items-center gap-2 animate-fade-in animate-slide-up ${
          toast.type === 'error' 
            ? 'bg-red-50 text-red-600 border-red-200' 
            : 'bg-foreground text-background border-foreground/15'
        }`}>
          <span className={`w-1.5 h-1.5 rounded-full ${toast.type === 'error' ? 'bg-red-600' : 'bg-sage'}`} />
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
