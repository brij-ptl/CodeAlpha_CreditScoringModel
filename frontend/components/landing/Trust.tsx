'use client';

import { motion } from 'framer-motion';

export default function Trust() {
  return (
    <section className="py-12 border-y border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <p className="text-xs text-slate-400 uppercase tracking-widest text-center mb-8 font-medium">Trusted by leading banks, NBFCs and financial institutions</p>
        <div className="flex flex-wrap items-center justify-center gap-12">
          {['HDFC BANK', 'ICICI Bank', 'Kotak', 'AXIS BANK', 'BAJAJ FINSERV', 'IDFC FIRST'].map((bank, i) => (
            <motion.div 
              initial={{ opacity: 0 }} whileInView={{ opacity: 0.5 }} viewport={{ once: true }} transition={{ delay: i*0.1 }}
              key={bank} 
              className="text-base font-bold text-slate-400 tracking-wide hover:opacity-90 hover:text-slate-600 transition-all cursor-default"
            >
              {bank}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
