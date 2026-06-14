'use client';

import React, { useState, useEffect } from 'react';
import { useCart } from '@/context/CartContext';
import { ShoppingBag, ChevronDown, Check, X } from 'lucide-react';
import Image from 'next/image';
import CartSummary from '@/components/CartSummary';
import CustomerForm from '@/components/CustomerForm';
import CheckoutSuccess from '@/components/CheckoutSuccess';
import { supabase } from '@/utils/supabaseClient';

interface Product {
  id: string;
  name: string;
  price: number;
  sizes: string[];
  colors: string[];
  image_urls?: string[];
  image_url?: string;
  description?: string;
  quality_pricing?: { quality: string; price: number }[];
}

const getFallbackDescription = (name: string) => {
  const lowercaseName = name.toLowerCase();
  if (lowercaseName.includes('blueprint')) return 'A structured, minimal design exploring technical blueprints. Crafted from heavy-gauge white cotton twill.';
  if (lowercaseName.includes('warfare')) return 'A striking brush-stroke typographic circular icon in white, printed on vintage charcoal grey and black bases.';
  if (lowercaseName.includes('all things')) return 'A bold, minimal text statement exploring existence. Tailored for a relaxed drape in deep black.';
  if (lowercaseName.includes('limitless authority')) return 'A premium heavyweight black tee combining bold kanji typography with clean English text.';
  if (lowercaseName.includes('limitless')) return 'A clean, essential typographic tee on warm cream cotton, celebrating infinite potential.';
  return 'Premium quality 3ribe merchandise. Crafted on-demand for maximum comfort and style.';
};

