'use client';

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { supabase } from '@/utils/supabaseClient';

interface CustomerFormProps {
  onSuccess: (customerName: string, totalAmount: number) => void;
}

export default function CustomerForm({ onSuccess }: CustomerFormProps) {
  const { cart, cartTotal, clearCart } = useCart();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) {
      setSubmitError('Your cart is empty. Please add items to your order first.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    // Map order items to plain objects for JSONB storage
    const orderItems = cart.map(item => ({
      id: item.id,
      name: item.name,
      price: item.price,
      size: item.size,
      color: item.color,
      quality: item.quality,
      quantity: item.quantity
    }));

    try {
      const { error } = await supabase
        .from('pre_orders')
        .insert([
          {
            customer_name: name,
            customer_email: email,
            customer_phone: phone,
            delivery_address: address,
            order_items: orderItems,
            total_amount_naira: cartTotal,
            payment_status: 'pending'
          }
        ]);

      if (error) {
        throw new Error(error.message);
      }

      // Success: clear cart and trigger parent success view
      clearCart();
      onSuccess(name, cartTotal);
    } catch (err: any) {
      console.error('Error submitting order:', err);
      setSubmitError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 mt-8">
      <div className="border-b border-foreground/5 pb-2">
        <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-foreground/50">
          Delivery Details
        </h3>
      </div>

      <div className="flex flex-col gap-4">
        <div className="flex flex-col">
          <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-1 font-medium">
            Full Name
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            className="w-full bg-transparent border-b border-foreground/15 py-2 text-sm focus:outline-none focus:border-foreground/50 rounded-none text-foreground placeholder-foreground/30 font-light"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-1 font-medium">
            Phone Number
          </label>
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234..."
            className="w-full bg-transparent border-b border-foreground/15 py-2 text-sm focus:outline-none focus:border-foreground/50 rounded-none text-foreground placeholder-foreground/30 font-light"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-1 font-medium">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="john@example.com"
            className="w-full bg-transparent border-b border-foreground/15 py-2 text-sm focus:outline-none focus:border-foreground/50 rounded-none text-foreground placeholder-foreground/30 font-light"
          />
        </div>

        <div className="flex flex-col">
          <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-1 font-medium">
            Delivery Address
          </label>
          <textarea
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street address, City, State"
            rows={3}
            className="w-full bg-transparent border-b border-foreground/15 py-2 text-sm focus:outline-none focus:border-foreground/50 rounded-none text-foreground placeholder-foreground/30 font-light resize-none"
          />
        </div>
      </div>

      <div className="flex flex-col">
        <button
          type="submit"
          disabled={cart.length === 0 || isSubmitting}
          className="w-full py-4 bg-foreground text-background text-xs tracking-widest uppercase font-semibold transition-all duration-300 hover:bg-sage hover:text-foreground disabled:opacity-50 disabled:hover:bg-foreground disabled:hover:text-background rounded-none mt-2"
        >
          {isSubmitting ? 'Securing Order...' : 'Proceed to Payment'}
        </button>

        {submitError && (
          <p className="text-red-500 text-[11px] font-light mt-3 text-center leading-normal">
            {submitError}
          </p>
        )}
      </div>
    </form>
  );
}

