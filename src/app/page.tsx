'use client';

import React, { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { ShoppingBag, ChevronDown, Check } from 'lucide-react';
import Image from 'next/image';

interface Product {
  id: string;
  name: string;
  price: number;
  sizes: string[];
  colors: string[];
  image: string;
  description: string;
}

const products: Product[] = [
  {
    id: 'tee',
    name: 'Multimudia Graphic Tee',
    price: 18500,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Off-White', 'Charcoal', 'Sage'],
    image: '/images/graphic-tee.png',
    description: '100% organic cotton tee featuring the signature Multimudia typographic print. Relaxed fit.',
  },
  {
    id: 'hoodie',
    name: 'Multimudia Heavyweight Hoodie',
    price: 32000,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Sage', 'Charcoal', 'Cream'],
    image: '/images/heavyweight-hoodie.png',
    description: 'Ultra-soft 450gsm brushback fleece hoodie. Cut with a slightly dropped shoulder.',
  },
  {
    id: 'tote',
    name: 'Multimudia Tote Bag',
    price: 10000,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Cream', 'Charcoal'],
    image: '/images/tote-bag.png',
    description: 'Durable heavyweight cotton canvas tote with raw edges and printed accent logo.',
  },
  {
    id: 'cap',
    name: 'Multimudia Strapback Cap',
    price: 12500,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Charcoal', 'Sage', 'Cream'],
    image: '/images/cap.png',
    description: 'Unstructured six-panel cap in washed cotton twill with an adjustable fabric strap.',
  },
];

function ProductCard({ product }: { product: Product }) {
  const { addToCart } = useCart();
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [added, setAdded] = useState(false);

  const handleAddToOrder = () => {
    addToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      size: selectedSize,
      color: selectedColor,
      image: product.image,
    });
    
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="flex flex-col group">
      {/* Product Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#f4f1ea] transition-all duration-500 ease-out">
        <Image
          src={product.image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 25vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          priority
        />
      </div>

      {/* Product Details */}
      <div className="mt-6 flex flex-col flex-1">
        <div className="flex justify-between items-start gap-4">
          <h3 className="font-light tracking-wide text-base text-foreground">
            {product.name}
          </h3>
          <span className="font-medium text-base text-foreground shrink-0">
            ₦{product.price.toLocaleString()}
          </span>
        </div>
        
        <p className="mt-2 text-xs font-light text-foreground/60 leading-relaxed min-h-[32px]">
          {product.description}
        </p>

        {/* Options */}
        <div className="mt-6 grid grid-cols-2 gap-4">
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

  return (
    <div className="min-h-screen bg-[#fdfbf7] flex flex-col">
      {/* Editorial Navigation */}
      <header className="w-full px-6 md:px-12 py-8 flex justify-between items-center border-b border-foreground/5 bg-[#fdfbf7]/80 backdrop-blur-md sticky top-[36px] z-40">
        <div className="flex flex-col">
          <span className="text-xl md:text-2xl font-light tracking-[0.2em] text-foreground uppercase">
            Multimudia
          </span>
          <span className="text-[9px] tracking-[0.25em] text-foreground/40 uppercase mt-0.5">
            Lookbook / Pre-Order
          </span>
        </div>
        
        <button className="flex items-center gap-2 text-xs tracking-widest uppercase font-medium hover:text-sage transition-colors duration-300">
          <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
          <span>Cart ({cartCount})</span>
        </button>
      </header>

      {/* Hero Section */}
      <section className="px-6 md:px-12 py-16 md:py-24 max-w-4xl">
        <h2 className="text-xs uppercase tracking-[0.3em] text-sage font-semibold mb-4">
          Collection 01
        </h2>
        <h3 className="text-3xl md:text-5xl font-light tracking-tight text-foreground leading-[1.15] mb-6">
          An exercise in simplicity, structure, and material longevity.
        </h3>
        <p className="text-base text-foreground/60 font-light leading-relaxed max-w-2xl">
          Designed in Tokyo, produced on-demand. Every piece is cut from premium organic textiles and tailored to age beautifully. By manufacturing only what is pre-ordered, we eliminate waste entirely.
        </p>
      </section>

      {/* Catalog Grid */}
      <section className="px-6 md:px-12 pb-24 flex-1">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-16">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="w-full px-6 md:px-12 py-12 border-t border-foreground/5 bg-[#fdfbf7] text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-6 text-xs text-foreground/40 font-light">
        <div>
          <span>© 2026 Multimudia. Crafted on-demand. All rights reserved.</span>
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

