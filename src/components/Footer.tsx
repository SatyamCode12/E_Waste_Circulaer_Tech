import React from 'react';
import { Link } from 'react-router-dom';
import { RefreshCw, MapPin, Mail, Phone, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-navy-950 text-slate-300 no-print">
      <div className="mx-auto max-w-7xl px-4 py-12">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-tealaccent-600 text-white">
                <RefreshCw className="h-4 w-4" />
              </div>
              <span className="text-lg font-extrabold text-white">
                Circular<span className="text-electric-400 text-blue-400">Tech</span>
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              CircularTech acquires surplus industrial electronics, semiconductor components, and laboratory equipment across Gujarat — inspecting, certifying, and giving hardware a second life in education and R&amp;D.
            </p>
            <div className="inline-flex items-center gap-1.5 rounded border border-tealaccent-700/60 bg-tealaccent-900/30 px-2.5 py-1 text-[11px] font-medium text-tealaccent-100">
              <ShieldCheck className="h-3.5 w-3.5 text-tealaccent-500" />
              We Own, Inspect &amp; Certify Every Asset
            </div>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Marketplace</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/catalog" className="hover:text-white">All Equipment Catalog</Link></li>
              <li><Link to="/catalog?category=Semiconductor+Components" className="hover:text-white">Semiconductor Components</Link></li>
              <li><Link to="/catalog?category=Laboratory+%26+Scientific+Equipment" className="hover:text-white">Laboratory &amp; Testing Instruments</Link></li>
              <li><Link to="/catalog?category=Reusable+E-waste+%26+Electronics" className="hover:text-white">Reusable Electronics &amp; E-Waste</Link></li>
              <li><Link to="/catalog?mode=rent" className="hover:text-white">Equipment Rentals</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Portals &amp; Policies</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/sell" className="hover:text-white">Sell Unused Equipment to Us</Link></li>
              <li><Link to="/supplier" className="hover:text-white">Supplier Tracking Portal</Link></li>
              <li><Link to="/account" className="hover:text-white">Customer &amp; College Dashboard</Link></li>
              <li><Link to="/login" className="hover:text-white">Demo Login &amp; Role Switcher</Link></li>
              <li><span className="text-slate-400">Inspection &amp; E-Waste Recycling Policy (Demo)</span></li>
              <li><span className="text-slate-400">Rental Deposit &amp; Refund Terms (Demo)</span></li>
            </ul>
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">Gujarat Operations Hub</h4>
            <ul className="space-y-2.5 text-xs">
              <li className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-tealaccent-500" />
                <span>Plot 42, Electronics Recovery Park, Sanand GIDC, Ahmedabad, Gujarat 382110</span>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 shrink-0 text-tealaccent-500" />
                <span>hello@circulartech-demo.in</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 shrink-0 text-tealaccent-500" />
                <span>+91 79 4000 1122 (Demo Line)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-[11px] text-slate-500 sm:flex-row">
          <p>© 2026 CircularTech (Working Name) — Demonstration Prototype for Gujarat Circular Electronics.</p>
          <p>All product prices, certificates, customer records &amp; payments are simulated demo data.</p>
        </div>
      </div>
    </footer>
  );
};
