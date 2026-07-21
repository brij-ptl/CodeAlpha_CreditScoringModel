'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';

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

export default function Hero() {
  return (
    <section className="relative pt-16 pb-28 px-6 bg-gradient-to-b from-[var(--color-platinum)] via-[#EEF2F7] to-[var(--color-platinum-warm)] overflow-hidden">
      <div className="absolute inset-y-0 right-0 w-3/5 bg-[radial-gradient(ellipse_at_70%_30%,rgba(15,76,129,0.04),transparent_70%)] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center relative z-10">
        <motion.div initial="hidden" animate="visible" variants={stagger} className="max-w-2xl">
          <motion.h1 variants={fadeUp} custom={0} className="text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.1] tracking-tighter text-[var(--color-deep-navy)] mb-6">
            Intelligent Credit Solutions for a <br />
            <span className="text-[var(--color-royal-blue)] relative">Stronger Tomorrow.</span>
          </motion.h1>

          <motion.p variants={fadeUp} custom={1} className="text-lg text-slate-600 leading-relaxed mb-10 max-w-lg">
            FinSphere combines advanced financial intelligence, real-time analytics, and trusted credit insights to help individuals and institutions make smarter financial decisions.
          </motion.p>

          <motion.div variants={fadeUp} custom={2} className="flex flex-wrap gap-4 mb-12">
            <Link href="/signup" className="group inline-flex items-center justify-center px-8 py-4 bg-[var(--color-deep-navy)] text-white text-base font-semibold rounded-md shadow-md hover:shadow-lg hover:bg-[var(--color-navy-light)] hover:-translate-y-0.5 transition-all duration-300">
              Check Your Score
            </Link>
            <Link href="#contact" className="inline-flex items-center justify-center px-8 py-4 bg-white text-[var(--color-deep-navy)] text-base font-semibold border border-slate-200 rounded-md shadow-sm hover:bg-slate-50 hover:border-slate-300 hover:-translate-y-0.5 transition-all duration-300">
              Talk to an Advisor
            </Link>
          </motion.div>

          <motion.div variants={fadeUp} custom={3} className="grid grid-cols-2 sm:grid-cols-4 gap-6 pt-8 border-t border-slate-200">
            {[
              { v: '94.2%', l: 'Model Accuracy' },
              { v: '100K+', l: 'Profiles Analyzed' },
              { v: '12,000+', l: 'Assessments' },
              { v: '<100ms', l: 'Decision Time' },
            ].map(stat => (
              <div key={stat.l}>
                <p className="text-2xl font-bold text-[var(--color-deep-navy)]">{stat.v}</p>
                <p className="text-[10px] text-slate-500 uppercase tracking-wider mt-1">{stat.l}</p>
              </div>
            ))}
          </motion.div>
        </motion.div>

        {/* Visual Side */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.4, duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex justify-center items-center"
        >
          <div className="relative w-full max-w-[580px] rounded-3xl shadow-2xl overflow-hidden z-10">
            <Image 
              src="/images/hero-scene.png" 
              alt="FinSphere Financial Headquarters" 
              width={800} height={600}
              className="w-full h-auto object-cover"
              priority
            />
          </div>
          
          <motion.div 
            animate={{ y: [0, -12, 0] }} 
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[10%] -right-[5%] glass-card p-5 z-20 min-w-[200px]"
          >
            <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-0.5">Your Credit Score</p>
            <div className="w-[140px] h-[90px] mx-auto -mb-2">
              <svg viewBox="0 0 100 50" className="w-full">
                <path d="M 10 50 A 40 40 0 0 1 90 50" fill="none" stroke="rgba(7, 26, 52, 0.1)" strokeWidth="8" strokeLinecap="round"/>
                <path d="M 10 50 A 40 40 0 0 1 70 20" fill="none" stroke="#C8A96B" strokeWidth="8" strokeLinecap="round"/>
              </svg>
            </div>
            <p className="text-4xl font-bold text-[var(--color-deep-navy)] text-center -mt-[30px] mb-[15px]">782</p>
            <p className="text-xs font-semibold text-emerald-600 text-center">Excellent</p>
          </motion.div>

          <motion.div 
            animate={{ y: [0, -8, 0] }} 
            transition={{ duration: 7, delay: 1, repeat: Infinity, ease: "easeInOut" }}
            className="absolute bottom-[25%] -left-[8%] glass-card p-4 z-20"
          >
            <p className="text-[10px] uppercase tracking-wider text-slate-500 mb-0.5">Approval Probability</p>
            <p className="text-xl font-bold text-emerald-600">92.4%</p>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
