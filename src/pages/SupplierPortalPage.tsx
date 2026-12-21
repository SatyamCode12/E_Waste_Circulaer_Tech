import React from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Plus,
  CheckCircle2,
  XCircle,
  Clock,
  IndianRupee,
  Truck,
  FileText,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { AcquisitionStatus } from '../types';
import { formatDateIN, formatINR } from '../utils/format';
import { assetUrl } from '../utils/assets';

const PIPELINE: AcquisitionStatus[] = [
  'Submitted',
  'Under Initial Review',
  'Inspection Scheduled',
  'Physical Inspection Completed',
  'Testing Completed',
  'Purchase Offer Sent',
  'Offer Accepted',
  'Acquisition Completed',
];

export const SupplierPortalPage: React.FC = () => {
  const { state, currentUser, loginAsUser, updateAcquisition } = useStore();

  // If guest or wrong role, offer friendly demo switch
  if (!currentUser || (currentUser.role !== 'supplier' && currentUser.role !== 'admin')) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="card space-y-4 p-8">
          <Building2 className="mx-auto h-10 w-10 text-tealaccent-600" />
          <h1 className="text-xl font-bold text-navy-900">Supplier Portal Access</h1>
          <p className="text-xs text-slate-600">
            Switch to the demo Supplier account (Naroda Precision Electronics Pvt Ltd) to track submissions, view offers, and accept payouts.
          </p>
          <div className="flex justify-center gap-3">
            <button onClick={() => loginAsUser('usr-sup-1')} className="btn-teal text-xs">
              Enter as Demo Supplier
            </button>
            <Link to="/sell" className="btn-secondary text-xs">
              Submit New Equipment
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Show supplier's own submissions (or all if admin previews)
  const myAcqs =
    currentUser.role === 'admin'
      ? state.acquisitions
      : state.acquisitions.filter(
          (a) =>
            a.supplierId === currentUser.supplierId ||
            a.email.toLowerCase() === currentUser.email.toLowerCase()
        );

  // Also include any newly submitted demo items so presenters immediately see them
  const displayed = myAcqs.length > 0 ? myAcqs : state.acquisitions.slice(0, 3);
  const payouts = state.payments.filter(
    (p) =>
      p.type === 'supplier_payout' &&
      (currentUser.role === 'admin' || p.userName === currentUser.organization || p.userId === currentUser.supplierId)
  );

  const totalEarned = displayed.reduce((sum, a) => sum + (a.acquiredPrice ?? 0), 0);
  const pendingOffers = displayed.filter((a) => a.status === 'Purchase Offer Sent').length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-tealaccent-600">
            Company / Supplier Portal
          </p>
          <h1 className="mt-0.5 text-2xl font-bold text-navy-900">{currentUser.organization}</h1>
          <p className="text-xs text-slate-500">
            {currentUser.name} • {currentUser.city}, {currentUser.state}
          </p>
        </div>
        <Link to="/sell" className="btn-teal text-xs">
          <Plus className="h-4 w-4" /> Submit Surplus Equipment
        </Link>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <div className="card p-4">
          <p className="text-xs text-slate-500">Submissions Tracked</p>
          <p className="mt-1 text-2xl font-extrabold text-navy-900 tabular-nums">{displayed.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">Offers Pending Action</p>
          <p className="mt-1 text-2xl font-extrabold text-electric-600 tabular-nums">{pendingOffers}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">Acquired Assets</p>
          <p className="mt-1 text-2xl font-extrabold text-tealaccent-700 tabular-nums">
            {displayed.filter((a) => a.status === 'Acquisition Completed').length}
          </p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">Demo Value Recovered</p>
          <p className="mt-1 text-2xl font-extrabold text-navy-900 tabular-nums">{formatINR(totalEarned)}</p>
        </div>
      </div>

      {/* Submissions */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-navy-900">
          Acquisition Submission Tracker
        </h2>
        {displayed.map((acq) => {
          const stepIndex = PIPELINE.indexOf(acq.status);
          return (
            <div key={acq.id} className="card p-5 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <img
                    src={acq.photos[0] ?? assetUrl('images/reusable-pcb.jpg')}
                    alt={acq.equipmentName}
                    className="h-16 w-20 rounded border border-slate-200 object-cover"
                  />
                  <div>
                    <p className="font-mono text-xs text-slate-500">{acq.id} • Submitted {formatDateIN(acq.createdAt)}</p>
                    <h3 className="text-base font-bold text-navy-900">{acq.equipmentName}</h3>
                    <p className="text-xs text-slate-600">
                      {acq.manufacturer} ({acq.model}) • Qty {acq.quantity} • Expected: {formatINR(acq.expectedSellingPrice)}
                    </p>
                  </div>
                </div>

                <span
                  className={`badge ${
                    acq.status === 'Acquisition Completed'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                      : acq.status === 'Purchase Offer Sent'
                      ? 'bg-electric-50 text-electric-700 border border-electric-200'
                      : acq.status === 'Rejected'
                      ? 'bg-rose-50 text-rose-700 border border-rose-200'
                      : 'bg-amber-50 text-amber-800 border border-amber-200'
                  }`}
                >
                  {acq.status}
                </span>
              </div>

              {/* 8-step Pipeline Visual */}
              {acq.status !== 'Rejected' && (
                <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                  {PIPELINE.map((st, idx) => {
                    const active = idx <= stepIndex;
                    return (
                      <div key={st} className="text-center">
                        <div className={`h-1.5 rounded-full ${active ? 'bg-tealaccent-600' : 'bg-slate-200'}`} />
                        <p className={`mt-1 text-[9px] leading-tight ${active ? 'font-bold text-navy-900' : 'text-slate-400'}`}>
                          {st.replace('Physical ', '').replace('Completed', 'Done')}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Offer Action Card */}
              {acq.status === 'Purchase Offer Sent' && acq.offerAmount && (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-electric-200 bg-electric-50 p-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-electric-700">
                      CircularTech Formal Purchase Offer (Demo)
                    </p>
                    <p className="mt-0.5 text-xl font-extrabold text-navy-900 tabular-nums">
                      {formatINR(acq.offerAmount)}
                    </p>
                    <p className="text-[11px] text-slate-600">
                      Accepting transfers inspection &amp; pickup coordination to CircularTech HQ.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() =>
                        updateAcquisition(
                          acq.id,
                          { status: 'Offer Accepted' },
                          { status: 'Offer Accepted', note: `Supplier accepted offer of ${formatINR(acq.offerAmount!)}.` }
                        )
                      }
                      className="btn-teal text-xs"
                    >
                      <CheckCircle2 className="h-4 w-4" /> Accept Offer
                    </button>
                    <button
                      onClick={() =>
                        updateAcquisition(
                          acq.id,
                          { status: 'Rejected' },
                          { status: 'Rejected', note: 'Supplier declined purchase offer.' }
                        )
                      }
                      className="btn-secondary text-xs text-rose-600"
                    >
                      <XCircle className="h-4 w-4" /> Decline
                    </button>
                  </div>
                </div>
              )}

              {/* Meta Details */}
              <div className="flex flex-wrap gap-5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                {acq.scheduledInspectionDate && (
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-electric-500" /> Inspection: <strong>{formatDateIN(acq.scheduledInspectionDate)}</strong>
                  </span>
                )}
                {acq.warehouseReceiptNo && (
                  <span className="flex items-center gap-1.5">
                    <Truck className="h-3.5 w-3.5 text-tealaccent-600" /> Receipt: <strong className="font-mono">{acq.warehouseReceiptNo}</strong>
                  </span>
                )}
                {acq.acquiredPrice && (
                  <span className="flex items-center gap-1.5">
                    <IndianRupee className="h-3.5 w-3.5 text-emerald-600" /> Acquired Price: <strong>{formatINR(acq.acquiredPrice)}</strong>
                  </span>
                )}
                {acq.documents.length > 0 && (
                  <span className="flex items-center gap-1.5">
                    <FileText className="h-3.5 w-3.5 text-slate-400" /> {acq.documents.length} doc(s) attached
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Payout Ledger */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h2 className="text-sm font-bold text-navy-900">Simulated Acquisition Payouts</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-2.5">Payment ID</th>
                <th className="px-4 py-2.5">Acquisition</th>
                <th className="px-4 py-2.5">Method</th>
                <th className="px-4 py-2.5">Amount</th>
                <th className="px-4 py-2.5">Date</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payouts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-6 text-center text-slate-500">No payouts recorded yet.</td>
                </tr>
              ) : (
                payouts.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2.5 font-mono">{p.id}</td>
                    <td className="px-4 py-2.5 font-mono text-electric-600">{p.referenceId}</td>
                    <td className="px-4 py-2.5">{p.method}</td>
                    <td className="px-4 py-2.5 font-bold text-navy-900 tabular-nums">{formatINR(p.amount)}</td>
                    <td className="px-4 py-2.5">{formatDateIN(p.createdAt)}</td>
                    <td className="px-4 py-2.5">
                      <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">{p.status}</span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