function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState(product.sizes?.[0] || '');
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0] || '');
  
  const defaultQuality = product.quality_pricing && product.quality_pricing.length > 0 
    ? product.quality_pricing[0] 
    : { quality: 'Normal', price: product.price };
  const [selectedQuality, setSelectedQuality] = useState(defaultQuality);

  const [added, setAdded] = useState(false);

  const isOversized = ['3XL', '4XL', '5XL'].includes(selectedSize);
  const finalPrice = selectedQuality.price + (isOversized ? 2000 : 0);

  useEffect(() => {
    if (product.sizes?.length > 0 && !selectedSize) {
      setSelectedSize(product.sizes[0]);
    }
  }, [product.sizes, selectedSize]);

  useEffect(() => {
    if (product.colors?.length > 0 && !selectedColor) {
      setSelectedColor(product.colors[0]);
    }
  }, [product.colors, selectedColor]);

  const images = product.image_urls && product.image_urls.length > 0 
    ? product.image_urls 
    : (product.image_url ? [product.image_url] : ['/images/placeholder.png']);

  const handleAddToOrder = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: finalPrice,
      size: selectedSize,
      color: selectedColor,
      quality: selectedQuality.quality,
      image: images[0],
    });
    
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="flex flex-col group">
      {/* Product Image Scrollable Gallery */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f4f1ea]">
        {/* Horizontal scroll container with snap */}
        <div className="w-full h-full flex overflow-x-auto snap-x snap-mandatory scrollbar-none">
          {images.map((img, idx) => (
            <div key={img} className="w-full h-full shrink-0 snap-start relative">
              <Image
                src={img}
                alt={`${product.name} ${idx + 1}`}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-102"
                priority={idx === 0}
              />
            </div>
          ))}
        </div>
        
        {/* Swipe overlay indicator */}
        {images.length > 1 && (
          <div className="absolute bottom-3 right-3 bg-background/80 backdrop-blur-sm px-2 py-0.5 text-[9px] tracking-widest text-foreground/60 uppercase font-medium pointer-events-none z-10">
            Swipe to view
          </div>
        )}
      </div>

      {/* Product Details */}
      <div className="mt-6 flex flex-col flex-1">
        <div className="flex justify-between items-start gap-4">
          <h3 className="font-light tracking-wide text-base text-foreground">
            {product.name}
          </h3>
          <div className="flex flex-col items-end shrink-0">
            <span className="font-medium text-base text-foreground">
              ₦{finalPrice.toLocaleString()}
            </span>
            {isOversized && (
              <span className="text-[10px] text-foreground/40 mt-1 font-light">
                (+ ₦2,000 for 3XL+)
              </span>
            )}
          </div>
        </div>
        
        <p className="mt-2 text-xs font-light text-foreground/60 leading-relaxed min-h-[32px]">
          {product.description || getFallbackDescription(product.name)}
        </p>

        {/* Options */}
        <div className="mt-6 grid grid-cols-2 gap-4">
          {product.quality_pricing && product.quality_pricing.length > 0 && (
            <div className="relative flex flex-col col-span-2 mb-2">
              <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-1 font-medium">
                Quality
              </label>
              <div className="relative">
                <select
                  value={selectedQuality.quality}
                  onChange={(e) => {
                    const found = product.quality_pricing?.find(q => q.quality === e.target.value);
                    if (found) setSelectedQuality(found);
                  }}
                  className="w-full bg-transparent border-b border-foreground/15 py-1 text-xs focus:outline-none focus:border-foreground/50 appearance-none rounded-none text-foreground cursor-pointer pr-6 font-light"
                >
                  {product.quality_pricing.map((q) => (
                    <option key={q.quality} value={q.quality}>
                      {q.quality}
                    </option>
                  ))}
                </select>
                <ChevronDown className="absolute right-0 bottom-1.5 w-3 h-3 text-foreground/40 pointer-events-none" />
              </div>
            </div>
          )}

          <div className="relative flex flex-col">
            <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-1 font-medium">
              Size
            </label>
            <div className="relative">
              <select
                value={selectedSize}
                onChange={(e) => setSelectedSize(e.target.value)}
                className="w-full bg-transparent border-b border-foreground/15 py-1 text-xs focus:outline-none focus:border-foreground/50 appearance-none rounded-none text-foreground cursor-pointer pr-6 font-light"
              >
                {product.sizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-0 bottom-1.5 w-3 h-3 text-foreground/40 pointer-events-none" />
            </div>
          </div>

          <div className="relative flex flex-col">
            <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-1 font-medium">
              Color
            </label>
            <div className="relative">
              <select
                value={selectedColor}
                onChange={(e) => setSelectedColor(e.target.value)}
                className="w-full bg-transparent border-b border-foreground/15 py-1 text-xs focus:outline-none focus:border-foreground/50 appearance-none rounded-none text-foreground cursor-pointer pr-6 font-light"
              >
                {product.colors.map((color) => (
                  <option key={color} value={color}>
                    {color}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-0 bottom-1.5 w-3 h-3 text-foreground/40 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Add Button */}
        <button
          onClick={handleAddToOrder}
          disabled={added}
          className={`mt-6 w-full py-3 text-xs tracking-widest uppercase font-semibold transition-all duration-300 flex items-center justify-center gap-2 rounded-none border ${
            added
              ? 'bg-sage border-sage text-background'
              : 'bg-foreground border-foreground text-background hover:bg-transparent hover:text-foreground'
          }`}
        >
          {added ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added to Order</span>
            </>
          ) : (
            <span>Add to Order</span>
          )}
        </button>
      </div>
    </div>
  );
}

