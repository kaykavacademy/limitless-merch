'use client';

import React, { useState } from 'react';
import { Check, Copy, MessageSquare, AlertCircle } from 'lucide-react';

interface CheckoutSuccessProps {
  customerName: string;
  totalAmount: number;
  onReset: () => void;
}

export default function CheckoutSuccess({ customerName, totalAmount, onReset }: CheckoutSuccessProps) {
  const [copied, setCopied] = useState(false);

  const accountName = 'MULTIMUDIA LIMITLESS';
  const accountNumber = '0123456789';
  const bankName = 'Zenith Bank';

  const handleCopy = () => {
    navigator.clipboard.writeText(accountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Generate URL encoded message for WhatsApp text parameter
  const message = `Hi, I just placed a pre-order. My name is ${customerName}, my total is ₦${totalAmount.toLocaleString()}, and I will send a screenshot of my receipt. Please confirm when you have received it.`;
  const whatsappUrl = `https://wa.me/2348172948113?text=${encodeURIComponent(message)}`;

  return (
    <div className="max-w-md mx-auto bg-background border border-foreground/5 p-8 flex flex-col gap-8 text-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-12 h-12 rounded-full bg-sage/10 flex items-center justify-center text-sage">
          <Check className="w-6 h-6 stroke-[2]" />
        </div>
        <h2 className="text-xl uppercase tracking-widest font-semibold text-foreground mt-2">
          Order Secured
        </h2>
        <p className="text-xs text-foreground/50 font-light max-w-xs leading-relaxed">
          Your pre-order has been logged. Please complete the bank transfer below to finalize your order.
        </p>
      </div>

      {/* Total Amount Due */}
      <div className="bg-[#f4f1ea] py-6 px-4">
        <span className="text-[10px] uppercase tracking-widest text-foreground/40 font-medium block mb-1">
          Total Amount Due
        </span>
        <span className="text-2xl font-semibold text-foreground">
          ₦{totalAmount.toLocaleString()}
        </span>
      </div>

      {/* Bank Transfer Details */}
      <div className="border border-foreground/10 p-6 flex flex-col gap-4 text-left">
        <h4 className="text-[10px] uppercase tracking-widest text-foreground/40 font-bold border-b border-foreground/5 pb-2">
          Bank Transfer Details
        </h4>
        
        <div className="flex flex-col gap-3">
          <div className="flex justify-between items-baseline text-xs">
            <span className="text-foreground/50 font-light">Bank Name</span>
            <span className="font-medium text-foreground">{bankName}</span>
          </div>
          
          <div className="flex justify-between items-baseline text-xs">
            <span className="text-foreground/50 font-light">Account Name</span>
            <span className="font-medium text-foreground">{accountName}</span>
          </div>

          <div className="flex justify-between items-center text-xs mt-1 pt-1 border-t border-foreground/5">
            <div className="flex flex-col">
              <span className="text-foreground/50 font-light text-[10px] uppercase tracking-wider">Account Number</span>
              <span className="font-semibold text-foreground text-sm tracking-wider mt-0.5">{accountNumber}</span>
            </div>
            
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 border border-foreground/15 px-3 py-1.5 text-[10px] uppercase tracking-wider hover:bg-foreground hover:text-background transition-all duration-300"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Instruction Alert */}
      <div className="bg-sage/10 border border-sage/20 p-4 text-left flex gap-3 items-start">
        <AlertCircle className="w-4 h-4 text-sage shrink-0 mt-0.5" />
        <p className="text-xs text-foreground/80 font-light leading-relaxed">
          <span className="font-semibold">Important:</span> Use your Full Name (<span className="font-medium underline">{customerName}</span>) or Phone Number as the transfer narration so we can verify your order.
        </p>
      </div>

      {/* Confirm Payment WhatsApp button */}
      <div className="flex flex-col gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-4 bg-foreground text-background text-xs tracking-widest uppercase font-semibold transition-all duration-300 hover:bg-sage hover:text-foreground flex items-center justify-center gap-2 rounded-none"
        >
          <MessageSquare className="w-4 h-4" />
          <span>Confirm Payment</span>
        </a>
        
        <button
          onClick={onReset}
          className="text-[10px] uppercase tracking-widest text-foreground/40 hover:text-foreground transition-colors duration-300 font-medium"
        >
          Back to Shop
        </button>
      </div>
    </div>
  );
}
