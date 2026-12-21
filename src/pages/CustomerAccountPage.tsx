import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  User,
  Package,
  CalendarClock,
  Heart,
  CreditCard,
  MessageSquare,
  Bell,
  AlertTriangle,
  GraduationCap,
  Building,
  CalendarPlus,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { ProductCard } from '../components/ProductCard';
import {
  addDays,
  formatDateIN,
  formatDateTimeIN,
  formatINR,
  getLateDays,
} from '../utils/format';
import { SupportRequest } from '../types';

type Tab = 'profile' | 'orders' | 'rentals' | 'wishlist' | 'payments' | 'support' | 'notifications';

export const CustomerAccountPage: React.FC = () => {
  const { state, currentUser, loginAsUser, requestRentalExtension, createSupportRequest, markNotificationRead } = useStore();
  const [params, setParams] = useSearchParams();
  const tab = (params.get('tab') as Tab) || 'rentals';

  const [extRentalId, setExtRentalId] = useState<string | null>(null);
  const [extDate, setExtDate] = useState('');
  const [extReason, setExtReason] = useState('');

  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState<SupportRequest['category']>('Rental');
  const [ticketMsg, setTicketMsg] = useState('');

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-xl px-4 py-14 text-center">
        <div className="card space-y-4 p-8">
          <User className="mx-auto h-10 w-10 text-electric-500" />
          <h1 className="text-xl font-bold text-navy-900">Customer Account Dashboard</h1>
          <p className="text-xs text-slate-600">
            Sign in with a demo Student/Researcher or College/Institution account to view orders, rentals, return dates, wishlist &amp; support requests.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <button onClick={() => loginAsUser('usr-cust-1')} className="btn-primary text-xs">
              Enter as Student (Aarav)
            </button>
            <button onClick={() => loginAsUser('usr-cust-2')} className="btn-navy text-xs">
              Enter as Institution (Dr. Meera)
            </button>
          </div>
        </div>
      </div>
    );
  }

  const isAdminPreview = currentUser.role === 'admin';
  const orders = isAdminPreview
    ? state.orders
    : state.orders.filter((o) => o.customerId === currentUser.id);
  const rentals = isAdminPreview
    ? state.rentals
    : state.rentals.filter((r) => r.customerId === currentUser.id);
  const payments = isAdminPreview
    ? state.payments
    : state.payments.filter((p) => p.userId === currentUser.id);
  const wishlistItems = state.equipment.filter((e) => state.wishlist.includes(e.id));
  const tickets = isAdminPreview
    ? state.supportRequests
    : state.supportRequests.filter((t) => t.userId === currentUser.id);
  const notifs = state.notifications.filter(
    (n) =>
      n.recipientRole === 'all' ||
      n.recipientUserId === currentUser.id ||
      (n.recipientRole === currentUser.role && !n.recipientUserId)
  );

  const navItems: { id: Tab; label: string; icon: React.ElementType; count?: number }[] = [
    { id: 'rentals', label: 'My Rentals & Returns', icon: CalendarClock, count: rentals.length },
    { id: 'orders', label: 'My Orders', icon: Package, count: orders.length },
    { id: 'wishlist', label: 'Wishlist', icon: Heart, count: wishlistItems.length },
    { id: 'payments', label: 'Payment History', icon: CreditCard, count: payments.length },
    { id: 'support', label: 'Support Requests', icon: MessageSquare, count: tickets.length },
    { id: 'notifications', label: 'Notifications', icon: Bell, count: notifs.filter((n) => !n.read).length },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const handleExtSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!extRentalId) return;
    const res = requestRentalExtension(extRentalId, extDate, extReason);
    if (res.ok) {
      setExtRentalId(null);
      setExtDate('');
      setExtReason('');
    }
  };

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ticketSubject.trim() || !ticketMsg.trim()) return;
    createSupportRequest({ subject: ticketSubject, category: ticketCategory, message: ticketMsg });
    setTicketSubject('');
    setTicketMsg('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-navy-900 text-lg font-bold text-white">
            {currentUser.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold text-navy-900">{currentUser.name}</h1>
              <span className="badge bg-electric-50 text-electric-700 border border-electric-200">
                {currentUser.profileType === 'institution' ? (
                  <>
                    <Building className="h-3 w-3" /> Institution
                  </>
                ) : (
                  <>
                    <GraduationCap className="h-3 w-3" /> Student / Researcher
                  </>
                )}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {currentUser.organization} • {currentUser.city}, {currentUser.state}
            </p>
          </div>
        </div>
        <Link to="/catalog" className="btn-primary text-xs">
          Browse Equipment Catalog
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3">
          <div className="card p-2 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setParams({ tab: item.id })}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-xs font-semibold transition ${
                  tab === item.id
                    ? 'bg-navy-900 text-white'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.count !== undefined && item.count > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      tab === item.id ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </aside>

        {/* Content */}
        <div className="lg:col-span-9 space-y-5">
          {tab === 'profile' && (
            <div className="card p-6 space-y-4">
              <h2 className="text-base font-bold text-navy-900">Account Profile</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-sm">
                <div><p className="label">Full Name</p><p className="font-medium text-navy-900">{currentUser.name}</p></div>
                <div><p className="label">Account Type</p><p className="font-medium text-navy-900">{currentUser.profileType === 'institution' ? 'College / Institution' : 'Student / Individual Researcher'}</p></div>
                <div><p className="label">Email</p><p className="font-medium text-navy-900">{currentUser.email}</p></div>
                <div><p className="label">Phone</p><p className="font-medium text-navy-900">{currentUser.phone}</p></div>
                <div className="sm:col-span-2"><p className="label">Organization &amp; Address</p><p className="font-medium text-navy-900">{currentUser.organization} — {currentUser.address}, {currentUser.city}, {currentUser.state}</p></div>
                {currentUser.gstNumber && <div><p className="label">Demo GSTIN</p><p className="font-mono text-navy-900">{currentUser.gstNumber}</p></div>}
              </div>
            </div>
          )}

          {tab === 'orders' && (
            <div className="space-y-4">
              {orders.length === 0 ? (
                <div className="card p-8 text-center text-sm text-slate-500">No purchase orders yet.</div>
              ) : (
                orders.map((ord) => (
                  <div key={ord.id} className="card p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs text-slate-500">{ord.id} • {formatDateTimeIN(ord.createdAt)}</p>
                        <p className="text-sm font-bold text-navy-900">
                          {formatINR(ord.totalAmount)}{' '}
                          <span className="text-xs font-normal text-slate-500">({ord.paymentStatus})</span>
                        </p>
                      </div>
                      <span className="badge bg-electric-50 text-electric-700 border border-electric-200">
                        {ord.orderStatus}
                      </span>
                    </div>
                    <div className="divide-y divide-slate-100 rounded border border-slate-100 bg-slate-50">
                      {ord.items.map((it) => (
                        <div key={it.equipmentId} className="flex items-center justify-between p-2.5 text-xs">
                          <div className="flex items-center gap-2.5">
                            <img src={it.image} alt={it.name} className="h-10 w-12 rounded object-cover" />
                            <div>
                              <p className="font-semibold text-navy-900">{it.name}</p>
                              <p className="text-[11px] text-slate-500">Qty {it.quantity} • Unit {it.assignedUnitIds.join(', ')}</p>
                            </div>
                          </div>
                          <span className="font-bold tabular-nums">{formatINR(it.unitPrice * it.quantity)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'rentals' && (
            <div className="space-y-4">
              {rentals.length === 0 ? (
                <div className="card p-8 text-center text-sm text-slate-500">
                  No rental bookings yet. <Link to="/catalog?mode=rent" className="text-electric-600 underline">Rent equipment →</Link>
                </div>
              ) : (
                rentals.map((r) => {
                  const lateDays = getLateDays(r);
                  return (
                    <div key={r.id} className="card p-5 space-y-3">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <img src={r.equipmentImage} alt={r.equipmentName} className="h-16 w-20 rounded border border-slate-200 object-cover" />
                          <div>
                            <p className="font-mono text-xs text-slate-500">{r.id} • Unit {r.unitId}</p>
                            <h3 className="text-sm font-bold text-navy-900">{r.equipmentName}</h3>
                            <p className="text-xs text-slate-600">
                              {formatDateIN(r.startDate)} → <strong>{formatDateIN(r.endDate)}</strong> ({r.durationDays} days • {r.periodType})
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {lateDays > 0 && !r.returnRecord && (
                            <span className="badge bg-rose-100 text-rose-800 border border-rose-300">
                              <AlertTriangle className="h-3 w-3" /> {lateDays}d Overdue
                            </span>
                          )}
                          <span
                            className={`badge ${
                              r.status === 'Closed'
                                ? 'bg-slate-100 text-slate-700 border border-slate-300'
                                : r.status === 'Active' || r.status === 'Confirmed'
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {r.status}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 rounded-md border border-slate-100 bg-slate-50 p-3 text-xs sm:grid-cols-4">
                        <div><p className="text-slate-500">Rental Charge</p><p className="font-bold text-navy-900 tabular-nums">{formatINR(r.rentalCharge)}</p></div>
                        <div><p className="text-slate-500">Refundable Deposit</p><p className="font-bold text-tealaccent-700 tabular-nums">{formatINR(r.securityDeposit)}</p></div>
                        <div><p className="text-slate-500">Payment</p><p className="font-semibold text-navy-900">{r.paymentStatus}</p></div>
                        <div><p className="text-slate-500">Return Status</p><p className="font-semibold text-navy-900">{r.returnRecord ? r.returnRecord.refundStatus : `Due ${formatDateIN(r.endDate)}`}</p></div>
                      </div>

                      {r.returnRecord && (
                        <div className="rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-900">
                          Returned {formatDateIN(r.returnRecord.returnedAt)} (Grade {r.returnRecord.conditionGradeAfter}) — Deposit Refunded:{' '}
                          <strong>{formatINR(r.returnRecord.depositRefunded)}</strong> ({r.returnRecord.refundStatus}).
                        </div>
                      )}

                      {r.status === 'Active' && (
                        <div className="flex justify-end">
                          <button
                            onClick={() => {
                              setExtRentalId(r.id);
                              setExtDate(addDays(r.endDate, 5));
                            }}
                            className="btn-secondary py-1.5 px-3 text-xs"
                          >
                            <CalendarPlus className="h-3.5 w-3.5" /> Request Extension
                          </button>
                        </div>
                      )}

                      {extRentalId === r.id && (
                        <form onSubmit={handleExtSubmit} className="grid grid-cols-1 gap-3 rounded-md border border-electric-200 bg-electric-50/50 p-3 sm:grid-cols-3">
                          <input
                            type="date"
                            min={addDays(r.endDate, 1)}
                            value={extDate}
                            onChange={(e) => setExtDate(e.target.value)}
                            className="input"
                            required
                          />
                          <input
                            type="text"
                            placeholder="Reason for extension"
                            value={extReason}
                            onChange={(e) => setExtReason(e.target.value)}
                            className="input"
                            required
                          />
                          <div className="flex gap-2">
                            <button type="submit" className="btn-primary flex-1 py-2 text-xs">Send</button>
                            <button type="button" onClick={() => setExtRentalId(null)} className="btn-secondary py-2 text-xs">Cancel</button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'wishlist' && (
            wishlistItems.length === 0 ? (
              <div className="card p-8 text-center text-sm text-slate-500">Your wishlist is empty.</div>
            ) : (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {wishlistItems.map((eq) => (
                  <ProductCard key={eq.id} equipment={eq} />
                ))}
              </div>
            )
          )}

          {tab === 'payments' && (
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-slate-50 text-left uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3">Payment ID</th>
                      <th className="px-4 py-3">Ref</th>
                      <th className="px-4 py-3">Type</th>
                      <th className="px-4 py-3">Method</th>
                      <th className="px-4 py-3">Amount</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {payments.length === 0 ? (
                      <tr><td colSpan={6} className="px-4 py-6 text-center text-slate-500">No simulated payments yet.</td></tr>
                    ) : (
                      payments.map((p) => (
                        <tr key={p.id}>
                          <td className="px-4 py-2.5 font-mono">{p.id}</td>
                          <td className="px-4 py-2.5 font-mono text-electric-600">{p.referenceId}</td>
                          <td className="px-4 py-2.5 capitalize">{p.type.replace('_', ' ')}</td>
                          <td className="px-4 py-2.5">{p.method}</td>
                          <td className="px-4 py-2.5 font-bold tabular-nums">{formatINR(p.amount)}</td>
                          <td className="px-4 py-2.5"><span className="badge bg-emerald-50 text-emerald-700 border border-emerald-200">{p.status}</span></td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'support' && (
            <div className="space-y-4">
              <form onSubmit={handleTicketSubmit} className="card space-y-3 p-5">
                <h3 className="text-sm font-bold text-navy-900">Create Support Request</h3>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <input className="input sm:col-span-2" placeholder="Subject" value={ticketSubject} onChange={(e) => setTicketSubject(e.target.value)} required />
                  <select className="input" value={ticketCategory} onChange={(e) => setTicketCategory(e.target.value as SupportRequest['category'])}>
                    <option>Rental</option>
                    <option>Order</option>
                    <option>Technical</option>
                    <option>Billing</option>
                    <option>Pickup</option>
                  </select>
                </div>
                <textarea rows={2} className="input" placeholder="Describe how we can help..." value={ticketMsg} onChange={(e) => setTicketMsg(e.target.value)} required />
                <button type="submit" className="btn-navy text-xs">Submit Support Ticket</button>
              </form>

              {tickets.map((t) => (
                <div key={t.id} className="card p-4 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-500">{t.id} • {t.category}</span>
                    <span className="badge bg-blue-50 text-blue-700 border border-blue-200">{t.status}</span>
                  </div>
                  <p className="text-sm font-bold text-navy-900">{t.subject}</p>
                  <p className="text-xs text-slate-600">{t.message}</p>
                  {t.adminReply && (
                    <div className="rounded bg-slate-50 border border-slate-200 p-2.5 text-xs text-slate-700">
                      <strong>CircularTech Reply:</strong> {t.adminReply}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {tab === 'notifications' && (
            <div className="card divide-y divide-slate-100">
              {notifs.length === 0 ? (
                <p className="p-6 text-center text-xs text-slate-500">All caught up!</p>
              ) : (
                notifs.map((n) => (
                  <div key={n.id} className={`flex items-start justify-between gap-3 p-4 ${!n.read ? 'bg-blue-50/40' : ''}`}>
                    <div>
                      <p className="text-xs font-bold text-navy-900">{n.title}</p>
                      <p className="mt-0.5 text-xs text-slate-600">{n.message}</p>
                      <p className="mt-1 text-[10px] text-slate-400">{formatDateTimeIN(n.createdAt)}</p>
                    </div>
                    {!n.read && (
                      <button onClick={() => markNotificationRead(n.id)} className="text-[11px] font-semibold text-electric-600 hover:underline">
                        Mark read
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