export default function Home() {
  const { cartCount } = useCart();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [successData, setSuccessData] = useState<{ customerName: string; totalAmount: number } | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const handleSuccess = (name: string, total: number) => {
    setSuccessData({ customerName: name, totalAmount: total });
    setIsCartOpen(false);
  };

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      setError(null);
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) {
          throw new Error(error.message);
        }

        setProducts(data || []);
      } catch (err: any) {
        console.error('Error fetching products from database', err);
        setError(err.message || 'Failed to load catalog.');
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col relative">
      {/* Editorial Navigation */}
      <header className="w-full px-6 md:px-12 py-8 flex justify-between items-center border-b border-foreground/5 bg-[#fdfbf7]/80 backdrop-blur-md sticky top-[36px] z-40">
        <div className="flex flex-col">
          <span className="text-xl md:text-2xl font-light tracking-[0.2em] text-foreground uppercase">
            3ribe
          </span>
        </div>
        
        {!successData && (
          <button 
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2 text-xs tracking-widest uppercase font-medium bg-foreground text-background hover:bg-sage hover:text-foreground transition-all duration-300 px-4 py-2.5 shadow-sm"
          >
            <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
            <span>Check-Out Cart ({cartCount})</span>
          </button>
        )}
      </header>

      {successData ? (
        <div className="flex-1 flex items-center justify-center py-16 px-6 mt-6">
          <CheckoutSuccess
            customerName={successData.customerName}
            totalAmount={successData.totalAmount}
            onReset={() => setSuccessData(null)}
          />
        </div>
      ) : (
        /* Main Layout Grid */
        <div className="flex-1 flex flex-col lg:flex-row gap-12 px-6 md:px-12 pb-24 max-w-7xl mx-auto w-full mt-12">
          {/* Left Column: Products */}
          <div className="flex-1">
            {/* Hero Section */}
            <section className="py-8 md:py-12 max-w-4xl">
              <h2 className="text-xs uppercase tracking-[0.3em] text-sage font-semibold mb-4">
                Collection 01
              </h2>
              <h1 className="text-4xl md:text-6xl font-light tracking-tight text-foreground leading-[1.1] mb-6 uppercase">
                3ribe Merch Store
              </h1>
              <p className="text-xl md:text-2xl text-foreground/85 font-light leading-relaxed max-w-2xl tracking-wide font-sans">
                2026 isn't just another year. It’s the year of the Limitless. We are Armed. We are Dangerous. We are Authority.
              </p>
            </section>

            {/* Catalog Grid */}
            <section className="mt-12">
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-16">
                  {[...Array(4)].map((_, idx) => (
                    <div key={idx} className="flex flex-col animate-pulse">
                      <div className="aspect-[3/4] w-full bg-[#f4f1ea] mb-6" />
                      <div className="h-6 w-3/4 bg-[#f4f1ea] mb-3" />
                      <div className="h-4 w-1/4 bg-[#f4f1ea] mb-4" />
                      <div className="h-12 w-full bg-[#f4f1ea]" />
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="py-12 text-center text-red-500 font-light border border-red-500/20 bg-red-500/5 p-6">
                  <p className="text-sm">Failed to load catalog: {error}</p>
                  <p className="text-xs text-foreground/50 mt-2">Please try refreshing the page or checking your connection.</p>
                </div>
              ) : products.length === 0 ? (
                <div className="py-24 text-center text-foreground/40 font-light">
                  <p className="text-sm">No products available in the catalog.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-16">
                  {products.map((product, idx) => (
                    <div 
                      key={product.id}
                      className={idx === products.length - 1 && products.length % 2 !== 0 ? 'md:col-span-2 md:max-w-md md:mx-auto w-full' : ''}
                    >
                      <ProductCard product={product} />
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Desktop Right Column: Sticky Sidebar Cart */}
          <aside className="hidden lg:block w-80 shrink-0">
            <div className="sticky top-[140px] bg-background border border-foreground/5 p-6 h-[calc(100vh-180px)] overflow-y-auto scrollbar-thin flex flex-col gap-6">
              <CartSummary />
              <CustomerForm onSuccess={handleSuccess} />
            </div>
          </aside>
        </div>
      )}

      {/* Mobile Drawer (Bottom Sheet or Full Screen overlay) */}
      <div 
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-50 transition-opacity duration-300 lg:hidden ${
          isCartOpen && !successData ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsCartOpen(false)}
      >
        <div 
          className={`absolute right-0 top-0 bottom-0 w-full max-w-md bg-background p-6 flex flex-col transition-transform duration-300 ease-out ${
            isCartOpen && !successData ? 'translate-x-0' : 'translate-x-full'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-6 border-b border-foreground/5 pb-4">
            <span className="text-sm uppercase tracking-widest font-semibold text-foreground">Shopping Cart</span>
            <button 
              onClick={() => setIsCartOpen(false)}
              className="text-foreground/50 hover:text-foreground p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto scrollbar-thin pr-1">
            <CartSummary />
            <CustomerForm onSuccess={handleSuccess} />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="w-full px-6 md:px-12 py-12 border-t border-foreground/5 bg-[#fdfbf7] text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-foreground/40 font-light">
        <div>
          <span>© 2026 3ribe. Crafted on-demand. All rights reserved.</span>
        </div>
        <div className="flex gap-8">
          <a href="#" className="hover:text-foreground transition-colors">Shipping & Returns</a>
          <a href="#" className="hover:text-foreground transition-colors">Sizing Guide</a>
          <a href="#" className="hover:text-foreground transition-colors">Contact</a>
        </div>
      </footer>
    </div>
  );
}


