import Link from 'next/link';
import { ArrowDownIcon, ArrowUpRightIcon, ArrowRightIcon } from '@heroicons/react/24/outline';

const categories = [
  { label: 'T-shirts', slug: 'tees', number: '01', tone: 'from-[#d8d3c9] via-[#b7b0a4] to-[#928b80]' },
  { label: 'Hoodies', slug: 'hoodies', number: '02', tone: 'from-[#4c4a48] via-[#262524] to-[#151515]' },
  { label: 'Outerwear', slug: 'outerwear', number: '03', tone: 'from-[#963e49] via-[#552832] to-[#201719]' },
  { label: 'Accessories', slug: 'accessories', number: '04', tone: 'from-[#8a887b] via-[#5c5a52] to-[#252421]' },
];

export default function Home() {
  return (
    <div>
      <section className="mx-auto grid min-h-[640px] max-w-[1440px] items-center gap-12 px-4 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.88fr] lg:gap-16 lg:px-12 lg:py-20">
        <div className="max-w-2xl">
          <p className="mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-black/50"><span className="h-px w-8 bg-[#a62132]" />Space 404 · Modern uniform</p>
          <h1 className="max-w-[700px] font-serif text-[clamp(3.3rem,7vw,6.8rem)] leading-[0.93] tracking-[-0.055em] text-black">Made for the in between.</h1>
          <p className="mt-7 max-w-lg text-sm leading-7 text-black/65 sm:text-base">Distinctive streetwear, designed to move through the everyday. Find your next go-to piece in the SPACE 404 collection.</p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link href="/products" className="inline-flex min-h-12 items-center gap-3 bg-black px-6 py-3 text-xs font-semibold text-white transition hover:bg-[#a62132]">Shop the collection <ArrowUpRightIcon className="h-4 w-4" /></Link>
            <Link href="/about" className="inline-flex min-h-12 items-center gap-2 border border-black/15 px-6 py-3 text-xs font-semibold text-black transition hover:border-black">Our point of view</Link>
          </div>
          <div className="mt-14 flex items-center gap-4 text-[10px] font-medium uppercase tracking-[0.14em] text-black/45"><ArrowDownIcon className="h-4 w-4" /> Scroll to explore</div>
        </div>

        <div className="relative mx-auto w-full max-w-[540px]">
          <div className="relative aspect-[0.92] overflow-hidden bg-[#171717] text-white">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_65%_40%,rgba(166,33,50,0.62),transparent_40%),linear-gradient(145deg,#262524_0%,#0b0b0b_72%)]" />
            <div className="absolute -right-12 top-10 h-[74%] w-[74%] rounded-full border border-white/15" />
            <div className="absolute -right-3 top-[18%] h-[57%] w-[57%] rounded-full border border-white/10" />
            <div className="absolute left-7 top-7 flex items-center gap-2 text-[9px] uppercase tracking-[0.2em] text-white/55 sm:left-10 sm:top-10"><span className="h-1.5 w-1.5 rounded-full bg-[#e0a6a5]" /> New season / 2026</div>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="select-none font-sans text-[clamp(7rem,22vw,15rem)] font-black leading-none tracking-[-0.13em] text-white/[0.92]">404</span>
            </div>
            <div className="absolute bottom-7 left-7 right-7 flex items-end justify-between border-t border-white/20 pt-4 sm:bottom-10 sm:left-10 sm:right-10">
              <div><p className="text-[9px] uppercase tracking-[0.22em] text-white/45">SPACE 404</p><p className="mt-2 font-serif text-xl sm:text-2xl">Find your frequency.</p></div>
              <span className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30"><ArrowUpRightIcon className="h-4 w-4" /></span>
            </div>
          </div>
          <p className="mt-3 text-right text-[9px] uppercase tracking-[0.16em] text-black/40">Independent style. No uniform required.</p>
        </div>
      </section>

      <section className="bg-white py-16 sm:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-8 lg:px-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-5 sm:mb-10">
            <div><p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a62132]">The collection</p><h2 className="font-serif text-3xl tracking-tight sm:text-4xl">Wear it your way.</h2></div>
            <Link href="/products" className="inline-flex items-center gap-2 text-xs font-semibold transition hover:text-[#a62132]">View all pieces <ArrowRightIcon className="h-4 w-4" /></Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {categories.map((category) => <Link key={category.slug} href={`/products?category=${category.slug}`} className="group relative isolate flex aspect-[0.82] flex-col justify-between overflow-hidden bg-gradient-to-br p-4 text-white sm:p-6">
              <div className={`absolute inset-0 -z-10 bg-gradient-to-br ${category.tone} transition duration-500 group-hover:scale-105`} />
              <div className="absolute inset-0 -z-10 bg-black/10 transition group-hover:bg-black/0" />
              <span className="text-[10px] font-medium tracking-[0.14em] text-white/70">{category.number} / 04</span>
              <div className="flex items-end justify-between"><span className="font-serif text-xl sm:text-2xl">{category.label}</span><span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/45 transition group-hover:bg-white group-hover:text-black"><ArrowUpRightIcon className="h-4 w-4" /></span></div>
            </Link>)}
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] gap-8 px-4 py-16 sm:px-8 sm:py-20 lg:grid-cols-2 lg:items-center lg:px-12">
        <div><p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#a62132]">A little less ordinary</p><h2 className="max-w-xl font-serif text-4xl leading-tight tracking-[-0.04em] sm:text-5xl">Good clothes. Clear point of view.</h2></div>
        <div className="max-w-xl lg:justify-self-end"><p className="text-sm leading-7 text-black/65">SPACE 404 brings modern streetwear into sharp focus. Easy silhouettes, considered details and pieces that work hard in your rotation.</p><Link href="/about" className="mt-6 inline-flex items-center gap-2 text-xs font-semibold transition hover:text-[#a62132]">Get to know us <ArrowRightIcon className="h-4 w-4" /></Link></div>
      </section>

      <section className="bg-[#171717] px-4 py-14 text-white sm:px-8 sm:py-16">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 sm:flex-row sm:items-center sm:justify-between lg:px-4">
          <div><p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">Ready when you are</p><h2 className="mt-2 font-serif text-3xl sm:text-4xl">Find your next everyday.</h2></div>
          <Link href="/products" className="inline-flex min-h-12 items-center justify-center gap-3 self-start bg-white px-6 py-3 text-xs font-semibold text-black transition hover:bg-[#e6e1d9] sm:self-auto">Explore SPACE 404 <ArrowUpRightIcon className="h-4 w-4" /></Link>
        </div>
      </section>
    </div>
  );
}
