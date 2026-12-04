'use client';

import { useCallback, useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { formatZar } from '../../lib/currency';
import { useSearchParams } from 'next/navigation';

type Product = { id: string; name: string; price: number; description?: string; category?: string; sizes: string[]; imageUrl?: string };
type Collection = { id: string; name: string; slug: string };

function ProductsContent() {
  const params = useSearchParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [search, setSearch] = useState('');
  const [collection, setCollection] = useState(params.get('collection') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams();
      if (search) query.set('q', search);
      if (collection) query.set('collection', collection);
      if (category) query.set('category', category);
      const response = await fetch(`/api/products?${query}`);
      if (!response.ok) throw new Error('Products could not be loaded. Please try again.');
      const data = await response.json();
      setProducts(Array.isArray(data) ? data : data.items || []);
      setError('');
    } catch (e) { setError(e instanceof Error ? e.message : 'Products could not be loaded.'); }
    finally { setLoading(false); }
  }, [search, collection, category]);

  useEffect(() => { const timer = setTimeout(fetchProducts, 250); return () => clearTimeout(timer); }, [fetchProducts]);
  useEffect(() => { fetch('/api/collections').then(r => r.json()).then(d => setCollections(Array.isArray(d) ? d : [])).catch(() => setCollections([])); }, []);

  return <main className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
    <div className="mb-10 flex flex-col justify-between gap-5 border-b border-black/10 pb-8 sm:flex-row sm:items-end">
      <div><p className="mb-3 text-[10px] font-semibold uppercase tracking-[.2em] text-[#a62132]">SPACE 404 / Shop</p><h1 className="font-serif text-4xl tracking-tight sm:text-5xl">The collection</h1><p className="mt-3 max-w-lg text-sm leading-6 text-black/55">Considered pieces for everyday movement. Find the one that feels like you.</p></div>
      <span className="text-xs text-black/45">{loading ? 'Updating collection…' : `${products.length} ${products.length === 1 ? 'piece' : 'pieces'}`}</span>
    </div>
    <div className="mb-8 grid gap-3 border-b border-black/10 pb-6 md:grid-cols-[minmax(220px,1fr)_220px_220px]">
      <label className="flex items-center gap-3 border border-black/15 bg-white px-4"><span className="sr-only">Search pieces</span><span aria-hidden="true" className="text-black/40">⌕</span><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search pieces" className="h-12 w-full bg-transparent text-sm outline-none placeholder:text-black/40" /></label>
      <label className="sr-only" htmlFor="collection-filter">Collection</label><select id="collection-filter" value={collection} onChange={e => setCollection(e.target.value)} className="h-12 border border-black/15 bg-white px-4 text-sm"><option value="">All collections</option>{collections.map(c => <option key={c.id} value={c.slug}>{c.name}</option>)}</select>
      <label className="sr-only" htmlFor="category-filter">Category</label><select id="category-filter" value={category} onChange={e => setCategory(e.target.value)} className="h-12 border border-black/15 bg-white px-4 text-sm"><option value="">All categories</option>{['tees', 'hoodies', 'outerwear', 'accessories'].map(c => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}</select>
    </div>
    {error ? <div className="border border-red-200 bg-white p-10 text-center"><p className="text-sm text-red-800">{error}</p><button onClick={fetchProducts} className="mt-4 text-xs font-semibold underline">Try again</button></div> : products.length === 0 && !loading ? <div className="bg-white px-6 py-20 text-center"><h2 className="font-serif text-2xl">No pieces found</h2><p className="mt-2 text-sm text-black/55">Try another search or clear your filters.</p><button onClick={() => { setSearch(''); setCollection(''); setCategory(''); }} className="mt-5 text-xs font-semibold underline">Clear filters</button></div> : <div className={`grid grid-cols-2 gap-x-3 gap-y-9 sm:gap-x-6 sm:gap-y-12 lg:grid-cols-3 xl:grid-cols-4 ${loading ? 'opacity-60' : ''}`}>
      {products.map(p => <article key={p.id} className="group min-w-0">
        <Link href={`/products/${p.id}`} className="relative mb-4 block aspect-[4/5] overflow-hidden bg-[#e9e6e0]">{p.imageUrl ? <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]" /> : <div className="flex h-full items-center justify-center text-[10px] uppercase tracking-[.18em] text-black/35">SPACE 404</div>}<span className="absolute bottom-3 left-3 bg-white/90 px-2 py-1 text-[9px] uppercase tracking-wider">{p.category || 'SPACE 404'}</span></Link>
        <div className="flex items-start justify-between gap-3"><div className="min-w-0"><Link href={`/products/${p.id}`} className="font-medium leading-5 hover:underline">{p.name}</Link><p className="mt-1 line-clamp-2 text-xs leading-5 text-black/50">{p.description}</p></div><span className="shrink-0 text-sm">{formatZar(Number(p.price))}</span></div>
        <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-3"><span className="text-[10px] text-black/45">{p.sizes?.length ? `Sizes ${p.sizes.join(' · ')}` : 'View details for sizing'}</span><Link href={`/products/${p.id}`} className="text-[10px] font-semibold uppercase tracking-wider underline underline-offset-4">Choose size</Link></div>
      </article>)}
    </div>}
  </main>;
}

export default function ProductsPage() { return <Suspense fallback={<div className="py-32 text-center text-sm text-black/50">Loading collection…</div>}><ProductsContent /></Suspense>; }
