'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

export default function Pathways() {
  return (
    <section className="py-28 px-6 bg-slate-50">
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-8">
        {[
          { tag: 'For Individuals', title: 'Take control of your financial future.', desc: 'Intelligent credit solutions designed to help you achieve your personal financial goals.', feats: ['Check Credit Score instantly', 'Personalized Loan Offers', 'Credit Card recommendations', 'AI Financial Insights'], img: '/images/individual-phone.png', btn: 'Explore Now →', btnClass: 'btn-primary' },
          { tag: 'For Businesses', title: 'Intelligent credit solutions for growth.', desc: 'Enterprise-grade risk management and portfolio decisioning for modern institutions.', feats: ['Risk Assessment API', 'Portfolio Analytics', 'Fraud Prevention', 'Policy Decisioning'], img: '/images/business-building.png', btn: 'Contact Sales →', btnClass: 'btn-secondary' }
        ].map((path, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i*0.2 }} className="bg-white border border-slate-200 rounded-[32px] p-10 shadow-sm hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 overflow-hidden relative">
            <div className="text-xs font-semibold uppercase tracking-widest text-[var(--color-gold)] mb-4">{path.tag}</div>
            <h3 className="text-3xl font-bold text-[var(--color-deep-navy)] mb-4 leading-tight">{path.title}</h3>
            <p className="text-base text-slate-600 leading-relaxed mb-8">{path.desc}</p>
            
            <div className="space-y-3 mb-10">
              {path.feats.map(feat => (
                <div key={feat} className="flex items-center gap-3 text-sm text-slate-600">
                  <div className="w-5 h-5 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">✓</div>
                  <span>{feat}</span>
                </div>
              ))}
            </div>
            
            <button className={`px-6 py-3 rounded-md font-semibold text-sm transition-all duration-300 shadow-sm hover:shadow-md ${path.btnClass === 'btn-primary' ? 'bg-[var(--color-deep-navy)] text-white hover:bg-[var(--color-navy-light)]' : 'bg-white border border-slate-200 text-[var(--color-deep-navy)] hover:bg-slate-50'}`}>
              {path.btn}
            </button>
            
            <div className="mt-12 flex justify-center">
              <Image src={path.img} alt={path.tag} width={400} height={300} className="w-full max-w-[320px] rounded-2xl object-cover shadow-2xl drop-shadow-xl" />
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
