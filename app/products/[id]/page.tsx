'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { useCartStore } from '../../store/cart';
import { formatZar } from '../../../lib/currency';
import { ChevronLeftIcon, SparklesIcon, TruckIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import type { ProductSize } from '../../types/product';

type Product = {
  id: string; name: string; price: number; description?: string; sizes: string[];
  features?: string[]; imageUrl?: string; images?: string[]; category?: string;
  inStock: boolean; stockBySize?: Record<string, number>;
};

export default function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const addItem = useCartStore(state => state.addItem);
  const [product, setProduct] = useState<Product | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    fetch(`/api/products?id=${id}`).then(response => response.json()).then(data => {
      if (data?.id) {
        setProduct(data);
        setSelectedImage(0);
        setSelectedSize(null);
      } else setProduct(null);
    }).catch(() => setProduct(null)).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-32 text-center text-xs uppercase tracking-widest text-black/40">Loading product…</div>;
  if (!product) return <main className="mx-auto max-w-6xl px-4 py-32 text-center"><h1 className="font-serif text-3xl">Product not found</h1><Link href="/products" className="mt-5 inline-block text-xs underline">Back to collection</Link></main>;

  const images = product.images?.length ? product.images : product.imageUrl ? [product.imageUrl] : [];
  const addToBag = () => {
    if (!selectedSize) return setMessage('Choose an available size before adding this piece to your bag.');
    addItem(product.id, selectedSize as ProductSize);
    setMessage(`${product.name} · size ${selectedSize} added to your bag.`);
  };

  return <main className="mx-auto max-w-[1440px] px-4 py-10 sm:px-8 sm:py-14 lg:px-12">
    <Link href="/products" className="mb-8 inline-flex items-center gap-2 text-xs text-black/50 hover:text-black"><ChevronLeftIcon className="h-4 w-4" />Back to collection</Link>
    <div className="grid gap-8 md:grid-cols-2 lg:gap-16">
      <div className="min-w-0">
        <div className="relative aspect-[4/5] overflow-hidden bg-[#ece9e3]">{images[selectedImage] ? <img src={images[selectedImage]} alt={`${product.name}, view ${selectedImage + 1}`} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-black/35">SPACE 404</div>}{product.category && <span className="absolute right-4 top-4 bg-white/90 px-3 py-2 text-[9px] uppercase tracking-wider">{product.category}</span>}</div>
        {images.length > 1 && <div aria-label="Product photos" className="mt-3 flex gap-2 overflow-x-auto pb-1">{images.map((image, index) => <button key={`${image}-${index}`} type="button" onClick={() => setSelectedImage(index)} aria-label={`Show product photo ${index + 1}`} aria-pressed={selectedImage === index} className={`h-20 w-16 shrink-0 overflow-hidden border-2 transition ${selectedImage === index ? 'border-black' : 'border-transparent opacity-60 hover:opacity-100'}`}><img src={image} alt="" className="h-full w-full object-cover" /></button>)}</div>}
      </div>
      <div className="flex flex-col">
        <p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#a62132]">SPACE 404 / {product.category || 'Collection'}</p>
        <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">{product.name}</h1>
        <p className="mt-4 text-xl">{formatZar(Number(product.price))}</p>
        <p className="mt-5 border-b border-black/10 pb-7 text-sm leading-7 text-black/60">{product.description}</p>

        <div className="py-7">
          <div className="mb-4 flex items-center justify-between"><h2 className="text-xs font-semibold uppercase tracking-wider">Select size</h2><span className="text-[10px] text-black/45">{selectedSize ? `Selected: ${selectedSize}` : 'Choose one to continue'}</span></div>
          <div className="flex flex-wrap gap-2">{(product.sizes || []).map(size => {
            const count = product.stockBySize?.[size];
            const available = typeof count === 'number' ? count > 0 : product.inStock;
            const selected = selectedSize === size;
            return <button key={size} type="button" disabled={!available} aria-pressed={selected} aria-label={`${size}${available ? typeof count === 'number' ? `, ${count} in stock` : ', available' : ', sold out'}`} onClick={() => { setSelectedSize(size); setMessage(''); }} className={`flex min-h-14 min-w-14 flex-col items-center justify-center gap-1 border px-3 text-xs transition ${selected ? 'border-black bg-black text-white ring-2 ring-black ring-offset-2' : available ? 'border-black/20 bg-white text-black hover:border-black' : 'cursor-not-allowed border-black/10 bg-black/[0.03] text-black/30'}`}>
              <span>{size}</span>{!available && <span className="text-[8px] uppercase tracking-wider line-through">Sold out</span>}{available && typeof count === 'number' && count <= 3 && <span className="text-[8px] uppercase tracking-wider text-[#a62132]">Low stock</span>}
            </button>;
          })}</div>
          {selectedSize && <p aria-live="polite" className="mt-4 text-xs text-black/60">Selected size: <strong className="text-black">{selectedSize}</strong></p>}
        </div>
        <button type="button" onClick={addToBag} disabled={!selectedSize || (typeof product.stockBySize?.[selectedSize] === 'number' ? product.stockBySize[selectedSize] <= 0 : !product.inStock)} className="w-full bg-black px-6 py-5 text-xs font-semibold uppercase tracking-[.16em] text-white transition hover:bg-[#a62132] disabled:cursor-not-allowed disabled:bg-black/25">{selectedSize && typeof product.stockBySize?.[selectedSize] === 'number' && product.stockBySize[selectedSize] <= 0 ? 'Sold out' : 'Add to bag'}</button>
        {message && <p role="status" className="mt-3 text-center text-xs text-black/65">{message}</p>}

        <div className="mt-8 grid grid-cols-3 gap-3 border-y border-black/10 py-5">{[[SparklesIcon,'Considered details'],[TruckIcon,'Shipping at checkout'],[ShieldCheckIcon,'Secure checkout']].map(([Icon, label]: any) => <div key={label as string} className="flex flex-col items-center gap-2 text-center text-[9px] uppercase leading-4 tracking-wider text-black/55"><Icon className="h-5 w-5 text-[#a62132]" />{label as string}</div>)}</div>
        {product.features?.length ? <section className="mt-7"><h2 className="text-xs font-semibold uppercase tracking-wider">Product details</h2><ul className="mt-3 space-y-2 text-sm leading-6 text-black/60">{product.features.map(feature => <li key={feature}>— {feature}</li>)}</ul></section> : null}
      </div>
    </div>
  </main>;
}
