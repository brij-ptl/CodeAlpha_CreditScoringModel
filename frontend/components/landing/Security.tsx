'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Shield, ShieldCheck, Lock } from 'lucide-react';

export default function Security() {
  return (
    <section className="py-28 px-6 bg-[var(--color-deep-navy)] relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle,rgba(200,169,107,0.05),transparent_70%)] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center relative z-10">
        <div className="max-w-lg">
          <div className="text-xs font-semibold uppercase tracking-widest text-[var(--color-gold-light)] mb-4">Security. Privacy. Compliance.</div>
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-6">Enterprise-grade security you can trust.</h2>
          <p className="text-lg text-[#9FB3C8] leading-relaxed mb-10">Your data is protected with industry-leading compliance standards and state-of-the-art encryption.</p>
          
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: Shield, l: 'End-to-End Encryption' },
              { icon: ShieldCheck, l: 'RBI Compliant' },
              { icon: Lock, l: 'ISO 27001 Certified' },
            ].map((badge, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-4 p-4">
                <div className="w-14 h-14 rounded-xl bg-[rgba(200,169,107,0.08)] border border-[rgba(200,169,107,0.15)] flex items-center justify-center text-[var(--color-gold)]">
                  <badge.icon size={24} />
                </div>
                <span className="text-xs font-semibold text-white tracking-wide">{badge.l}</span>
              </div>
            ))}
          </div>
        </div>
        
        <motion.div animate={{ y: [0, -15, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }} className="flex justify-center">
          <Image src="/images/security-vault.png" alt="High Security Vault" width={500} height={500} className="w-full max-w-[450px] rounded-3xl object-cover" />
        </motion.div>
      </div>
    </section>
  );
}
