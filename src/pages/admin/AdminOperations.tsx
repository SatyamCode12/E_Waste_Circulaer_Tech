import React, { useState } from 'react';
import {
  Download,
  RotateCcw,
  AlertTriangle,
  Printer,
  CheckCircle2,
  XCircle,
  Calendar,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { ConditionGrade, OrderStatus, RentalBooking, RentalStatus } from '../../types';
import {
  exportToCSV,
  formatDateIN,
  formatINR,
  getGrossProfit,
  getLandedCost,
  getLateDays,
} from '../../utils/format';

export const AdminOrders: React.FC = () => {
  const { state, updateOrderStatus } = useStore();
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-navy-900">Customer Orders</h2>
        <p className="text-xs text-slate-500">All simulated purchase orders with GST breakdown &amp; fulfillment tracking.</p>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Order ID</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total (incl. GST)</th>
                <th className="px-4 py-3">Mode</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.orders.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3 font-mono font-bold text-navy-900">{o.id}</td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-navy-900">{o.customerName}</p>
                    <p className="text-[11px] text-slate-500">{o.city}</p>
                  </td>
                  <td className="px-4 py-3">{o.items.map((i) => `${i.quantity}× ${i.sku}`).join(', ')}</td>
                  <td className="px-4 py-3 font-bold tabular-nums">{formatINR(o.totalAmount)}</td>
                  <td className="px-4 py-3 capitalize">{o.deliveryMode}</td>
                  <td className="px-4 py-3">
                    <select
                      className="rounded border border-slate-200 px-2 py-1 text-xs"
                      value={o.orderStatus}
                      onChange={(e) => updateOrderStatus(o.id, e.target.value as OrderStatus)}
                    >
                      <option>Confirmed</option>
                      <option>Processing</option>
                      <option>Ready for Pickup</option>
                      <option>Dispatched</option>
                      <option>Delivered</option>
                      <option>Cancelled</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">{formatDateIN(o.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const AdminRentals: React.FC = () => {
  const { state, updateRentalStatus, decideExtension } = useStore();
  const [view, setView] = useState<'table' | 'calendar'>('table');

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Rental Management &amp; Booking Calendar</h2>
          <p className="text-xs text-slate-500">Approve bookings, prevent overlapping allocations &amp; track return deadlines.</p>
        </div>
        <div className="flex gap-1.5">
          <button onClick={() => setView('table')} className={view === 'table' ? 'btn-navy py-1.5 px-3 text-xs' : 'btn-secondary py-1.5 px-3 text-xs'}>
            Bookings Table
          </button>
          <button onClick={() => setView('calendar')} className={view === 'calendar' ? 'btn-navy py-1.5 px-3 text-xs' : 'btn-secondary py-1.5 px-3 text-xs'}>
            <Calendar className="h-3.5 w-3.5" /> Schedule View
          </button>
        </div>
      </div>

      {view === 'table' ? (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-3 py-3">ID / Unit</th>
                  <th className="px-3 py-3">Equipment</th>
                  <th className="px-3 py-3">Customer</th>
                  <th className="px-3 py-3">Period</th>
                  <th className="px-3 py-3">Rental + Deposit</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.rentals.map((r) => {
                  const late = getLateDays(r);
                  return (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-3 py-3 font-mono">
                        <p className="font-bold text-navy-900">{r.id}</p>
                        <p className="text-[10px] text-slate-500">{r.unitId}</p>
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-800">{r.equipmentName}</td>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-navy-900">{r.customerName}</p>
                        <p className="text-[10px] text-slate-500">{r.organization}</p>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <p>{formatDateIN(r.startDate)} → {formatDateIN(r.endDate)}</p>
                        {late > 0 && !r.returnRecord && (
                          <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-bold text-rose-600">
                            <AlertTriangle className="h-3 w-3" /> {late}d Late
                          </span>
                        )}
                      </td>
                      <td className="px-3 py-3 tabular-nums">
                        <p className="font-bold text-navy-900">{formatINR(r.rentalCharge)}</p>
                        <p className="text-[10px] text-tealaccent-700">Dep: {formatINR(r.securityDeposit)}</p>
                      </td>
                      <td className="px-3 py-3">
                        <span className="badge border border-slate-200 bg-slate-100 text-slate-700">{r.status}</span>
                      </td>
                      <td className="px-3 py-3 text-right space-x-1 whitespace-nowrap">
                        {r.status === 'Pending Approval' && (
                          <>
                            <button onClick={() => updateRentalStatus(r.id, 'Confirmed')} className="btn-teal py-1 px-2 text-[11px]">
                              <CheckCircle2 className="h-3 w-3" /> Approve
                            </button>
                            <button onClick={() => updateRentalStatus(r.id, 'Rejected')} className="btn-secondary py-1 px-2 text-[11px] text-rose-600">
                              <XCircle className="h-3 w-3" />
                            </button>
                          </>
                        )}
                        {r.status === 'Confirmed' && (
                          <button onClick={() => updateRentalStatus(r.id, 'Active')} className="btn-primary py-1 px-2 text-[11px]">
                            Mark Active
                          </button>
                        )}
                        {r.status === 'Extension Requested' && r.extensionRequest && (
                          <>
                            <button onClick={() => decideExtension(r.id, true)} className="btn-teal py-1 px-2 text-[11px]">Approve Ext</button>
                            <button onClick={() => decideExtension(r.id, false)} className="btn-secondary py-1 px-2 text-[11px]">Decline</button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="card p-5 space-y-3">
          <p className="text-xs font-semibold text-slate-600">Occupied Booking Timeline (Sorted by Start Date)</p>
          <div className="space-y-2.5">
            {[...state.rentals]
              .sort((a, b) => (a.startDate < b.startDate ? -1 : 1))
              .map((r) => {
                const late = getLateDays(r);
                return (
                  <div
                    key={r.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-md border p-3 text-xs ${
                      late > 0 && !r.returnRecord
                        ? 'border-rose-300 bg-rose-50'
                        : r.status === 'Closed'
                        ? 'border-slate-200 bg-slate-50 opacity-75'
                        : 'border-electric-200 bg-electric-50/40'
                    }`}
                  >
                    <div>
                      <span className="font-mono font-bold text-navy-900">{r.unitId}</span>
                      <span className="mx-2 text-slate-300">|</span>
                      <span className="font-semibold text-navy-900">{r.equipmentName}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-slate-700">{formatDateIN(r.startDate)} → {formatDateIN(r.endDate)}</span>
                      <span className="badge bg-white border border-slate-200">{r.status}</span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminReturns: React.FC = () => {
  const { state, processRentalReturn } = useStore();
  const [selected, setSelected] = useState<RentalBooking | null>(null);
  const [retCond, setRetCond] = useState('Returned clean with accessories verified.');
  const [gradeAfter, setGradeAfter] = useState<ConditionGrade>('A');
  const [damageNotes, setDamageNotes] = useState('None');
  const [damageFee, setDamageFee] = useState(0);
  const [lateFee, setLateFee] = useState(0);
  const [inspector, setInspector] = useState('Kiran Solanki');
  const [refundNow, setRefundNow] = useState(true);

  const openReturn = (r: RentalBooking) => {
    const ld = getLateDays(r);
    const daily = Math.round(r.rentalCharge / Math.max(1, r.durationDays));
    setSelected(r);
    setLateFee(ld * Math.round(daily * 0.25));
    setDamageFee(0);
    setGradeAfter('A');
    setDamageNotes('None');
  };

  const activeOrPending = state.rentals.filter((r) =>
    ['Active', 'Dispatched', 'Extension Requested', 'Confirmed', 'Returned', 'Closed'].includes(r.status)
  );

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-navy-900">Returns &amp; Security Deposit Refunds</h2>
        <p className="text-xs text-slate-500">Inspect returned hardware, record late/damage deductions &amp; issue simulated deposit refunds.</p>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Rental ID</th>
                <th className="px-4 py-3">Equipment / Unit</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Deposit</th>
                <th className="px-4 py-3">Return / Refund</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeOrPending.map((r) => {
                const late = getLateDays(r);
                return (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-mono font-bold text-navy-900">{r.id}</td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-900">{r.equipmentName}</p>
                      <p className="font-mono text-[10px] text-slate-500">{r.unitId}</p>
                    </td>
                    <td className="px-4 py-3">{r.customerName}</td>
                    <td className="px-4 py-3">
                      {formatDateIN(r.endDate)}
                      {late > 0 && !r.returnRecord && (
                        <span className="ml-1.5 badge bg-rose-100 text-rose-700">{late}d late</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold tabular-nums">{formatINR(r.securityDeposit)}</td>
                    <td className="px-4 py-3">
                      {r.returnRecord ? (
                        <span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Refunded {formatINR(r.returnRecord.depositRefunded)}
                        </span>
                      ) : (
                        <span className="badge bg-amber-50 text-amber-800 border border-amber-200">Awaiting Return</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {!r.returnRecord && (
                        <button onClick={() => openReturn(r)} className="btn-navy py-1 px-3 text-xs">
                          Process Return
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {selected && (
        <div className="card p-6 border-navy-300 space-y-4">
          <h3 className="text-sm font-bold text-navy-900">
            Record Equipment Return — {selected.id} ({selected.equipmentName})
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
            <div><label className="label">Return Condition Grade</label>
              <select className="input" value={gradeAfter} onChange={(e) => setGradeAfter(e.target.value as ConditionGrade)}>
                <option value="A">A — Excellent</option>
                <option value="B">B — Good</option>
                <option value="C">C — Minor Wear</option>
                <option value="D">D — Damaged / Needs Service</option>
              </select>
            </div>
            <div><label className="label">Damage Deduction (₹)</label><input type="number" min={0} className="input" value={damageFee} onChange={(e) => setDamageFee(Number(e.target.value))} /></div>
            <div><label className="label">Late Fee Deduction (₹)</label><input type="number" min={0} className="input" value={lateFee} onChange={(e) => setLateFee(Number(e.target.value))} /></div>
            <div><label className="label">Inspected By</label><input className="input" value={inspector} onChange={(e) => setInspector(e.target.value)} /></div>
            <div className="sm:col-span-2"><label className="label">Condition / Damage Notes</label><input className="input" value={damageNotes} onChange={(e) => setDamageNotes(e.target.value)} /></div>
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input type="checkbox" checked={refundNow} onChange={(e) => setRefundNow(e.target.checked)} className="accent-tealaccent-600" />
            Record simulated security deposit refund immediately
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded bg-slate-50 border p-3 text-xs">
            <span>Net Refundable Deposit: <strong className="text-tealaccent-700 text-sm">{formatINR(Math.max(0, selected.securityDeposit - damageFee - lateFee))}</strong></span>
            <div className="flex gap-2">
              <button onClick={() => setSelected(null)} className="btn-secondary text-xs">Cancel</button>
              <button
                onClick={() => {
                  processRentalReturn({
                    rentalId: selected.id,
                    returnCondition: retCond,
                    conditionGradeAfter: gradeAfter,
                    damageNotes,
                    damageFee,
                    lateDays: getLateDays(selected),
                    lateFee,
                    inspectedBy: inspector,
                    refundNow,
                  });
                  setSelected(null);
                }}
                className="btn-teal text-xs"
              >
                Complete Return &amp; Refund
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const AdminCustomers: React.FC = () => {
  const { state, replySupportRequest } = useStore();
  const customers = state.users.filter((u) => u.role === 'customer');
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-xl font-bold text-navy-900">Customers &amp; Institutions (Gujarat)</h2>
        <div className="card overflow-hidden">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Organization</th>
                <th className="px-4 py-3">City</th>
                <th className="px-4 py-3">Orders / Rentals</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-semibold text-navy-900">{c.name}<p className="font-normal text-[11px] text-slate-500">{c.email}</p></td>
                  <td className="px-4 py-3"><span className="badge bg-electric-50 text-electric-700">{c.profileType === 'institution' ? 'Institution' : 'Student / Researcher'}</span></td>
                  <td className="px-4 py-3">{c.organization}</td>
                  <td className="px-4 py-3">{c.city}, {c.state}</td>
                  <td className="px-4 py-3 tabular-nums">
                    {state.orders.filter((o) => o.customerId === c.id).length} orders •{' '}
                    {state.rentals.filter((r) => r.customerId === c.id).length} rentals
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-navy-900">Support Tickets</h3>
        {state.supportRequests.map((t) => (
          <div key={t.id} className="card p-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="font-mono text-slate-500">{t.id} • {t.userName} ({t.category})</span>
              <span className="badge bg-blue-50 text-blue-700">{t.status}</span>
            </div>
            <p className="font-bold text-navy-900">{t.subject}</p>
            <p className="text-slate-600">{t.message}</p>
            {t.adminReply && <p className="rounded bg-slate-50 border p-2 text-slate-700"><strong>Reply:</strong> {t.adminReply}</p>}
            <div className="flex gap-2">
              <input
                className="input py-1 text-xs"
                placeholder="Write admin reply..."
                value={replyText[t.id] ?? ''}
                onChange={(e) => setReplyText((prev) => ({ ...prev, [t.id]: e.target.value }))}
              />
              <button
                onClick={() => {
                  if (!replyText[t.id]?.trim()) return;
                  replySupportRequest(t.id, replyText[t.id], 'Resolved');
                  setReplyText((prev) => ({ ...prev, [t.id]: '' }));
                }}
                className="btn-navy py-1 px-3 text-xs"
              >
                Reply &amp; Resolve
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const AdminSuppliers: React.FC = () => {
  const { state } = useStore();
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-bold text-navy-900">Gujarat Industrial Suppliers</h2>
        <p className="text-xs text-slate-500">Companies supplying surplus equipment directly to CircularTech ownership.</p>
      </div>
      <div className="card overflow-hidden">
        <table className="w-full text-xs">
          <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Contact</th>
              <th className="px-4 py-3">City</th>
              <th className="px-4 py-3">Industry</th>
              <th className="px-4 py-3">Submissions</th>
              <th className="px-4 py-3">Total Acquired</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {state.suppliers.map((s) => (
              <tr key={s.id}>
                <td className="px-4 py-3 font-bold text-navy-900">{s.name}<p className="font-mono text-[10px] font-normal text-slate-400">GST: {s.gstNumber}</p></td>
                <td className="px-4 py-3">{s.contactPerson}<p className="text-[11px] text-slate-500">{s.email}</p></td>
                <td className="px-4 py-3">{s.city}, {s.state}</td>
                <td className="px-4 py-3">{s.industry}</td>
                <td className="px-4 py-3 tabular-nums">{s.totalSubmissions}</td>
                <td className="px-4 py-3 font-bold text-tealaccent-700 tabular-nums">{formatINR(s.totalAcquiredValue)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminPayments: React.FC = () => {
  const { state } = useStore();
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Simulated Payments Ledger</h2>
          <p className="text-xs text-slate-500">All demo purchases, rentals, deposit refunds &amp; supplier payouts.</p>
        </div>
        <button
          onClick={() =>
            exportToCSV(
              'circulartech-payments-demo.csv',
              ['Payment ID', 'User', 'Ref', 'Type', 'Amount INR', 'Method', 'Status', 'Date'],
              state.payments.map((p) => [p.id, p.userName, p.referenceId, p.type, p.amount, p.method, p.status, p.createdAt])
            )
          }
          className="btn-secondary text-xs"
        >
          <Download className="h-3.5 w-3.5" /> Export CSV
        </button>
      </div>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Payment ID</th>
                <th className="px-4 py-3">Party</th>
                <th className="px-4 py-3">Ref</th>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Method</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {state.payments.map((p) => (
                <tr key={p.id}>
                  <td className="px-4 py-2.5 font-mono font-bold text-navy-900">{p.id}</td>
                  <td className="px-4 py-2.5">{p.userName}</td>
                  <td className="px-4 py-2.5 font-mono text-electric-600">{p.referenceId}</td>
                  <td className="px-4 py-2.5 capitalize">{p.type.replace('_', ' ')}</td>
                  <td className="px-4 py-2.5 font-bold tabular-nums">{formatINR(p.amount)}</td>
                  <td className="px-4 py-2.5">{p.method}</td>
                  <td className="px-4 py-2.5"><span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">{p.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export const AdminReports: React.FC = () => {
  const { state } = useStore();
  const totalSalesRev = state.monthlyMetrics.reduce((s, m) => s + m.salesRevenue, 0);
  const totalRentRev = state.monthlyMetrics.reduce((s, m) => s + m.rentalRevenue, 0);
  const totalLanded = state.equipment.reduce((s, e) => s + getLandedCost(e), 0);
  const totalEstProfit = state.equipment.reduce((s, e) => s + getGrossProfit(e), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-navy-900">Reports &amp; Profitability Analytics</h2>
          <p className="text-xs text-slate-500">Exportable executive summaries (Demo Data).</p>
        </div>
        <div className="flex gap-2 no-print">
          <button onClick={() => window.print()} className="btn-secondary text-xs"><Printer className="h-3.5 w-3.5" /> Print Summary</button>
          <button
            onClick={() =>
              exportToCSV(
                'circulartech-profitability-demo.csv',
                ['SKU', 'Name', 'Category', 'Grade', 'Landed Cost', 'Selling Price', 'Gross Profit', 'Rental Revenue'],
                state.equipment.map((e) => [e.sku, e.name, e.category, e.conditionGrade, getLandedCost(e), e.sellingPrice, getGrossProfit(e), e.rentalRevenueToDate])
              )
            }
            className="btn-primary text-xs"
          >
            <Download className="h-3.5 w-3.5" /> Export Profitability CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="card p-4"><p className="text-xs text-slate-500">6-Mo Sales Revenue</p><p className="mt-1 text-xl font-extrabold text-navy-900 tabular-nums">{formatINR(totalSalesRev)}</p></div>
        <div className="card p-4"><p className="text-xs text-slate-500">6-Mo Rental Revenue</p><p className="mt-1 text-xl font-extrabold text-tealaccent-700 tabular-nums">{formatINR(totalRentRev)}</p></div>
        <div className="card p-4"><p className="text-xs text-slate-500">Catalog Landed Cost</p><p className="mt-1 text-xl font-extrabold text-slate-800 tabular-nums">{formatINR(totalLanded)}</p></div>
        <div className="card p-4"><p className="text-xs text-slate-500">Potential Gross Profit</p><p className="mt-1 text-xl font-extrabold text-emerald-700 tabular-nums">{formatINR(totalEstProfit)}</p></div>
      </div>

      <div className="card p-5">
        <h3 className="mb-3 text-sm font-bold text-navy-900">Category Revenue &amp; Stock Breakdown</h3>
        <table className="w-full text-xs">
          <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-2.5">Category</th>
              <th className="px-4 py-2.5">SKUs</th>
              <th className="px-4 py-2.5">Certified Working</th>
              <th className="px-4 py-2.5">Avg Profit / Item</th>
              <th className="px-4 py-2.5">Rental Rev To Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {['Semiconductor Components', 'Laboratory & Scientific Equipment', 'Reusable E-waste & Electronics'].map((cat) => {
              const items = state.equipment.filter((e) => e.category === cat);
              const cert = items.filter((e) => e.certificationStatus === 'Tested and Certified').length;
              const avgP = items.length ? items.reduce((s, e) => s + getGrossProfit(e), 0) / items.length : 0;
              const rentR = items.reduce((s, e) => s + e.rentalRevenueToDate, 0);
              return (
                <tr key={cat}>
                  <td className="px-4 py-2.5 font-semibold text-navy-900">{cat}</td>
                  <td className="px-4 py-2.5 tabular-nums">{items.length}</td>
                  <td className="px-4 py-2.5 tabular-nums">{cert}</td>
                  <td className="px-4 py-2.5 tabular-nums text-emerald-700 font-semibold">{formatINR(avgP)}</td>
                  <td className="px-4 py-2.5 tabular-nums text-tealaccent-700 font-semibold">{formatINR(rentR)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export const AdminSettings: React.FC = () => {
  const { state, updateSettings, resetDemoData, importStateJson } = useStore();
  const [gst, setGst] = useState(state.settings.gstRate);
  const [banner, setBanner] = useState(state.settings.showDemoBanner);
  const [warehouse, setWarehouse] = useState(state.settings.warehouseAddress);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'circulartech-demo-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') importStateJson(reader.result);
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-5 max-w-2xl">
      <div>
        <h2 className="text-xl font-bold text-navy-900">Platform Settings &amp; Demo Controls</h2>
        <p className="text-xs text-slate-500">Configure demo tax rate, presentation banner, backup JSON &amp; factory reset.</p>
      </div>

      <div className="card p-6 space-y-4 text-xs">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Demo GST Rate (%)</label>
            <input type="number" min={0} max={28} className="input" value={gst} onChange={(e) => setGst(Number(e.target.value))} />
          </div>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 font-semibold text-navy-900">
              <input type="checkbox" checked={banner} onChange={(e) => setBanner(e.target.checked)} className="accent-electric-500" />
              Show Top Live Demo Banner
            </label>
          </div>
        </div>
        <div>
          <label className="label">Primary Warehouse Address</label>
          <input className="input" value={warehouse} onChange={(e) => setWarehouse(e.target.value)} />
        </div>
        <button
          onClick={() => updateSettings({ gstRate: gst, showDemoBanner: banner, warehouseAddress: warehouse })}
          className="btn-navy text-xs"
        >
          Save Settings
        </button>
      </div>

      <div className="card p-6 space-y-3 text-xs">
        <h3 className="text-sm font-bold text-navy-900">Demo Data Backup &amp; Reset</h3>
        <div className="flex flex-wrap gap-3">
          <button onClick={exportJson} className="btn-secondary text-xs">
            <Download className="h-3.5 w-3.5" /> Export JSON State
          </button>
          <label className="btn-secondary cursor-pointer text-xs">
            Import JSON Backup
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          <button
            onClick={() => {
              if (window.confirm('Reset all demo data back to the initial Gujarat seed state?')) {
                resetDemoData();
              }
            }}
            className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
};
