'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === '/admin/login') return children;
  return <div className="min-h-[70vh] bg-[#f2f1ee] text-[#171717]">
    <header className="border-b border-black/10 bg-white">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8 lg:px-12">
        <Link href="/admin/dashboard" className="text-sm font-black tracking-tight">SPACE 404 <span className="font-normal text-black/45">/ Studio</span></Link>
        <nav aria-label="Administration" className="flex flex-wrap gap-2 text-xs">
          {[['Overview', '/admin/dashboard'], ['Products', '/admin/products'], ['Collections', '/admin/collections']].map(([label, href]) => <Link key={href} href={href} className={`px-3 py-2 transition ${pathname === href || pathname.startsWith(`${href}/`) ? 'bg-black text-white' : 'hover:bg-black/5'}`}>{label}</Link>)}
          <Link href="/" className="px-3 py-2 text-black/55 hover:text-black">View storefront ↗</Link>
        </nav>
      </div>
    </header>
    {children}
  </div>;
}
