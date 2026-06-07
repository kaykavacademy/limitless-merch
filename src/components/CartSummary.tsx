'use client';

import React from 'react';
import { useCart } from '@/context/CartContext';
import { Plus, Minus, Trash2 } from 'lucide-react';
import Image from 'next/image';

export default function CartSummary() {
  const { cart, updateQuantity, removeFromCart, cartTotal } = useCart();

  if (cart.length === 0) {
    return (
      <div className="py-12 text-center text-foreground/45 font-light text-sm">
        Your order is empty.
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="border-b border-foreground/5 pb-4">
        <h3 className="text-xs uppercase tracking-[0.2em] font-semibold text-foreground/50">
          Order Summary
        </h3>
      </div>

      <div className="flex flex-col gap-6 max-h-[320px] overflow-y-auto pr-2 scrollbar-thin">
        {cart.map((item) => (
          <div key={`${item.id}-${item.size}-${item.color}`} className="flex gap-4 items-start">
            <div className="relative w-16 h-20 bg-[#f4f1ea] overflow-hidden shrink-0">
              <Image
                src={item.image}
                alt={item.name}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-normal text-foreground truncate">{item.name}</h4>
              <p className="text-[10px] text-foreground/50 mt-0.5">
                Size: {item.size} / Color: {item.color} / Quality: {item.quality}
              </p>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center border border-foreground/15">
                  <button
                    onClick={() => updateQuantity(item.id, item.size, item.color, item.quality, item.quantity - 1)}
                    className="p-1 hover:bg-foreground/5 transition-colors text-foreground/60"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="text-xs px-2 text-foreground font-light">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.size, item.color, item.quality, item.quantity + 1)}
                    className="p-1 hover:bg-foreground/5 transition-colors text-foreground/60"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>
                
                <button
                  onClick={() => removeFromCart(item.id, item.size, item.color, item.quality)}
                  className="text-foreground/40 hover:text-foreground transition-colors p-1"
                >
                  <Trash2 className="w-3 h-3" />
                </button>
              </div>
            </div>

            <div className="text-right shrink-0">
              <span className="text-xs font-medium text-foreground">
                ₦{(item.price * item.quantity).toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-foreground/5 pt-4 mt-2">
        <div className="flex justify-between items-baseline">
          <span className="text-xs uppercase tracking-wider text-foreground/50">Total Amount</span>
          <span className="text-lg font-semibold text-foreground">
            ₦{cartTotal.toLocaleString()}
          </span>
        </div>
      </div>
    </div>
  );
}
