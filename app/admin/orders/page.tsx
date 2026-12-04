'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatZar } from '../../../lib/currency';

type Order = {
  id: string; total: number; paid: boolean; status: string; customerEmail: string | null; createdAt: string;
  shippingName: string | null; shippingPhone: string | null; shippingAddress1: string | null; shippingAddress2: string | null;
  shippingCity: string | null; shippingRegion: string | null; shippingPostalCode: string | null; shippingCountry: string | null;
  trackingCarrier: string | null; trackingNumber: string | null; items: { id: string; size: string; quantity: number; product: { name: string } }[];
};

const statusOptions = ['paid', 'processing', 'shipped', 'delivered', 'cancelled', 'paid_stock_review'];

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [drafts, setDrafts] = useState<Record<string, { status: string; carrier: string; tracking: string }>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    const token = localStorage.getItem('token');
    if (!token) { router.replace('/admin/login'); return; }
    const response = await fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } });
    if (response.status === 401) { router.replace('/admin/login'); return; }
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Could not load orders.');
    setOrders(data);
    setDrafts(Object.fromEntries(data.map((order: Order) => [order.id, { status: order.status, carrier: order.trackingCarrier || '', tracking: order.trackingNumber || '' }])));
  }, [router]);

  useEffect(() => { load().catch(err => setError(err.message)).finally(() => setLoading(false)); }, [load]);

  async function save(orderId: string) {
    setError(''); setNotice(''); setSaving(orderId);
    try {
      const token = localStorage.getItem('token');
      const draft = drafts[orderId];
      const response = await fetch('/api/orders', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ id: orderId, status: draft.status, trackingCarrier: draft.carrier, trackingNumber: draft.tracking }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not save order.');
      setNotice(`Order #${orderId.slice(0, 8)} updated.`);
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : 'Could not save order.'); }
    finally { setSaving(null); }
  }

  return <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-black/10 pb-6"><div><p className="mb-2 text-[10px] font-semibold uppercase tracking-[.18em] text-[#a62132]">Studio / Fulfillment</p><h1 className="font-serif text-3xl sm:text-4xl">Orders & tracking</h1><p className="mt-2 text-sm text-black/55">Verify payment, prepare parcels, and add carrier tracking.</p></div><button type="button" onClick={() => load().catch(err => setError(err.message))} className="border border-black/15 px-4 py-3 text-xs font-semibold hover:border-black">Refresh orders</button></div>
    {error && <p role="alert" className="mb-4 border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}{notice && <p role="status" className="mb-4 border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">{notice}</p>}
    {loading ? <p className="py-16 text-center text-sm text-black/50">Loading orders…</p> : orders.length === 0 ? <p className="border border-dashed border-black/20 py-16 text-center text-sm text-black/50">No orders yet.</p> : <div className="space-y-5">{orders.map(order => { const draft = drafts[order.id] || { status: order.status, carrier: '', tracking: '' }; return <article key={order.id} className="border border-black/10 bg-white p-5 sm:p-7">
      <div className="flex flex-wrap justify-between gap-4 border-b border-black/10 pb-4"><div><h2 className="font-serif text-xl">Order #{order.id.slice(0, 8)}</h2><p className="mt-1 text-xs text-black/50">{new Date(order.createdAt).toLocaleString()} · {order.customerEmail || 'No email'}</p></div><div className="text-right"><p className="text-sm font-semibold">{formatZar(order.total)}</p><p className={`mt-1 text-[10px] font-bold uppercase tracking-wider ${order.paid ? 'text-emerald-700' : 'text-amber-700'}`}>{order.paid ? 'Payment confirmed' : 'Payment pending'}</p></div></div>
      <div className="grid gap-6 py-5 md:grid-cols-2"><div><h3 className="text-[10px] font-bold uppercase tracking-widest text-black/45">Items</h3><ul className="mt-2 space-y-1 text-sm">{order.items.map(item => <li key={item.id}>{item.product.name} <span className="text-black/45">· {item.size || 'One size'} · Qty {item.quantity}</span></li>)}</ul></div><div><h3 className="text-[10px] font-bold uppercase tracking-widest text-black/45">Ship to</h3><p className="mt-2 text-sm leading-6">{order.shippingName || '—'} · {order.shippingPhone || '—'}<br />{[order.shippingAddress1, order.shippingAddress2, order.shippingCity, order.shippingRegion, order.shippingPostalCode, order.shippingCountry].filter(Boolean).join(', ') || 'No delivery address saved'}</p></div></div>
      <div className="grid gap-3 border-t border-black/10 pt-5 sm:grid-cols-4"><label className="text-[9px] font-semibold uppercase tracking-wider text-black/55">Fulfillment status<select value={draft.status} onChange={event => setDrafts(current => ({ ...current, [order.id]: { ...draft, status: event.target.value } }))} className="mt-1 h-11 w-full border border-black/15 bg-white px-3 text-sm text-black">{statusOptions.map(status => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}</select></label><label className="text-[9px] font-semibold uppercase tracking-wider text-black/55">Carrier<input value={draft.carrier} onChange={event => setDrafts(current => ({ ...current, [order.id]: { ...draft, carrier: event.target.value } }))} placeholder="e.g. The Courier Guy" className="mt-1 h-11 w-full border border-black/15 px-3 text-sm text-black" /></label><label className="text-[9px] font-semibold uppercase tracking-wider text-black/55">Tracking number<input value={draft.tracking} onChange={event => setDrafts(current => ({ ...current, [order.id]: { ...draft, tracking: event.target.value } }))} placeholder="Tracking reference" className="mt-1 h-11 w-full border border-black/15 px-3 text-sm text-black" /></label><button type="button" onClick={() => save(order.id)} disabled={saving === order.id} className="self-end bg-black px-5 py-3 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#a62132] disabled:opacity-50">{saving === order.id ? 'Saving…' : 'Save order'}</button></div>
    </article>; })}</div>}
  </main>;
}
