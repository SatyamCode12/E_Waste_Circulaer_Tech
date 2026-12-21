import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ArrowRight,
  ShieldCheck,
  Cpu,
  FlaskConical,
  Recycle,
  Building2,
  GraduationCap,
  CheckCircle2,
  CalendarClock,
  Truck,
  Sparkles,
  Quote,
  Award,
  IndianRupee,
  AlertTriangle,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/ProductCard';
import { TESTIMONIALS } from '../data/seedData';
import { formatINR } from '../utils/format';
import { assetUrl } from '../utils/assets';

export const HomePage: React.FC = () => {
  const { state } = useStore();
  const navigate = useNavigate();
  const [heroQuery, setHeroQuery] = useState('');

  const published = state.equipment.filter((e) => e.published);
  const featured = published.filter((e) => e.featured).slice(0, 4);
  const recentlyAdded = [...published]
    .sort((a, b) => (a.addedAt < b.addedAt ? 1 : -1))
    .slice(0, 4);
  const bestRentals = published
    .filter((e) => (e.listingType === 'rent' || e.listingType === 'both') && e.dailyRate > 0)
    .sort((a, b) => (b.popularRental ? 1 : 0) - (a.popularRental ? 1 : 0))
    .slice(0, 4);
  const semiconductors = published
    .filter((e) => e.category === 'Semiconductor Components')
    .slice(0, 4);
  const labEquipment = published
    .filter((e) => e.category === 'Laboratory & Scientific Equipment')
    .slice(0, 4);
  const ewasteItems = published
    .filter((e) => e.category === 'Reusable E-waste & Electronics')
    .slice(0, 4);

  const totalUnits = state.units.length;
  const certifiedCount = published.filter((e) => e.certificationStatus === 'Tested and Certified').length;
  const activeRentalsCount = state.rentals.filter((r) => ['Active', 'Confirmed', 'Dispatched', 'Ready for Pickup'].includes(r.status)).length;

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = heroQuery.trim();
    navigate(q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog');
  };

  return (
    <div className="space-y-14 pb-10">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-navy-950 text-white">
        <img
          src={assetUrl('images/hero-lab.jpg')}
          alt="CircularTech electronics research lab"
          className="absolute inset-0 h-full w-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/90 to-navy-900/60" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 md:py-22">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-tealaccent-500/40 bg-tealaccent-600/15 px-3 py-1 text-xs font-semibold text-tealaccent-100">
                <ShieldCheck className="h-3.5 w-3.5 text-tealaccent-500" />
                Acquired, Tested &amp; Certified by CircularTech • Gujarat, India
              </div>

              <h1 className="text-4xl font-extrabold tracking-tight leading-[1.08] sm:text-5xl lg:text-[54px]">
                Research More.
                <br />
                Spend Less. <span className="text-tealaccent-500">Waste Less.</span>
              </h1>

              <p className="max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
                Access affordable semiconductor components, laboratory equipment and reusable electronics for your next breakthrough.
              </p>

              {/* Prominent Search Bar */}
              <form
                onSubmit={handleHeroSearch}
                className="flex flex-col gap-2 rounded-lg bg-white p-1.5 shadow-2xl sm:flex-row"
              >
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={heroQuery}
                    onChange={(e) => setHeroQuery(e.target.value)}
                    placeholder="Search chips, lab equipment, components and more..."
                    className="w-full rounded-md border-0 py-3 pl-10 pr-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-electric-500"
                  />
                </div>
                <button type="submit" className="btn-primary px-6 py-3 text-sm whitespace-nowrap">
                  Search Catalog
                </button>
              </form>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/catalog" className="btn-primary px-6 py-3">
                  Explore Equipment <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/catalog?mode=rent"
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-tealaccent-500/70 bg-tealaccent-600/20 px-6 py-3 text-sm font-semibold text-white transition hover:bg-tealaccent-600"
                >
                  <CalendarClock className="h-4 w-4" /> Rent Equipment
                </Link>
                <Link
                  to="/sell"
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-300 underline-offset-4 hover:text-white hover:underline"
                >
                  Sell Surplus to CircularTech →
                </Link>
              </div>
            </div>

            {/* Right Trust Metrics Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-xl border border-white/10 bg-navy-900/75 p-6 backdrop-blur-md">
                <p className="text-xs font-bold uppercase tracking-widest text-tealaccent-400 text-teal-400">
                  NOT A CLASSIFIEDS SITE
                </p>
                <h2 className="mt-1.5 text-lg font-bold text-white">
                  Direct Ownership &amp; Lab Certification
                </h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                  Companies sell directly <strong>to CircularTech</strong>. Our Sanand engineering hub takes ownership, runs bench diagnostics, issues graded inspection reports, and backs every certified sale or rental.
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                    <p className="text-2xl font-extrabold text-white tabular-nums">{published.length}+</p>
                    <p className="text-[11px] text-slate-300">Verified Catalog SKUs</p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                    <p className="text-2xl font-extrabold text-teal-400 tabular-nums">{certifiedCount}</p>
                    <p className="text-[11px] text-slate-300">Certified Working Lines</p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                    <p className="text-2xl font-extrabold text-blue-400 tabular-nums">{totalUnits}</p>
                    <p className="text-[11px] text-slate-300">Tracked Serial Units</p>
                  </div>
                  <div className="rounded-lg border border-white/10 bg-white/5 p-3.5">
                    <p className="text-2xl font-extrabold text-white tabular-nums">{activeRentalsCount}</p>
                    <p className="text-[11px] text-slate-300">Active Campus Rentals</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-[11px] text-slate-400">
                  <span>Operating Hubs: Ahmedabad • Surat • Vadodara • Rajkot</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Category Strips */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link
            to="/catalog?category=Semiconductor+Components"
            className="card group flex items-center gap-4 p-5 transition hover:border-electric-300 hover:shadow-card-hover"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-electric-50 text-electric-600">
              <Cpu className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-navy-900 group-hover:text-electric-600">
                Semiconductor Components
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                ICs, MCUs, FPGA boards, dev kits, sensors &amp; RF modules
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-electric-600" />
          </Link>

          <Link
            to="/catalog?category=Laboratory+%26+Scientific+Equipment"
            className="card group flex items-center gap-4 p-5 transition hover:border-navy-300 hover:shadow-card-hover"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-navy-50 text-navy-800">
              <FlaskConical className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-navy-900 group-hover:text-electric-600">
                Laboratory &amp; Scientific Equipment
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Oscilloscopes, DMMs, PSUs, AWGs, microscopes &amp; analyzers
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-electric-600" />
          </Link>

          <Link
            to="/catalog?category=Reusable+E-waste+%26+Electronics"
            className="card group flex items-center gap-4 p-5 transition hover:border-tealaccent-300 hover:shadow-card-hover"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-tealaccent-50 text-tealaccent-700">
              <Recycle className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-sm font-bold text-navy-900 group-hover:text-tealaccent-700">
                Reusable E-Waste &amp; Electronics
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Clearly graded: Reusable, Repairable &amp; Recycling-Only lots
              </p>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-1 group-hover:text-tealaccent-700" />
          </Link>
        </div>
      </section>

      {/* 2. FEATURED EQUIPMENT */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-electric-600">Curated Selection</p>
            <h2 className="mt-0.5 text-2xl font-bold text-navy-900">Featured Equipment</h2>
          </div>
          <Link to="/catalog" className="text-xs font-semibold text-electric-600 hover:underline flex items-center gap-1">
            View all {published.length} listings <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((eq) => (
            <ProductCard key={eq.id} equipment={eq} />
          ))}
        </div>
      </section>

      {/* 3. BEST RENTAL DEALS */}
      <section className="border-y border-slate-200 bg-white py-12">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-tealaccent-600">
                <Sparkles className="h-3.5 w-3.5" /> Flexible Daily • Weekly • Monthly
              </p>
              <h2 className="mt-0.5 text-2xl font-bold text-navy-900">Best Rental Deals for Labs &amp; Students</h2>
              <p className="mt-1 text-xs text-slate-500">
                All demo rental rates show refundable security deposit clearly upfront. Zero hidden fees.
              </p>
            </div>
            <Link to="/catalog?mode=rent" className="btn-teal py-2 px-4 text-xs">
              Browse All Rentals <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {bestRentals.map((eq) => (
              <ProductCard key={eq.id} equipment={eq} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. RECENTLY ADDED */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Fresh From Inspection Lab</p>
            <h2 className="mt-0.5 text-2xl font-bold text-navy-900">Recently Added Equipment</h2>
          </div>
          <Link to="/catalog?sort=newest" className="text-xs font-semibold text-electric-600 hover:underline flex items-center gap-1">
            See newest arrivals <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {recentlyAdded.map((eq) => (
            <ProductCard key={eq.id} equipment={eq} />
          ))}
        </div>
      </section>

      {/* 5. SEMICONDUCTOR COMPONENTS */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-electric-600">Chips, FPGAs &amp; Dev Kits</p>
            <h2 className="mt-0.5 text-2xl font-bold text-navy-900">Semiconductor Components</h2>
          </div>
          <Link
            to="/catalog?category=Semiconductor+Components"
            className="text-xs font-semibold text-electric-600 hover:underline flex items-center gap-1"
          >
            All semiconductors <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {semiconductors.map((eq) => (
            <ProductCard key={eq.id} equipment={eq} />
          ))}
        </div>
      </section>

      {/* 6. LABORATORY & RESEARCH EQUIPMENT */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-navy-700">Calibrated Instruments</p>
            <h2 className="mt-0.5 text-2xl font-bold text-navy-900">Laboratory &amp; Research Equipment</h2>
          </div>
          <Link
            to="/catalog?category=Laboratory+%26+Scientific+Equipment"
            className="text-xs font-semibold text-electric-600 hover:underline flex items-center gap-1"
          >
            All lab instruments <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {labEquipment.map((eq) => (
            <ProductCard key={eq.id} equipment={eq} />
          ))}
        </div>
      </section>

      {/* 7. REUSABLE ELECTRONICS & E-WASTE */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-tealaccent-600">
              Transparent Circular Inventory
            </p>
            <h2 className="mt-0.5 text-2xl font-bold text-navy-900">Reusable Electronics &amp; E-Waste</h2>
            <div className="mt-2 flex flex-wrap gap-2 text-[11px]">
              <span className="badge bg-tealaccent-50 text-tealaccent-700 border border-tealaccent-200">
                <CheckCircle2 className="h-3 w-3" /> Reusable (Certified Working)
              </span>
              <span className="badge bg-orange-50 text-orange-800 border border-orange-200">
                <AlertTriangle className="h-3 w-3" /> Repairable (Fault Documented)
              </span>
              <span className="badge bg-slate-100 text-slate-700 border border-slate-300">
                <Recycle className="h-3 w-3" /> Recycling / Parts Only (Grade D)
              </span>
            </div>
          </div>
          <Link
            to="/catalog?category=Reusable+E-waste+%26+Electronics"
            className="text-xs font-semibold text-tealaccent-700 hover:underline flex items-center gap-1"
          >
            Explore e-waste catalog <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ewasteItems.map((eq) => (
            <ProductCard key={eq.id} equipment={eq} />
          ))}
        </div>
      </section>

      {/* 8. HOW IT WORKS */}
      <section className="border-y border-slate-200 bg-white py-14">
        <div className="mx-auto max-w-7xl px-4">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-electric-600">The CircularTech Model</p>
            <h2 className="mt-1 text-3xl font-bold text-navy-900">How CircularTech Works</h2>
            <p className="mt-2 text-sm text-slate-600">
              End-to-end ownership ensures quality, accurate grading, and responsible circular electronics reuse across Gujarat.
            </p>
          </div>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-4">
            {[
              {
                step: '01',
                icon: Building2,
                title: 'Companies Sell to Us',
                desc: 'Factories and R&D firms across GIDC hubs submit surplus equipment. We evaluate and buy directly.',
              },
              {
                step: '02',
                icon: ShieldCheck,
                title: 'Inspect & Certify',
                desc: 'Our engineers run visual, power-on, functional, and spec tests. Items are graded A, B, C, or D.',
              },
              {
                step: '03',
                icon: Truck,
                title: 'Own & Warehouse',
                desc: 'CircularTech acquires ownership, tags serial numbers, and stores calibrated stock at Sanand Hub.',
              },
              {
                step: '04',
                icon: CalendarClock,
                title: 'Buy or Rent with Trust',
                desc: 'Colleges, startups & students buy outright or rent daily, weekly, or monthly with transparent deposits.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-lg border border-slate-200 bg-slate-50/70 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
                    <item.icon className="h-5 w-5 text-tealaccent-400 text-teal-400" />
                  </div>
                  <span className="font-mono text-2xl font-extrabold text-slate-200">{item.step}</span>
                </div>
                <h3 className="mt-4 text-sm font-bold text-navy-900">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. BENEFITS FOR STUDENTS & COLLEGES */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
          <div className="card p-7">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-electric-50 text-electric-600">
              <GraduationCap className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-xl font-bold text-navy-900">Built for Students, Researchers &amp; Colleges</h3>
            <p className="mt-2 text-sm text-slate-600">
              Stretch departmental budgets and empower hands-on semiconductor and instrumentation labs without long import lead times.
            </p>
            <ul className="mt-5 space-y-3 text-sm text-slate-700">
              {[
                { icon: IndianRupee, text: 'Save 45–75% versus brand-new lab hardware with certified A/B grade stock.' },
                { icon: Award, text: 'Every working listing includes a downloadable inspection & test report.' },
                { icon: CalendarClock, text: 'Rent for a weekend hackathon, semester project, or 30-day workshop.' },
                { icon: CheckCircle2, text: 'Dedicated institution & student profiles with clear INR GST demo billing.' },
              ].map((b, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <b.icon className="mt-0.5 h-4 w-4 shrink-0 text-tealaccent-600" />
                  <span>{b.text}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/catalog?mode=rent" className="btn-primary text-xs">Explore Student Rentals</Link>
              <Link to="/account" className="btn-secondary text-xs">Open Customer Dashboard</Link>
            </div>
          </div>

          {/* 10. COMPANY ACQUISITION CTA */}
          <div className="relative overflow-hidden rounded-lg border border-navy-800 bg-navy-900 p-7 text-white shadow-card">
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-tealaccent-600/20 text-tealaccent-400 text-teal-400">
              <Building2 className="h-6 w-6" />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-wider text-teal-400">
              For Gujarat Industries &amp; Labs
            </p>
            <h3 className="mt-1 text-xl font-bold">Sell Your Unused Equipment to Us</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">
              Turn idle oscilloscopes, surplus IC trays, test rigs, and obsolete PCBs into immediate recovered value. CircularTech manages valuation, on-site inspection, GST paperwork, pickup, and certified reuse.
            </p>
            <div className="mt-5 grid grid-cols-3 gap-3 rounded-lg border border-white/10 bg-white/5 p-3.5 text-center">
              <div>
                <p className="text-lg font-extrabold text-white tabular-nums">
                  {state.suppliers.length}+
                </p>
                <p className="text-[10px] text-slate-400">Active Suppliers</p>
              </div>
              <div className="border-x border-white/10">
                <p className="text-lg font-extrabold text-teal-400 tabular-nums">
                  {formatINR(state.suppliers.reduce((s, x) => s + x.totalAcquiredValue, 0))}
                </p>
                <p className="text-[10px] text-slate-400">Demo Value Acquired</p>
              </div>
              <div>
                <p className="text-lg font-extrabold text-white tabular-nums">48 hrs</p>
                <p className="text-[10px] text-slate-400">Avg Initial Review</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/sell" className="btn-teal text-xs">
                Submit Equipment for Evaluation <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/supplier"
                className="inline-flex items-center justify-center rounded-md border border-white/25 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
              >
                Track Submission Status
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 11. TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4">
        <div className="mb-6 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Demo Ecosystem Voices</p>
          <h2 className="mt-1 text-2xl font-bold text-navy-900">Trusted Across Gujarat’s Engineering Community</h2>
        </div>
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
          {TESTIMONIALS.map((t) => (
            <div key={t.id} className="card flex flex-col p-5">
              <Quote className="h-5 w-5 text-electric-400 text-blue-400" />
              <p className="mt-3 flex-1 text-xs leading-relaxed text-slate-600">“{t.quote}”</p>
              <div className="mt-4 border-t border-slate-100 pt-3">
                <p className="text-xs font-bold text-navy-900">{t.name}</p>
                <p className="text-[11px] text-slate-500">{t.role}</p>
                <p className="text-[10px] font-medium text-tealaccent-700">
                  {t.institution} • {t.city}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
