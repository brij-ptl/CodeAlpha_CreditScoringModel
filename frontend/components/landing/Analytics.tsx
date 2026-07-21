'use client';

import { motion } from 'framer-motion';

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

export default function Analytics() {
  return (
    <section id="insights" className="py-32 px-6 bg-[var(--color-deep-navy)] text-white relative overflow-hidden">
      <div className="absolute inset-0 bg-radial-glow-dark pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center max-w-2xl mx-auto mb-16">
          <motion.h2 variants={fadeUp} custom={0} className="text-4xl md:text-5xl font-bold tracking-tighter mb-5">Built on Data. <br/> Driven by Intelligence.</motion.h2>
        </motion.div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-3 flex flex-row lg:flex-col gap-2 overflow-x-auto pb-4 lg:pb-0 glass-card-dark p-2 sm:p-4 rounded-2xl">
            {['Model Performance', 'ROC Curve', 'Confusion Matrix', 'Feature Importance', 'SHAP Explanation'].map((item, i) => (
              <button key={item} className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg whitespace-nowrap transition-colors ${i === 0 ? 'bg-white/10 text-white border-l-2 border-[var(--color-gold)]' : 'text-[#9FB3C8] hover:bg-white/5 hover:text-white'}`}>
                <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-[var(--color-gold)]' : 'bg-[#9FB3C8]'}`} />
                {item}
              </button>
            ))}
          </div>

          {/* Dashboard Panels */}
          <div className="lg:col-span-9 grid md:grid-cols-2 gap-6">
            
            {/* Performance Panel */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="glass-card-dark p-6 rounded-2xl">
              <h3 className="text-sm font-semibold text-[#9FB3C8] uppercase tracking-wider mb-5">Model Performance Overview</h3>
              <div className="grid grid-cols-4 gap-4 mb-8">
                {[
                  { v: '94.2%', l: 'Accuracy' },
                  { v: '92.8%', l: 'Precision' },
                  { v: '91.6%', l: 'Recall' },
                  { v: '92.1%', l: 'F1 Score' },
                ].map(stat => (
                  <div key={stat.l}>
                    <div className="text-2xl font-bold font-mono">{stat.v}</div>
                    <div className="text-[10px] text-[#9FB3C8] uppercase tracking-wider mt-1">{stat.l}</div>
                  </div>
                ))}
              </div>
              <div className="space-y-3 text-sm">
                {[
                  { l: 'Model', v: 'XGBoost Ensemble' },
                  { l: 'Dataset Size', v: '100,000 Records' },
                  { l: 'Training Time', v: '12 sec' },
                ].map(row => (
                  <div key={row.l} className="flex justify-between pb-3 border-b border-white/10">
                    <span className="text-[#9FB3C8]">{row.l}</span>
                    <span className="font-medium">{row.v}</span>
                  </div>
                ))}
                <div className="flex justify-between pt-1">
                  <span className="text-[#9FB3C8]">Inference Latency</span>
                  <span className="font-medium text-[var(--color-gold)]">87 ms</span>
                </div>
              </div>
            </motion.div>

            {/* Confusion Matrix Panel */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.2 }} className="glass-card-dark p-6 rounded-2xl">
              <h3 className="text-sm font-semibold text-[#9FB3C8] uppercase tracking-wider mb-5">Confusion Matrix</h3>
              <div className="grid grid-cols-[auto_1fr_1fr] gap-0.5 text-sm">
                <div />
                <div className="text-[10px] text-[#9FB3C8] uppercase tracking-wider p-2 text-center">Predicted Yes</div>
                <div className="text-[10px] text-[#9FB3C8] uppercase tracking-wider p-2 text-center">Predicted No</div>
                
                <div className="text-xs text-[#9FB3C8] p-2 flex items-center">Actual Yes</div>
                <div className="bg-[rgba(15,76,129,0.3)] text-[var(--color-gold-light)] p-3 text-center font-mono font-bold rounded-sm">475</div>
                <div className="bg-white/5 p-3 text-center font-mono font-bold rounded-sm">125</div>
                
                <div className="text-xs text-[#9FB3C8] p-2 flex items-center">Actual No</div>
                <div className="bg-white/5 p-3 text-center font-mono font-bold rounded-sm">110</div>
                <div className="bg-[rgba(15,76,129,0.3)] text-[var(--color-gold-light)] p-3 text-center font-mono font-bold rounded-sm">9,290</div>
              </div>
            </motion.div>

            {/* SHAP Panel (Wide) */}
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: 0.3 }} className="md:col-span-2 glass-card-dark p-6 rounded-2xl">
              <h3 className="text-sm font-semibold text-[#9FB3C8] uppercase tracking-wider mb-6">Feature Importance & SHAP Summary</h3>
              <div className="grid md:grid-cols-2 gap-8">
                
                {/* Standard Bars */}
                <div className="space-y-4">
                  {[
                    { n: 'Payment History', w: '85%', v: '35%' },
                    { n: 'Credit Utilization', w: '65%', v: '22%' },
                    { n: 'Credit Age', w: '45%', v: '15%' },
                    { n: 'Credit Mix', w: '30%', v: '10%' },
                    { n: 'New Credit', w: '20%', v: '7%' },
                  ].map(feat => (
                    <div key={feat.n} className="flex items-center gap-3">
                      <div className="w-[110px] text-xs text-[#9FB3C8] text-right shrink-0">{feat.n}</div>
                      <div className="flex-1 h-2 bg-white/5 rounded-full overflow-hidden">
                        <motion.div initial={{ width: 0 }} whileInView={{ width: feat.w }} viewport={{ once: true }} transition={{ duration: 1.5, ease: "easeOut" }} className="h-full bg-gradient-to-r from-[var(--color-royal-blue)] to-[var(--color-gold)] rounded-full" />
                      </div>
                      <div className="w-[36px] text-xs font-mono font-semibold shrink-0">{feat.v}</div>
                    </div>
                  ))}
                </div>

                {/* SHAP Bars */}
                <div className="space-y-4 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-8">
                  <p className="text-[10px] text-[#9FB3C8] uppercase tracking-wider mb-2 text-center">SHAP Impact Direction</p>
                  {[
                    { n: 'Income Stability', w: '40%', type: 'pos' },
                    { n: 'Late Payments', w: '35%', type: 'neg' },
                    { n: 'Recent Inquiries', w: '20%', type: 'neg' },
                    { n: 'Asset Value', w: '25%', type: 'pos' },
                  ].map(feat => (
                    <div key={feat.n} className="flex items-center gap-3 h-[14px]">
                      <div className="w-[100px] text-xs text-[#9FB3C8] text-right shrink-0 truncate">{feat.n}</div>
                      <div className="flex-1 flex items-center relative h-full">
                        <div className="absolute left-1/2 top-0 bottom-0 w-px bg-white/10" />
                        {feat.type === 'pos' ? (
                          <motion.div initial={{ width: 0 }} whileInView={{ width: feat.w }} viewport={{ once: true }} transition={{ duration: 1.2 }} className="absolute left-1/2 h-[10px] rounded-[3px] bg-gradient-to-r from-[rgba(15,76,129,0.6)] to-[var(--color-royal-blue)]" />
                        ) : (
                          <motion.div initial={{ width: 0 }} whileInView={{ width: feat.w }} viewport={{ once: true }} transition={{ duration: 1.2 }} className="absolute right-1/2 h-[10px] rounded-[3px] bg-gradient-to-l from-[rgba(197,48,48,0.5)] to-red-600" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
