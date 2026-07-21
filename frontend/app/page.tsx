'use client';

import Navbar from '@/components/landing/Navbar';
import Hero from '@/components/landing/Hero';
import Trust from '@/components/landing/Trust';
import Services from '@/components/landing/Services';
import Analytics from '@/components/landing/Analytics';
import Pathways from '@/components/landing/Pathways';
import Roadmap from '@/components/landing/Roadmap';
import Security from '@/components/landing/Security';
import CTA from '@/components/landing/CTA';
import Footer from '@/components/landing/Footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[var(--color-platinum)] text-slate-900 overflow-hidden font-sans">
      <Navbar />
      <Hero />
      <Trust />
      <Services />
      <Analytics />
      <Pathways />
      <Roadmap />
      <Security />
      <CTA />
      <Footer />
    </div>
  );
}
