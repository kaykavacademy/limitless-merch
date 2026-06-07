'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { ClipboardList, CheckCircle2, Truck, Coins, RefreshCw } from 'lucide-react';

interface PreOrder {
  id: string;
  created_at: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  order_items: any[];
  total_amount_naira: number;
  payment_status: string;
}

export default function Overview() {
  const [orders, setOrders] = useState<PreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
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
      console.error('Failed to fetch dashboard stats', err);
      setError(err.message || 'Error connecting to database.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Compute metrics
  const totalOrders = orders.length;
  
  // Confirmed orders = status is NOT pending
  const confirmedOrders = orders.filter(o => o.payment_status !== 'pending');
  const totalConfirmed = confirmedOrders.length;

  // Delivered orders = status is 'delivered'
  const totalDelivered = orders.filter(o => o.payment_status === 'delivered').length;

  // Revenue = sum of total_amount_naira for confirmed orders
  const totalRevenue = confirmedOrders.reduce((sum, o) => sum + o.total_amount_naira, 0);

  const metrics = [
    {
      name: 'Total Orders Placed',
      value: totalOrders,
      icon: ClipboardList,
      description: 'Total pre-orders received',
    },
    {
      name: 'Total Orders Confirmed',
      value: totalConfirmed,
      icon: CheckCircle2,
      description: 'Paid & approved pre-orders',
    },
    {
      name: 'Total Orders Delivered',
      value: totalDelivered,
      icon: Truck,
      description: 'Fulfillment completed',
    },
    {
      name: 'Total Revenue Generated',
      value: `₦${totalRevenue.toLocaleString()}`,
      icon: Coins,
      description: 'Revenue from confirmed orders',
    },
  ];

  return (
    <div className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto flex flex-col gap-8">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-foreground/5 pb-6">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-sage">
            Executive Summary
          </span>
          <h1 className="text-2xl md:text-3xl font-light text-foreground tracking-tight">
            Overview
          </h1>
        </div>

        <button
          onClick={fetchStats}
          disabled={loading}
          className="flex items-center gap-2 border border-foreground/15 px-4 py-2 text-xs tracking-wider uppercase font-medium hover:bg-foreground hover:text-background transition-all duration-300 disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-500 font-light flex flex-col gap-2">
          <span>Error loading dashboard metrics: {error}</span>
          <span className="text-foreground/50">Verify your Supabase table schema and RLS read permissions.</span>
        </div>
      )}

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <div 
              key={metric.name} 
              className="bg-background border border-foreground/5 p-6 flex flex-col gap-4 relative overflow-hidden"
            >
              {loading ? (
                <div className="animate-pulse flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <div className="h-3 w-24 bg-foreground/10" />
                    <div className="h-5 w-5 bg-foreground/10 rounded-full" />
                  </div>
                  <div className="h-8 w-20 bg-foreground/10 mt-2" />
                  <div className="h-2 w-32 bg-foreground/10" />
                </div>
              ) : (
                <>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] uppercase tracking-widest text-foreground/40 font-medium">
                      {metric.name}
                    </span>
                    <Icon className="w-4 h-4 text-sage stroke-[1.5]" />
                  </div>
                  
                  <div className="flex flex-col gap-1 mt-2">
                    <span className="text-2xl font-semibold text-foreground tracking-tight">
                      {metric.value}
                    </span>
                    <span className="text-[10px] text-foreground/50 font-light">
                      {metric.description}
                    </span>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Main Content Area */}
      {!loading && !error && (
        <div className="border border-foreground/5 bg-background p-8 flex flex-col gap-4">
          <h3 className="text-xs uppercase tracking-widest text-foreground/40 font-bold border-b border-foreground/5 pb-2">
            Store Status Summary
          </h3>
          <p className="text-sm text-foreground/70 font-light leading-relaxed max-w-xl">
            Pre-orders are currently running. Live statistics are pulled directly from the Supabase database. You can manage order details, delivery addresses, and update payment status to 'delivered' or 'paid' directly via the Supabase dashboard to reflect changes here.
          </p>
        </div>
      )}
    </div>
  );
}
