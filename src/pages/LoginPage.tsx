import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, GraduationCap, Building2, UserCheck, ArrowRight, Info } from 'lucide-react';
import { useStore } from '../store/useStore';

export const LoginPage: React.FC = () => {
  const { state, loginAsUser, loginByEmail } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');

  const handleManual = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = loginByEmail(email);
    if (!res.ok) {
      setError(res.error || 'Invalid demo email');
      return;
    }
    const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (found?.role === 'admin') navigate('/admin');
    else if (found?.role === 'supplier') navigate('/supplier');
    else navigate('/account');
  };

  const cards = [
    {
      userId: 'usr-admin-1',
      title: 'Admin Operations',
      subtitle: 'Rohan Deshmukh • CircularTech HQ',
      email: 'admin@circulartech.in',
      desc: 'Manage acquisitions, inspections, certification, inventory, pricing, orders, rentals, returns & analytics.',
      icon: Shield,
      accent: 'border-amber-300 bg-amber-50/70',
      btnClass: 'btn-navy',
      target: '/admin',
    },
    {
      userId: 'usr-cust-1',
      title: 'Student / Researcher',
      subtitle: 'Aarav Patel • LD College of Engg',
      email: 'aarav.patel@ldce-demo.edu.in',
      desc: 'Browse marketplace, rent FPGA & lab gear, manage wishlist, track orders, request extensions & tickets.',
      icon: GraduationCap,
      accent: 'border-electric-200 bg-electric-50/70',
      btnClass: 'btn-primary',
      target: '/account',
    },
    {
      userId: 'usr-cust-2',
      title: 'College / Institution',
      subtitle: 'Dr. Meera Iyer • Gandhinagar Institute',
      email: 'lab.procurement@gandhinagar-inst.edu.in',
      desc: 'Institutional buyer profile with GST mock info, active oscilloscope rental & bulk procurement history.',
      icon: UserCheck,
      accent: 'border-blue-200 bg-blue-50/60',
      btnClass: 'btn-primary',
      target: '/account',
    },
    {
      userId: 'usr-sup-1',
      title: 'Company / Supplier',
      subtitle: 'Vikram Mehta • Naroda Precision Electronics',
      email: 'surplus@narodaelectronics.demo',
      desc: 'Submit surplus industrial equipment, track 9-stage evaluation pipeline, review & accept purchase offers.',
      icon: Building2,
      accent: 'border-tealaccent-200 bg-tealaccent-50/70',
      btnClass: 'btn-teal',
      target: '/supplier',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 shadow-sm">
          <Info className="h-3.5 w-3.5 text-electric-500" />
          Demonstration-Only Authentication — No Real Passwords Required
        </div>
        <h1 className="mt-3 text-3xl font-extrabold text-navy-900">Sign In to CircularTech Demo</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Select any role below to immediately explore the marketplace, supplier portal, or private admin dashboard.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {cards.map((c) => (
          <div key={c.userId} className={`card flex flex-col justify-between border p-6 ${c.accent}`}>
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-navy-900 text-white">
                  <c.icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-navy-900">{c.title}</h2>
                  <p className="text-xs text-slate-600">{c.subtitle}</p>
                </div>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-700">{c.desc}</p>
              <p className="mt-3 font-mono text-[11px] text-slate-500">Demo Email: {c.email}</p>
            </div>
            <button
              onClick={() => {
                loginAsUser(c.userId);
                navigate(c.target);
              }}
              className={`${c.btnClass} mt-5 w-full text-xs`}
            >
              Enter as {c.title} <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <form onSubmit={handleManual} className="card mx-auto mt-8 max-w-md space-y-3 p-6">
        <h3 className="text-sm font-bold text-navy-900">Or Sign In With Any Demo Email</h3>
        <input
          type="email"
          className="input"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="e.g. assets@makarpura-auto.demo"
          required
        />
        {error && <p className="text-xs text-rose-600">{error}</p>}
        <button type="submit" className="btn-secondary w-full text-xs">
          Continue with Email (Demo)
        </button>
      </form>
    </div>
  );
};
