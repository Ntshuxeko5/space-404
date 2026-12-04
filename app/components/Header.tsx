'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ShoppingBagIcon, UserIcon, Bars3Icon, XMarkIcon } from '@heroicons/react/24/outline';
import { useCartStore } from '../store/cart';
import { useUserStore } from '../store/user';

const links = [
  { label: 'Shop all', href: '/products' },
  { label: 'Contact', href: '/contact' },
  { label: 'About', href: '/about' },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const items = useCartStore((state) => state.items);
  const { user, logout } = useUserStore();
  const cartCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <div className="bg-black px-4 py-2 text-center text-[10px] font-medium tracking-[0.12em] text-white sm:text-xs">
        Complimentary South African delivery on orders over R500
      </div>
      <header className="sticky top-0 z-40 border-b border-black/10 bg-[#f8f7f4]/95 text-black backdrop-blur-md">
        <nav aria-label="Main navigation" className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between px-4 sm:px-8 lg:px-12">
          <button type="button" aria-label={menuOpen ? 'Close menu' : 'Open menu'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)} className="rounded-full p-2 transition hover:bg-black/5 lg:hidden">
            {menuOpen ? <XMarkIcon className="h-5 w-5" /> : <Bars3Icon className="h-5 w-5" />}
          </button>

          <Link href="/" aria-label="SPACE 404 home" className="font-sans text-lg font-black tracking-[-0.08em] sm:text-xl">
            SPACE<span className="ml-1 font-light tracking-[-0.1em]">404</span>
          </Link>

          <div className="hidden items-center gap-9 lg:flex">
            {links.map((link) => <Link key={link.label} href={link.href} className="text-[11px] font-semibold tracking-[0.08em] text-black/70 transition hover:text-black">{link.label}</Link>)}
            <div className="group relative">
              <button type="button" className="text-[11px] font-semibold tracking-[0.08em] text-black/70 transition hover:text-black">Categories</button>
              <div className="invisible absolute left-0 top-full z-50 min-w-44 translate-y-2 border border-black/10 bg-white p-2 opacity-0 shadow-xl transition group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                {['tees', 'hoodies', 'outerwear', 'accessories'].map((category) => <Link key={category} href={`/products?category=${category}`} className="block px-4 py-3 text-xs capitalize text-black/70 hover:bg-stone-100 hover:text-black">{category}</Link>)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-3">
            <details className="group relative">
              <summary aria-label="Account menu" className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full transition hover:bg-black/5 [&::-webkit-details-marker]:hidden">
                <UserIcon className="h-5 w-5" />
              </summary>
              <div className="absolute right-0 top-full z-50 mt-2 w-60 border border-black/10 bg-white p-2 shadow-xl">
                {user ? <>
                  <div className="border-b border-black/10 px-3 py-3"><p className="truncate text-xs font-semibold">{user.name || user.email}</p><p className="mt-1 text-[10px] text-black/50">Signed in</p></div>
                  <Link href="/account" className="block px-3 py-3 text-xs hover:bg-stone-100">My account &amp; orders</Link>
                  {user.isAdmin && <Link href="/admin/dashboard" className="block px-3 py-3 text-xs hover:bg-stone-100">Store administration</Link>}
                  <button onClick={logout} className="w-full px-3 py-3 text-left text-xs text-red-700 hover:bg-stone-100">Sign out</button>
                </> : <>
                  <Link href="/login" className="block px-3 py-3 text-xs hover:bg-stone-100">Sign in</Link>
                  <Link href="/register" className="block px-3 py-3 text-xs hover:bg-stone-100">Create account</Link>
                </>}
              </div>
            </details>
            <Link href="/cart" aria-label={`Shopping bag${cartCount ? `, ${cartCount} items` : ''}`} className="relative flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-black/5">
              <ShoppingBagIcon className="h-5 w-5" />
              {cartCount > 0 && <span className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-black px-1 text-[10px] font-medium text-white">{cartCount}</span>}
            </Link>
          </div>
        </nav>
        {menuOpen && <div className="border-t border-black/10 bg-[#f8f7f4] px-4 py-3 lg:hidden">
          {links.map((link) => <Link key={link.label} href={link.href} onClick={() => setMenuOpen(false)} className="block border-b border-black/5 py-4 text-sm font-medium">{link.label}</Link>)}
          <p className="pb-2 pt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-black/45">Shop by category</p>
          <div className="grid grid-cols-2 gap-2 pb-3">{['tees', 'hoodies', 'outerwear', 'accessories'].map((category) => <Link key={category} href={`/products?category=${category}`} onClick={() => setMenuOpen(false)} className="bg-white px-3 py-3 text-xs capitalize">{category}</Link>)}</div>
        </div>}
      </header>
    </>
  );
}
