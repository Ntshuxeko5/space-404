import Link from 'next/link';

export default function ReturnsPage() {
  return (
    <div className="mx-auto max-w-[1120px] px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
      <div className="mb-10 max-w-2xl">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-[.2em] text-[#a62132]">SPACE 404 / Store guide</p>
        <h1 className="font-serif text-4xl tracking-tight sm:text-6xl">Returns</h1>
        <p className="mt-5 text-sm leading-7 text-black/60">Review the product and order details before completing checkout. If you need help with an order, use the support links below.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 text-black">
        <section className="border border-black/10 bg-white p-7 sm:p-9"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-black/40">01 / Current information</p><h2 className="mt-5 font-serif text-2xl">Return terms</h2><p className="mt-3 text-sm leading-7 text-black/60">A confirmed return window and return process have not been published for this store. Please check the terms shown at checkout or contact the store before sending an item back.</p></section>
        <section className="border border-black/10 bg-white p-7 sm:p-9"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-black/40">02 / Need help?</p><h2 className="mt-5 font-serif text-2xl">Order support</h2><p className="mt-3 text-sm leading-7 text-black/60">Sign in to review your orders, or visit the support page for available account, delivery, and order resources.</p><div className="mt-5 flex gap-5 text-xs font-semibold"><Link className="underline underline-offset-4" href="/account">My account ↗</Link><Link className="underline underline-offset-4" href="/contact">Support ↗</Link></div></section>
      </div>
    </div>
  );
}
