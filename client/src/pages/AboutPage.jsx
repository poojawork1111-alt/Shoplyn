import { Link } from 'react-router-dom';
import { Award, ShieldCheck, Sparkles, HeartHandshake } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';

export default function AboutPage() {
  return (
    <div className="shoplyn-container py-4 sm:py-6 space-y-6">
      <Breadcrumb items={[{ label: 'About Us' }]} />

      <section className="rounded-2xl border border-[#E8E5E2] bg-[#FCE8DC] p-5 sm:rounded-3xl sm:p-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#F45B18]">
          Our Story
        </p>
        <h1 className="mt-2 max-w-2xl text-3xl font-extrabold text-[#171717] sm:text-5xl">
          Thoughtful objects for discerning modern lifestyles.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#303030]">
          Founded in Pune, Shoplyn curates independent design studios, precision hardware
          makers, and sustainable fashion houses into a single cohesive digital flagship.
        </p>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            icon: Sparkles,
            title: 'Intentional Curation',
            desc: 'Every product undergoes tactile, material, and durability review before listing.',
          },
          {
            icon: Award,
            title: 'Direct Studio Sourcing',
            desc: '100% authentic inventory sourced directly from brand studios with official warranties.',
          },
          {
            icon: ShieldCheck,
            title: 'Transparent Commerce',
            desc: 'Clear pricing, honest customer reviews, and encrypted payments with zero hidden fees.',
          },
          {
            icon: HeartHandshake,
            title: 'Customer Promise',
            desc: '14-day hassle-free returns and 7-day human concierge assistance.',
          },
        ].map((v) => {
          const Icon = v.icon;
          return (
            <div key={v.title} className="rounded-2xl border border-[#E8E5E2] bg-[#FFF8F3] p-4 sm:p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FCE8DC] text-[#F45B18]">
                <Icon size={20} />
              </div>
              <h3 className="mt-4 text-lg font-bold text-[#171717]">{v.title}</h3>
              <p className="mt-2 text-sm text-[#777777]">{v.desc}</p>
            </div>
          );
        })}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#171717] p-5 text-white sm:rounded-3xl sm:p-7">
        <div>
          <h2 className="text-2xl font-extrabold">Ready to explore our latest drops?</h2>
          <p className="mt-1 text-sm text-[#E8E5E2]/80">
            Browse curated collections across electronics, apparel, interiors, and skincare.
          </p>
        </div>
        <Link to="/products" className="btn-primary px-8 py-3.5">
          Shop Catalog
        </Link>
      </section>
    </div>
  );
}
