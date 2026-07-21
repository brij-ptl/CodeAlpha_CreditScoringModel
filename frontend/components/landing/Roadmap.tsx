'use client';

import { motion } from 'framer-motion';

export default function Roadmap() {
  return (
    <section id="roadmap" className="py-28 px-6 bg-white border-y border-slate-200">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <div className="text-xs font-semibold uppercase tracking-widest text-[var(--color-gold)] mb-3">Our Roadmap</div>
          <h2 className="text-4xl font-bold text-[var(--color-deep-navy)]">Strategic Vision</h2>
        </div>
        
        <div className="relative pt-8">
          <div className="absolute top-[66px] left-0 right-0 h-0.5 bg-slate-200 hidden md:block" />
          <motion.div initial={{ width: 0 }} whileInView={{ width: '25%' }} viewport={{ once: true }} transition={{ duration: 2, ease: "easeOut" }} className="absolute top-[66px] left-0 h-0.5 bg-gradient-to-r from-[var(--color-gold-dark)] to-[var(--color-gold-light)] hidden md:block" />
          
          <div className="grid md:grid-cols-4 gap-8 md:gap-4 relative z-10">
            {[
              { y: '2026', t: 'Consumer Platform Expansion', active: true },
              { y: '2027', t: 'Banking & NBFC Partnerships', active: false },
              { y: '2028', t: 'Credit Marketplace Launch', active: false },
              { y: '2029', t: 'Global Intelligence Network', active: false },
            ].map((item, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i*0.2 }} className="flex flex-col items-center text-center">
                <div className={`w-14 h-14 rounded-full flex items-center justify-center text-sm font-bold mb-6 transition-all duration-500 border-4 border-white ${item.active ? 'bg-gradient-to-br from-[var(--color-gold-dark)] to-[var(--color-gold)] text-[var(--color-deep-navy)] shadow-[0_4px_20px_rgba(200,169,107,0.3)] scale-110' : 'bg-slate-100 text-slate-400'}`}>
                  {item.y}
                </div>
                <h4 className="text-base font-bold text-slate-900">{item.t}</h4>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
