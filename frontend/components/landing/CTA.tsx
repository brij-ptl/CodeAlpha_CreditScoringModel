'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function CTA() {
  return (
    <section id="contact" className="py-28 px-6 bg-slate-50 text-center">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="max-w-2xl mx-auto">
        <h2 className="text-4xl font-bold text-[var(--color-deep-navy)] tracking-tight mb-5">Ready to get started?</h2>
        <p className="text-lg text-slate-600 leading-relaxed mb-10">Join thousands of customers who trust FinSphere for their credit intelligence and financial future.</p>
        <div className="flex flex-wrap justify-center gap-4">
          <Link href="/signup" className="px-8 py-4 bg-[var(--color-deep-navy)] text-white text-base font-semibold rounded-md shadow-md hover:shadow-lg hover:bg-[var(--color-navy-light)] hover:-translate-y-0.5 transition-all duration-300">
            Get Started Free
          </Link>
          <Link href="#contact" className="px-8 py-4 bg-white text-[var(--color-deep-navy)] text-base font-semibold border border-slate-200 rounded-md shadow-sm hover:bg-slate-50 hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-300">
            Contact Sales
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
