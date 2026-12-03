import Link from 'next/link';

export default function ContactPage() {
  return <main className="mx-auto max-w-[1120px] px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
    <div className="max-w-2xl"><p className="mb-3 text-[10px] font-semibold uppercase tracking-[.2em] text-[#a62132]">SPACE 404 / Support</p><h1 className="font-serif text-4xl tracking-tight sm:text-6xl">We’re here to help.</h1><p className="mt-5 text-sm leading-7 text-black/60">For order questions, sign in to your account to review your purchases. For product and delivery information, start with our store guides.</p></div>
    <div className="mt-10 grid gap-4 sm:grid-cols-3">
      <Link href="/account" className="group border border-black/10 bg-white p-6 transition hover:border-black"><span className="text-[10px] font-semibold uppercase tracking-[.16em] text-black/40">01 / Orders</span><h2 className="mt-8 font-serif text-xl">Your account</h2><p className="mt-2 text-xs leading-5 text-black/55">Review your orders and account details.</p><span className="mt-6 block text-xs font-semibold">Open account ↗</span></Link>
      <Link href="/shipping" className="group border border-black/10 bg-white p-6 transition hover:border-black"><span className="text-[10px] font-semibold uppercase tracking-[.16em] text-black/40">02 / Delivery</span><h2 className="mt-8 font-serif text-xl">Shipping information</h2><p className="mt-2 text-xs leading-5 text-black/55">Check delivery and shipping charge information.</p><span className="mt-6 block text-xs font-semibold">Read guide ↗</span></Link>
      <Link href="/returns" className="group border border-black/10 bg-white p-6 transition hover:border-black"><span className="text-[10px] font-semibold uppercase tracking-[.16em] text-black/40">03 / Returns</span><h2 className="mt-8 font-serif text-xl">Returns information</h2><p className="mt-2 text-xs leading-5 text-black/55">Review the current returns information.</p><span className="mt-6 block text-xs font-semibold">Read guide ↗</span></Link>
    </div>
    <p className="mt-8 border-l-2 border-[#a62132] bg-white px-5 py-4 text-xs leading-6 text-black/60">Direct support contact details are not configured on this storefront yet. We’ve left out an unverified address so your message won’t be sent to the wrong place.</p>
  </main>;
}
