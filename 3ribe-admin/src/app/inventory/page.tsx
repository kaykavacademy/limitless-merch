'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/utils/supabaseClient';
import { Plus, X, Package, RefreshCw, Trash2, ChevronLeft, ChevronRight, Pencil } from 'lucide-react';

interface Product {
  id: string;
  created_at: string;
  name: string;
  price: number;
  sizes: string[];
  colors: string[];
  image_url?: string;
  image_urls?: string[];
  quality_pricing?: { quality: string; price: number }[];
}

const ImageThumbnail = ({ 
  item, 
  onMoveLeft, 
  onMoveRight, 
  onRemove, 
  isFirst, 
  isLast 
}: { 
  item: File | string; 
  onMoveLeft: () => void; 
  onMoveRight: () => void; 
  onRemove: () => void; 
  isFirst: boolean; 
  isLast: boolean; 
}) => {
  const [preview, setPreview] = useState<string>('');

  useEffect(() => {
    if (typeof item === 'string') {
      setPreview(item);
    } else {
      const url = URL.createObjectURL(item);
      setPreview(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [item]);

  if (!preview) return null;

  const displayName = typeof item === 'string' ? item.split('/').pop() || 'Image URL' : item.name;

  return (
    <div className="relative group w-24 h-32 border border-foreground/5 bg-foreground/5 overflow-hidden flex flex-col justify-between p-1">
      <img src={preview} alt={displayName} className="w-full h-20 object-cover" />
      <div className="flex flex-col text-[8px] text-foreground/50 px-1 mt-1 leading-tight">
        <span className="truncate max-w-[80px]" title={displayName}>{displayName}</span>
        {isFirst && <span className="text-[7px] bg-sage text-foreground px-1 py-0.5 mt-0.5 uppercase tracking-wider font-semibold self-start">Primary</span>}
      </div>
      
      {/* Overlay Actions on Hover */}
      <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-1">
        <div className="flex justify-end">
          <button 
            type="button" 
            onClick={onRemove} 
            className="text-white hover:text-red-400 p-0.5 transition-colors"
            title="Remove"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
        <div className="flex justify-center gap-1.5 mb-1">
          <button
            type="button"
            disabled={isFirst}
            onClick={onMoveLeft}
            className="text-white disabled:opacity-30 hover:text-sage transition-colors p-0.5"
            title="Move Left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={isLast}
            onClick={onMoveRight}
            className="text-white disabled:opacity-30 hover:text-sage transition-colors p-0.5"
            title="Move Right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default function Inventory() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Form Fields
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [qualityPricing, setQualityPricing] = useState<{ quality: string; price: string }[]>([{ quality: 'Normal', price: '' }]);
  const [sizesInput, setSizesInput] = useState('');
  const [colorsInput, setColorsInput] = useState('');
  const [imageFiles, setImageFiles] = useState<(File | string)[]>([]);

  const resetForm = () => {
    setEditingProductId(null);
    setName('');
    setQualityPricing([{ quality: 'Normal', price: '' }]);
    setSizesInput('');
    setColorsInput('');
    setImageFiles([]);
    setSubmitError(null);
    const fileInput = document.getElementById('product-image-input') as HTMLInputElement;
    if (fileInput) fileInput.value = '';
  };

  const moveLeft = (index: number) => {
    if (index === 0) return;
    const newFiles = [...imageFiles];
    const temp = newFiles[index];
    newFiles[index] = newFiles[index - 1];
    newFiles[index - 1] = temp;
    setImageFiles(newFiles);
  };

  const moveRight = (index: number) => {
    if (index === imageFiles.length - 1) return;
    const newFiles = [...imageFiles];
    const temp = newFiles[index];
    newFiles[index] = newFiles[index + 1];
    newFiles[index + 1] = temp;
    setImageFiles(newFiles);
  };

  const removeFile = (index: number) => {
    const newFiles = imageFiles.filter((_, i) => i !== index);
    setImageFiles(newFiles);
  };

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
      console.error('Error fetching products', err);
      setError(err.message || 'Could not load products.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError(null);

    if (imageFiles.length === 0) {
      setSubmitError('Please add at least one product image');
      setSubmitting(false);
      return;
    }

    // Parsing comma-separated lists
    const sizes = sizesInput.split(',').map(s => s.trim()).filter(Boolean);
    const colors = colorsInput.split(',').map(c => c.trim()).filter(Boolean);

    const formattedQualityPricing = qualityPricing.map(q => ({ quality: q.quality, price: parseInt(q.price, 10) }));
    if (formattedQualityPricing.some(q => isNaN(q.price))) {
      setSubmitError('All quality pricing tiers must have a valid number.');
      setSubmitting(false);
      return;
    }

    try {
      // 1. Upload to Supabase Storage in parallel/sequence using Promise.all map
      const uploadPromises = imageFiles.map(async (item, index) => {
        if (typeof item === 'string') return item;
        const file = item as File;
        const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, '_');
        const filePath = `${Date.now()}_${index}_${safeName}`;
        const { data, error } = await supabase.storage
          .from('product-images')
          .upload(filePath, file, {
            cacheControl: '3600',
            upsert: false
          });

        if (error) {
          throw new Error(`Image upload failed for ${file.name}: ${error.message}`);
        }

        const { data: urlData } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);
        
        return urlData.publicUrl;
      });

      const imageUrls = await Promise.all(uploadPromises);

      // 3. Database insert or update
      if (editingProductId) {
        const { error: dbError } = await supabase
          .from('products')
          .update({
            name,
            price: formattedQualityPricing[0]?.price || 0,
            quality_pricing: formattedQualityPricing,
            sizes,
            colors,
            image_urls: imageUrls
          })
          .eq('id', editingProductId);

        if (dbError) throw new Error(`Database update failed: ${dbError.message}`);
      } else {
        const { error: dbError } = await supabase
          .from('products')
          .insert([
            {
              name,
              price: formattedQualityPricing[0]?.price || 0,
              quality_pricing: formattedQualityPricing,
              sizes,
              colors,
              image_urls: imageUrls
            }
          ]);

        if (dbError) throw new Error(`Database insert failed: ${dbError.message}`);
      }

      // Reset Form & Close Modal
      resetForm();
      setIsModalOpen(false);
      
      // Refresh Data Table
      fetchProducts();
    } catch (err: any) {
      console.error('Error adding product', err);
      setSubmitError(err.message || 'Failed to save product.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProductId(product.id);
    setName(product.name);
    if (product.quality_pricing && product.quality_pricing.length > 0) {
      setQualityPricing(product.quality_pricing.map(q => ({ quality: q.quality, price: q.price.toString() })));
    } else {
      setQualityPricing([{ quality: 'Normal', price: product.price.toString() }]);
    }
    setSizesInput(product.sizes.join(', '));
    setColorsInput(product.colors.join(', '));
    setImageFiles(product.image_urls || (product.image_url ? [product.image_url] : []));
    setIsModalOpen(true);
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;
    
    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);

      if (error) {
        throw new Error(error.message);
      }
      
      // Refresh Table
      fetchProducts();
    } catch (err: any) {
      console.error('Error deleting product', err);
      alert(`Delete failed: ${err.message}`);
    }
  };

  return (
    <div className="flex-1 p-6 md:p-10 max-w-7xl w-full mx-auto flex flex-col gap-8">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-foreground/5 pb-6">
        <div className="flex flex-col gap-1">
          <span className="text-[10px] uppercase tracking-[0.2em] font-semibold text-sage">
            Catalog Management
          </span>
          <h1 className="text-2xl md:text-3xl font-light text-foreground tracking-tight">
            Inventory
          </h1>
        </div>

        <div className="flex gap-3">
          <button
            onClick={fetchProducts}
            disabled={loading}
            className="flex items-center gap-2 border border-foreground/15 px-4 py-2.5 text-xs tracking-wider uppercase font-medium hover:bg-foreground/5 transition-all duration-300 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          
          <button
            onClick={() => {
              resetForm();
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-foreground text-background px-4 py-2.5 text-xs tracking-wider uppercase font-semibold hover:bg-sage hover:text-foreground transition-all duration-300"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 p-4 text-xs text-red-500 font-light flex flex-col gap-2">
          <span>Error loading products: {error}</span>
          <span className="text-foreground/50">Ensure the 'products' table exists in your Supabase database.</span>
        </div>
      )}

      {/* Products Table */}
      <div className="border border-foreground/5 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-foreground/5 bg-[#f4f1ea]/40 text-[10px] uppercase tracking-widest text-foreground/50 font-medium">
              <th className="py-4 px-6">Product details</th>
              <th className="py-4 px-6">Price</th>
              <th className="py-4 px-6">Sizes</th>
              <th className="py-4 px-6">Colors</th>
              <th className="py-4 px-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-foreground/5 text-xs font-light">
            {loading ? (
              [...Array(3)].map((_, idx) => (
                <tr key={idx} className="animate-pulse">
                  <td className="py-5 px-6"><div className="h-4 w-40 bg-foreground/10" /></td>
                  <td className="py-5 px-6"><div className="h-4 w-16 bg-foreground/10" /></td>
                  <td className="py-5 px-6"><div className="h-4 w-28 bg-foreground/10" /></td>
                  <td className="py-5 px-6"><div className="h-4 w-20 bg-foreground/10" /></td>
                  <td className="py-5 px-6"><div className="h-4 w-6 bg-foreground/10 ml-auto" /></td>
                </tr>
              ))
            ) : products.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-12 text-center text-foreground/40 font-light">
                  <Package className="w-8 h-8 mx-auto mb-2 opacity-30 stroke-[1.5]" />
                  <span>No products found in inventory.</span>
                </td>
              </tr>
            ) : (
              products.map((product) => (
                <tr key={product.id} className="hover:bg-[#f4f1ea]/25 transition-colors">
                  <td className="py-4 px-6 font-normal text-foreground">
                    <div className="flex items-center gap-3">
                      {product.image_urls && product.image_urls.length > 0 ? (
                        <img 
                          src={product.image_urls[0]} 
                          alt={product.name} 
                          className="w-8 h-10 object-cover bg-foreground/5"
                        />
                      ) : product.image_url ? (
                        <img 
                          src={product.image_url} 
                          alt={product.name} 
                          className="w-8 h-10 object-cover bg-foreground/5"
                        />
                      ) : (
                        <div className="w-8 h-10 bg-foreground/5 flex items-center justify-center text-[10px] text-foreground/30">
                          N/A
                        </div>
                      )}
                      <span>{product.name}</span>
                    </div>
                  </td>
                  <td className="py-4 px-6 font-medium text-foreground">
                    {product.quality_pricing && product.quality_pricing.length > 0 ? (
                      <div className="flex flex-col gap-1">
                        {product.quality_pricing.map((q, i) => (
                          <span key={i} className="text-[11px] whitespace-nowrap">
                            <span className="text-foreground/50 mr-1">{q.quality}:</span>
                            ₦{q.price.toLocaleString()}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span>₦{product.price.toLocaleString()}</span>
                    )}
                  </td>
                  <td className="py-4 px-6 text-foreground/70">
                    <div className="flex flex-wrap gap-1">
                      {product.sizes.map((s) => (
                        <span key={s} className="border border-foreground/10 px-1.5 py-0.5 text-[9px] uppercase tracking-wide">
                          {s}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-foreground/70">
                    <div className="flex flex-wrap gap-1">
                      {product.colors.map((c) => (
                        <span key={c} className="bg-foreground/5 px-2 py-0.5 text-[9px] font-medium rounded-none">
                          {c}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <button
                      onClick={() => handleEditProduct(product)}
                      className="text-foreground/40 hover:text-foreground transition-colors p-1 mr-2"
                      title="Edit Product"
                    >
                      <Pencil className="w-4 h-4 stroke-[1.5]" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(product.id)}
                      className="text-foreground/40 hover:text-red-500 transition-colors p-1"
                      title="Delete Product"
                    >
                      <Trash2 className="w-4 h-4 stroke-[1.5]" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add Product Modal overlay */}
      <div 
        className={`fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 transition-opacity duration-300 ${
          isModalOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setIsModalOpen(false)}
      >
        <div 
          className={`w-full max-w-2xl bg-background border border-foreground/5 p-8 flex flex-col max-h-[90vh] shadow-xl transition-all duration-300 ease-out ${
            isModalOpen ? 'scale-100 opacity-100' : 'scale-95 opacity-0'
          }`}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center mb-6 border-b border-foreground/5 pb-4">
            <span className="text-sm uppercase tracking-widest font-semibold text-foreground">
              {editingProductId ? 'Edit Product' : 'Add New Product'}
            </span>
            <button 
              onClick={() => {
                resetForm();
                setIsModalOpen(false);
              }}
              className="text-foreground/50 hover:text-foreground p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleAddProduct} className="flex-1 flex flex-col gap-6 overflow-y-auto pr-1 scrollbar-thin">
            <div className="flex flex-col">
              <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-1 font-medium">
                Product Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Authority Tee"
                className="w-full bg-transparent border-b border-foreground/15 py-2 text-sm focus:outline-none focus:border-foreground/50 rounded-none text-foreground placeholder-foreground/30 font-light"
              />
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-2 font-medium">
                Quality Pricing
              </label>
              {qualityPricing.map((q, index) => (
                <div key={index} className="flex gap-4 items-center mb-3">
                  <div className="flex-1">
                    <input
                      type="text"
                      required
                      value={q.quality}
                      onChange={(e) => {
                        const newQ = [...qualityPricing];
                        newQ[index].quality = e.target.value;
                        setQualityPricing(newQ);
                      }}
                      placeholder="e.g. Normal, High Quality"
                      className="w-full bg-transparent border-b border-foreground/15 py-2 text-sm focus:outline-none focus:border-foreground/50 rounded-none text-foreground placeholder-foreground/30 font-light"
                    />
                  </div>
                  <div className="flex-1">
                    <input
                      type="number"
                      required
                      value={q.price}
                      onChange={(e) => {
                        const newQ = [...qualityPricing];
                        newQ[index].price = e.target.value;
                        setQualityPricing(newQ);
                      }}
                      placeholder="Price (₦)"
                      className="w-full bg-transparent border-b border-foreground/15 py-2 text-sm focus:outline-none focus:border-foreground/50 rounded-none text-foreground placeholder-foreground/30 font-light"
                    />
                  </div>
                  {qualityPricing.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setQualityPricing(qualityPricing.filter((_, i) => i !== index))}
                      className="text-foreground/40 hover:text-red-500 mb-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={() => setQualityPricing([...qualityPricing, { quality: '', price: '' }])}
                className="text-[10px] uppercase tracking-widest text-sage hover:text-foreground font-medium self-start mt-1 transition-colors"
              >
                + Add Quality Tier
              </button>
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-1 font-medium">
                Sizes (comma-separated list)
              </label>
              <input
                type="text"
                required
                value={sizesInput}
                onChange={(e) => setSizesInput(e.target.value)}
                placeholder="S, M, L, XL, XXL, 3XL, 4XL"
                className="w-full bg-transparent border-b border-foreground/15 py-2 text-sm focus:outline-none focus:border-foreground/50 rounded-none text-foreground placeholder-foreground/30 font-light"
              />
              <span className="text-[9px] text-foreground/40 mt-1 font-light">Sizes will be stored as an array of tags.</span>
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-1 font-medium">
                Colors (comma-separated list)
              </label>
              <input
                type="text"
                required
                value={colorsInput}
                onChange={(e) => setColorsInput(e.target.value)}
                placeholder="White, Black, Red"
                className="w-full bg-transparent border-b border-foreground/15 py-2 text-sm focus:outline-none focus:border-foreground/50 rounded-none text-foreground placeholder-foreground/30 font-light"
              />
              <span className="text-[9px] text-foreground/40 mt-1 font-light">Colors will be stored as tags.</span>
            </div>

            <div className="flex flex-col">
              <label className="text-[10px] uppercase tracking-widest text-foreground/40 mb-2 font-medium">
                Product Images
              </label>
              <input
                id="product-image-input"
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => {
                  if (e.target.files && e.target.files.length > 0) {
                    const newFiles = Array.from(e.target.files);
                    setImageFiles(prev => [...prev, ...newFiles]);
                  }
                  e.target.value = ''; // Reset so the same file can be selected again
                }}
                className="w-full text-xs text-foreground/70 file:mr-4 file:py-2 file:px-4 file:border file:border-foreground/10 file:bg-transparent file:text-[10px] file:uppercase file:tracking-widest file:text-foreground hover:file:bg-foreground/5 file:transition-colors file:cursor-pointer focus:outline-none font-light"
              />
              
              {/* Image Preview Grid */}
              {imageFiles.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-3 p-3 bg-foreground/5 border border-foreground/5">
                  {imageFiles.map((item, index) => {
                    const key = typeof item === 'string' ? `${item}-${index}` : `${item.name}-${index}`;
                    return (
                      <ImageThumbnail
                        key={key}
                        item={item}
                      onMoveLeft={() => moveLeft(index)}
                      onMoveRight={() => moveRight(index)}
                      onRemove={() => removeFile(index)}
                      isFirst={index === 0}
                      isLast={index === imageFiles.length - 1}
                    />
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex flex-col mt-4">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 bg-foreground text-background text-xs tracking-widest uppercase font-semibold transition-all duration-300 hover:bg-sage hover:text-foreground disabled:opacity-50 rounded-none"
              >
                {submitting ? 'Securing...' : (editingProductId ? 'Update Product' : 'Add Product')}
              </button>

              {submitError && (
                <p className="text-red-500 text-[11px] font-light mt-3 text-center leading-normal">
                  {submitError}
                </p>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
