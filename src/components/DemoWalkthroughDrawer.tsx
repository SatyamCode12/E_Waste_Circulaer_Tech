import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Presentation, ChevronRight, X, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store/useStore';

const STEPS = [
  { label: 'Company submits unused equipment', role: 'supplier' as const, userId: 'usr-sup-1', path: '/sell' },
  { label: 'Admin reviews acquisition submission', role: 'admin' as const, userId: 'usr-admin-1', path: '/admin?tab=acquisitions' },
  { label: 'Schedule & complete inspection + certify', role: 'admin' as const, userId: 'usr-admin-1', path: '/admin?tab=inspections' },
  { label: 'Acquire ownership & record landed cost', role: 'admin' as const, userId: 'usr-admin-1', path: '/admin?tab=acquisitions' },
  { label: 'Publish & price in Inventory / Listings', role: 'admin' as const, userId: 'usr-admin-1', path: '/admin?tab=inventory' },
  { label: 'Student discovers & rents equipment', role: 'customer' as const, userId: 'usr-cust-1', path: '/equipment/eq-lab-1?action=rent' },
  { label: 'Admin approves rental & tracks calendar', role: 'admin' as const, userId: 'usr-admin-1', path: '/admin?tab=rentals' },
  { label: 'Customer tracks active rental & return date', role: 'customer' as const, userId: 'usr-cust-1', path: '/account?tab=rentals' },
  { label: 'Admin processes return & deposit refund', role: 'admin' as const, userId: 'usr-admin-1', path: '/admin?tab=returns' },
  { label: 'View updated KPIs & revenue analytics', role: 'admin' as const, userId: 'usr-admin-1', path: '/admin' },
];

export const DemoWalkthroughDrawer: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<number[]>([]);
  const { loginAsUser } = useStore();
  const navigate = useNavigate();

  const jumpTo = (idx: number) => {
    const step = STEPS[idx];
    loginAsUser(step.userId);
    setDone((prev) => (prev.includes(idx) ? prev : [...prev, idx]));
    navigate(step.path);
  };

  return (
    <div className="fixed bottom-5 left-5 z-40 no-print">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full border border-navy-700 bg-navy-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl transition hover:bg-navy-800"
        >
          <Presentation className="h-4 w-4 text-tealaccent-400 text-teal-400" />
          Demo Tour ({done.length}/{STEPS.length})
        </button>
      ) : (
        <div className="w-80 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-navy-900 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Presentation className="h-4 w-4 text-tealaccent-500" />
              <div>
                <p className="text-xs font-bold">Presenter Demo Journey</p>
                <p className="text-[10px] text-slate-300">Auto-switches role &amp; jumps to page</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="rounded p-1 hover:bg-white/10">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
            {STEPS.map((s, idx) => (
              <button
                key={idx}
                onClick={() => jumpTo(idx)}
                className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-xs transition hover:bg-blue-50"
              >
                {done.includes(idx) ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                ) : (
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-slate-300 text-[10px] font-bold text-slate-500">
                    {idx + 1}
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-slate-800">{s.label}</p>
                  <p className="text-[10px] uppercase tracking-wide text-slate-400">Role: {s.role}</p>
                </div>
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
