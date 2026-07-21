'use client';

import { motion } from 'framer-motion';
import { FileText, Activity, Lock, BarChart3, Heart, ShieldCheck, ArrowRight } from 'lucide-react';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1, y: 0,
    transition: { delay: i * 0.1, duration: 0.8, ease: "easeOut" as const },
  }),
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

export default function Services() {
  return (
    <section id="solutions" className="py-28 px-6 bg-slate-50">
      <div className="max-w-7xl mx-auto">
        <motion.div 
          initial="hidden" whileInView="visible" viewport={{ once: true, margin: "-100px" }} variants={stagger}
          className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {[
            { t: 'Credit Score & Report', d: 'Get your AI-powered credit score and detailed credit report in seconds.', icon: FileText },
            { t: 'Loan Eligibility', d: 'Check your eligibility for personal, home, auto and business loans.', icon: Activity },
            { t: 'Credit Cards', d: 'Compare and choose the best credit card that suits your needs.', icon: Lock },
            { t: 'Investment Insights', d: 'Personalized insights to help you make smarter investment decisions.', icon: BarChart3 },
            { t: 'Financial Health', d: 'Track your financial health and get AI-based recommendations.', icon: Heart },
            { t: 'Business Intelligence', d: 'Risk APIs, fraud prevention and portfolio management for businesses.', icon: ShieldCheck },
          ].map((srv, i) => (
            <motion.div key={i} variants={fadeUp} className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-1.5 hover:border-[rgba(200,169,107,0.4)] transition-all duration-500 relative overflow-hidden group cursor-pointer">
              <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[var(--color-gold-dark)] via-[var(--color-gold)] to-[var(--color-gold-light)] origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
              <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-[var(--color-royal-blue)]/10 to-[var(--color-royal-blue)]/5 flex items-center justify-center text-[var(--color-royal-blue)] mb-6">
                <srv.icon size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-3">{srv.t}</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">{srv.d}</p>
              <div className="text-sm font-semibold text-[var(--color-royal-blue)] flex items-center gap-2 group-hover:text-[var(--color-deep-navy)] group-hover:gap-3 transition-all">
                Learn More <ArrowRight size={16} />
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
