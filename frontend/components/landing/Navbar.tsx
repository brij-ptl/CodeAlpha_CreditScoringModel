'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function Navbar() {
  const navigationLinks = [
    { label: 'Personal', href: '#solutions' },
    { label: 'Business', href: '#solutions' },
    { label: 'Solutions', href: '#solutions' },
    { label: 'Insights', href: '#insights' },
    { label: 'Company', href: '#roadmap' },
  ];

  return (
    <>
      {/* ───────── Announcement Bar ───────── */}
      <div className="bg-[var(--color-deep-navy)] text-white text-center py-2 px-6 text-xs font-medium tracking-wide border-b border-[rgba(200,169,107,0.15)]">
        FinSphere partners with leading banks and NBFCs to power intelligent credit decisions. <a href="#" className="text-[var(--color-gold-light)] underline font-semibold ml-1 hover:text-[var(--color-gold)]">Know More →</a>
      </div>

      {/* ───────── Navbar ───────── */}
      <motion.header
        className="sticky top-0 z-50 border-b border-black/5"
        style={{ background: 'rgba(248, 250, 252, 0.85)', backdropFilter: 'blur(24px) saturate(1.4)' }}
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between px-6 h-[72px]">
          <Link href="/" className="flex items-center gap-3">
            <div className="flex flex-col">
              <span className="text-lg font-bold text-[var(--color-deep-navy)] tracking-tight leading-tight">FinSphere</span>
              <span className="text-[10px] text-slate-500 tracking-wide uppercase">Intelligent Credit</span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-2">
            {navigationLinks.map((item) => (
              <a key={item.label} href={item.href} className="text-sm font-medium text-slate-600 px-4 py-2 rounded-md hover:text-[var(--color-deep-navy)] hover:bg-[var(--color-royal-blue)]/5 transition-colors relative group">
                {item.label}
                <span className="absolute bottom-1 left-1/2 w-0 h-0.5 bg-[var(--color-gold)] -translate-x-1/2 rounded-full transition-all duration-300 group-hover:w-3/5" />
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/login" className="hidden sm:inline-flex px-4 py-2 text-sm font-medium text-slate-600 hover:text-[var(--color-deep-navy)] transition-colors">
              Login
            </Link>
            <Link href="/signup" className="px-6 py-3 bg-[var(--color-deep-navy)] text-white text-sm font-semibold rounded-md shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300 btn-shimmer">
              Get Started
            </Link>
          </div>
        </div>
      </motion.header>
    </>
  );
}
