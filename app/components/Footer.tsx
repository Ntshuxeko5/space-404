import Link from 'next/link';

const footerLinks = [
  { title: 'Explore', links: [{ label: 'Shop all', href: '/products' }, { label: 'About SPACE 404', href: '/about' }, { label: 'Contact', href: '/contact' }] },
  { title: 'Help', links: [{ label: 'Shipping', href: '/shipping' }, { label: 'Returns', href: '/returns' }, { label: 'Track an order', href: '/order/confirmation' }] },
];

export default function Footer() {
  return (
    <footer className="mt-24 bg-black text-white">
      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-8 sm:py-16 lg:px-12">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr]">
          <div>
            <Link href="/" className="text-xl font-black tracking-[-0.08em]">SPACE <span className="font-light">404</span></Link>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">Considered essentials for life beyond the expected.</p>
          </div>
          {footerLinks.map((group) => <div key={group.title}>
            <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-white/50">{group.title}</h2>
            <ul className="mt-4 space-y-3">{group.links.map((link) => <li key={link.label}><Link href={link.href} className="text-sm text-white/75 transition hover:text-white">{link.label}</Link></li>)}</ul>
          </div>)}
        </div>
        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} SPACE 404</p>
          <Link href="/admin/login" className="transition hover:text-white/80">Admin sign in</Link>
        </div>
      </div>
    </footer>
  );
}
