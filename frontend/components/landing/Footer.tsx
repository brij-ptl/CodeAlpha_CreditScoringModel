export default function Footer() {
  return (
    <footer className="bg-[var(--color-deep-navy)] pt-20 pb-10 px-6 text-white border-t border-white/5">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-10 mb-16">
          
          <div className="lg:col-span-2 flex flex-col gap-5">
            <div className="flex items-center gap-3">
              <span className="text-xl font-bold text-white tracking-tight">FinSphere</span>
            </div>
            <div className="text-xs text-[var(--color-gold)] tracking-wide">Intelligent Credit. Better Financial Future.</div>
            <p className="text-sm text-[#9FB3C8] leading-relaxed max-w-sm">FinSphere combines advanced financial intelligence, real-time analytics, and trusted credit insights.</p>
            <div className="flex gap-3 mt-2">
              {['in', 'tw', 'yt'].map(soc => (
                <a key={soc} href="#" className="w-9 h-9 rounded-md bg-white/5 border border-white/10 flex items-center justify-center text-[#9FB3C8] hover:bg-[rgba(200,169,107,0.1)] hover:border-[rgba(200,169,107,0.3)] hover:text-[var(--color-gold)] transition-all">
                  {soc}
                </a>
              ))}
            </div>
          </div>
          
          {[
            { t: 'Products', l: ['Credit Score', 'Loans', 'Credit Cards', 'Financial Health'] },
            { t: 'Solutions', l: ['For Individuals', 'For Businesses', 'Banking Solutions', 'NBFC Solutions'] },
            { t: 'Company', l: ['About Us', 'Careers', 'Newsroom', 'Contact Us'] },
          ].map(col => (
            <div key={col.t}>
              <h4 className="text-sm font-semibold text-white mb-5 tracking-wide">{col.t}</h4>
              <div className="flex flex-col gap-3">
                {col.l.map(link => (
                  <a key={link} href="#" className="text-sm text-[#9FB3C8] hover:text-[var(--color-gold-light)] transition-colors">{link}</a>
                ))}
              </div>
            </div>
          ))}
          
          <div>
            <h4 className="text-sm font-semibold text-white mb-3 tracking-wide">Stay Updated</h4>
            <p className="text-xs text-[#9FB3C8] mb-4">Subscribe to get financial insights and product updates.</p>
            <form className="flex gap-2">
              <input type="email" placeholder="Enter email" className="w-full px-3 py-2.5 rounded-md border border-white/10 bg-white/5 text-white text-sm focus:outline-none focus:border-[var(--color-gold)] transition-colors" />
              <button type="submit" className="px-4 py-2.5 bg-[var(--color-gold)] text-[var(--color-deep-navy)] font-semibold rounded-md hover:bg-[var(--color-gold-light)] transition-colors">→</button>
            </form>
          </div>
          
        </div>
        
        <div className="flex flex-col md:flex-row items-center justify-between pt-8 border-t border-white/10 gap-4">
          <div className="text-xs text-[#9FB3C8]">© 2026 FinSphere. All rights reserved.</div>
          <div className="flex gap-6">
            {['Privacy Policy', 'Terms & Conditions', 'Sitemap'].map(link => (
              <a key={link} href="#" className="text-xs text-[#9FB3C8] hover:text-[var(--color-gold-light)] transition-colors">{link}</a>
            ))}
          </div>
        </div>
        
      </div>
    </footer>
  );
}
