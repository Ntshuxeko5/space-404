'use client';

import { useEffect, useState, type ChangeEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';

const STANDARD_SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'One Size'];
type Collection = { id: string; name: string };

export default function AdminProductEdit() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;
  const [product, setProduct] = useState<any>(null);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [selected, setSelected] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!id) return;
    Promise.all([
      fetch('/api/collections').then(r => r.json()),
      fetch(`/api/products?id=${id}`).then(r => r.json()),
    ]).then(([cols, item]) => {
      if (!item?.id) throw new Error('Product not found.');
      const images = Array.isArray(item.images) && item.images.length ? item.images : item.imageUrl ? [item.imageUrl] : [];
      setCollections(Array.isArray(cols) ? cols : []);
      setProduct({ ...item, images, stockBySize: item.stockBySize || {} });
      setSelected((item.productCollections || []).map((pc: { collectionId: string }) => pc.collectionId));
    }).catch(e => setError(e instanceof Error ? e.message : 'Could not load this product.')).finally(() => setLoading(false));
  }, [id]);

  const sizes: string[] = Array.isArray(product?.sizes) ? product.sizes : [];
  const sizeOptions = Array.from(new Set([...STANDARD_SIZES, ...sizes]));
  const stock = (product?.stockBySize || {}) as Record<string, number>;
  const trackedSizes = sizes.filter(size => typeof stock[size] === 'number');
  const totalStock = trackedSizes.reduce((sum, size) => sum + stock[size], 0);
  const lowStockCount = trackedSizes.filter(size => stock[size] > 0 && stock[size] <= 3).length;

  async function uploadImages(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files || []);
    event.currentTarget.value = '';
    if (!files.length) return;
    setUploading(true);
    setError('');
    setNotice('');
    try {
      const images = [...(product.images || [])];
      for (const file of files) {
        const formData = new FormData();
        formData.append('file', file);
        const token = localStorage.getItem('token');
        const response = await fetch('/api/uploads', { method: 'POST', headers: { Authorization: token ? `Bearer ${token}` : '' }, body: formData });
        const data = await response.json();
        if (!response.ok || !data.url) throw new Error(data.error || `Could not upload ${file.name}.`);
        images.push(data.url);
        setProduct((current: any) => ({ ...current, images: [...images], imageUrl: images[0] || '' }));
      }
      setNotice(`${files.length} ${files.length === 1 ? 'image' : 'images'} uploaded. Save the product to publish the gallery.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Image upload failed.');
    } finally { setUploading(false); }
  }

  function reorderImage(index: number, offset: -1 | 1) {
    const images = [...product.images];
    const target = index + offset;
    if (target < 0 || target >= images.length) return;
    [images[index], images[target]] = [images[target], images[index]];
    setProduct({ ...product, images, imageUrl: images[0] || '' });
  }

  function removeImage(index: number) {
    const images = product.images.filter((_: string, itemIndex: number) => itemIndex !== index);
    setProduct({ ...product, images, imageUrl: images[0] || '' });
  }

  function toggleSize(size: string) {
    const enabled = sizes.includes(size);
    const nextSizes = enabled ? sizes.filter(item => item !== size) : [...sizes, size];
    const nextStock = { ...stock };
    if (!enabled && typeof nextStock[size] !== 'number') nextStock[size] = 0;
    if (enabled) delete nextStock[size];
    setProduct({ ...product, sizes: nextSizes, stockBySize: nextStock });
  }

  async function save() {
    setSaving(true);
    setError('');
    setNotice('');
    const stockBySize = Object.fromEntries(sizes.map(size => [size, Math.max(0, Math.floor(Number(stock[size]) || 0))]));
    const body = {
      id,
      name: product.name,
      price: Number(product.price),
      category: product.category,
      sizes,
      stockBySize,
      inStock: sizes.some(size => stockBySize[size] > 0),
      description: product.description || '',
      images: product.images || [],
      imageUrl: product.images?.[0] || '',
      features: product.features || [],
      collectionIds: selected,
    };
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/products', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: token ? `Bearer ${token}` : '' }, body: JSON.stringify(body) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save product.');
      setProduct((current: any) => ({ ...current, ...data, images: data.images || body.images }));
      setNotice('Product details, gallery, and stock saved.');
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not save product.'); }
    finally { setSaving(false); }
  }

  if (loading) return <div className="mx-auto max-w-5xl px-4 py-24 text-center text-sm text-black/50">Loading product…</div>;
  if (!product) return <div className="mx-auto max-w-5xl px-4 py-24 text-center"><p>{error || 'Product not found.'}</p><Link href="/admin/products" className="mt-4 inline-block text-sm underline">Back to products</Link></div>;

  return <main className="mx-auto max-w-[1200px] px-4 py-8 sm:px-8 lg:px-12">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-6"><div><p className="mb-2 text-[10px] font-semibold uppercase tracking-[.18em] text-[#a62132]">Studio / Inventory</p><h1 className="font-serif text-3xl sm:text-4xl">Edit product</h1><p className="mt-2 text-sm text-black/55">{product.name}</p></div><Link href="/admin/products" className="text-xs font-semibold underline underline-offset-4">← All products</Link></div>
    {error && <p role="alert" className="mb-5 border border-red-200 bg-red-50 p-4 text-sm text-red-800">{error}</p>}
    {notice && <p role="status" className="mb-5 border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900">{notice}</p>}

    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(360px,.9fr)]">
      <section className="border border-black/10 bg-white p-5 sm:p-7">
        <div className="mb-5 flex items-end justify-between gap-3"><div><h2 className="font-serif text-2xl">Product gallery</h2><p className="mt-1 text-xs text-black/50">First image is the cover. Reorder photos with the arrows.</p></div><label className={`cursor-pointer bg-black px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-white hover:bg-[#a62132] ${uploading ? 'pointer-events-none opacity-50' : ''}`}>{uploading ? 'Uploading…' : 'Add photos'}<input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={uploading} onChange={uploadImages} /></label></div>
        {product.images?.length ? <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{product.images.map((image: string, index: number) => <div key={`${image}-${index}`} className="group relative aspect-[4/5] overflow-hidden bg-[#eeeae4]"><img src={image} alt={`${product.name}, photo ${index + 1}`} className="h-full w-full object-cover" />{index === 0 && <span className="absolute left-2 top-2 bg-white px-2 py-1 text-[9px] font-semibold uppercase tracking-wider">Cover</span>}<div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/75 p-2 text-white"><button type="button" aria-label={`Move photo ${index + 1} earlier`} disabled={index === 0} onClick={() => reorderImage(index, -1)} className="px-2 py-1 disabled:opacity-30">←</button><span className="self-center text-[10px]">{index + 1} / {product.images.length}</span><button type="button" aria-label={`Move photo ${index + 1} later`} disabled={index === product.images.length - 1} onClick={() => reorderImage(index, 1)} className="px-2 py-1 disabled:opacity-30">→</button><button type="button" aria-label={`Remove photo ${index + 1}`} onClick={() => removeImage(index)} className="px-2 py-1 text-red-200">Remove</button></div></div>)}</div> : <label className="flex aspect-[4/2] cursor-pointer flex-col items-center justify-center border border-dashed border-black/20 bg-[#f8f7f4] text-center"><span className="font-serif text-xl">Add the first product photo</span><span className="mt-2 text-xs text-black/45">JPG, PNG, WebP or AVIF · up to 4 MB each</span><input className="sr-only" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple disabled={uploading} onChange={uploadImages} /></label>}
        <p className="mt-4 text-[11px] leading-5 text-black/45">Upload multiple views, then arrange them in the order shoppers will see. The gallery is saved with the product.</p>
      </section>

      <div className="space-y-6">
        <section className="space-y-5 border border-black/10 bg-white p-5 sm:p-7"><h2 className="font-serif text-2xl">Product details</h2>
          <label className="block text-xs font-medium">Name<input value={product.name || ''} onChange={e => setProduct({ ...product, name: e.target.value })} className="mt-2 h-12 w-full border border-black/15 bg-[#faf9f7] px-4 text-sm outline-none focus:border-black" /></label>
          <div className="grid grid-cols-2 gap-4"><label className="block text-xs font-medium">Price (ZAR)<input type="number" min="0" step="0.01" value={product.price ?? ''} onChange={e => setProduct({ ...product, price: e.target.value })} className="mt-2 h-12 w-full border border-black/15 bg-[#faf9f7] px-4 text-sm outline-none focus:border-black" /></label><label className="block text-xs font-medium">Category<select value={product.category || 'tees'} onChange={e => setProduct({ ...product, category: e.target.value })} className="mt-2 h-12 w-full border border-black/15 bg-[#faf9f7] px-3 text-sm outline-none focus:border-black">{[['tees','Tees'],['hoodies','Hoodies'],['outerwear','Outerwear'],['accessories','Accessories']].map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label></div>
          <label className="block text-xs font-medium">Description<textarea value={product.description || ''} onChange={e => setProduct({ ...product, description: e.target.value })} rows={4} className="mt-2 w-full resize-y border border-black/15 bg-[#faf9f7] p-4 text-sm leading-6 outline-none focus:border-black" /></label>
        </section>

        <section className="border border-black/10 bg-white p-5 sm:p-7"><div className="flex flex-wrap items-end justify-between gap-3"><div><h2 className="font-serif text-2xl">Size inventory</h2><p className="mt-1 text-xs text-black/50">Set available sizes and units for each.</p></div><div className="text-right"><p className="text-xl font-semibold">{totalStock}</p><p className="text-[9px] uppercase tracking-wider text-black/45">tracked units</p></div></div>
          {lowStockCount > 0 && <p className="mt-4 border-l-2 border-amber-500 bg-amber-50 px-3 py-2 text-xs text-amber-900">{lowStockCount} {lowStockCount === 1 ? 'size is' : 'sizes are'} running low (3 or fewer).</p>}
          <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3">{sizeOptions.map(size => { const active = sizes.includes(size); const qty = stock[size]; return <div key={size} className={`border p-3 ${active ? 'border-black/15 bg-[#faf9f7]' : 'border-black/5 opacity-60'}`}><label className="flex cursor-pointer items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={active} onChange={() => toggleSize(size)} className="accent-black" />{size}</label>{active && <label className="mt-3 block text-[9px] uppercase tracking-wider text-black/45">Units<input type="number" inputMode="numeric" min="0" step="1" value={qty ?? ''} onChange={e => setProduct({ ...product, stockBySize: { ...stock, [size]: Math.max(0, Number(e.target.value) || 0) } })} className="mt-1 h-10 w-full border border-black/15 bg-white px-3 text-sm text-black outline-none focus:border-black" /></label>}{active && <p className={`mt-2 text-[9px] uppercase tracking-wider ${qty === 0 ? 'text-red-700' : qty <= 3 ? 'text-amber-700' : 'text-emerald-700'}`}>{typeof qty !== 'number' ? 'Not counted' : qty === 0 ? 'Sold out' : qty <= 3 ? 'Running low' : 'In stock'}</p>}</div>; })}</div>
          <p className="mt-3 text-[10px] leading-5 text-black/45">Stock is reduced after successful payment. Zero units disables that size on the storefront.</p>
        </section>

        <section className="border border-black/10 bg-white p-5 sm:p-7"><h2 className="font-serif text-2xl">Collections</h2><div className="mt-4 grid gap-2 sm:grid-cols-2">{collections.map(collection => <label key={collection.id} className="flex cursor-pointer items-center gap-3 border border-black/10 px-3 py-3 text-sm"><input type="checkbox" checked={selected.includes(collection.id)} onChange={e => setSelected(current => e.target.checked ? [...current, collection.id] : current.filter(value => value !== collection.id))} className="accent-black" />{collection.name}</label>)}</div></section>
      </div>
    </div>
    <div className="mt-8 flex flex-wrap justify-end gap-3"><button type="button" onClick={() => router.push('/admin/products')} className="border border-black/15 px-6 py-3 text-xs font-semibold">Cancel</button><button type="button" disabled={saving || uploading} onClick={save} className="bg-black px-8 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#a62132] disabled:opacity-50">{saving ? 'Saving…' : 'Save product'}</button></div>
  </main>;
}
