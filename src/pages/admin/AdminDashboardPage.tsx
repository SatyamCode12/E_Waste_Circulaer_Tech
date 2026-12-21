import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  ShieldCheck,
  Warehouse,
  Package,
  ShoppingBag,
  CalendarClock,
  RotateCcw,
  Users,
  Building2,
  CreditCard,
  BarChart3,
  Settings,
  ShieldAlert,
  ArrowLeft,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { AdminOverview } from './AdminOverview';
import { AdminAcquisitions, AdminInspections } from './AdminAcquisitionsInspections';
import { AdminInventory, AdminListings } from './AdminInventoryListings';
import {
  AdminOrders,
  AdminRentals,
  AdminReturns,
  AdminCustomers,
  AdminSuppliers,
  AdminPayments,
  AdminReports,
  AdminSettings,
} from './AdminOperations';

const NAV = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'acquisitions', label: 'Acquisitions', icon: Inbox },
  { id: 'inspections', label: 'Inspection & Certification', icon: ShieldCheck },
  { id: 'inventory', label: 'Inventory', icon: Warehouse },
  { id: 'listings', label: 'Product Listings', icon: Package },
  { id: 'orders', label: 'Orders', icon: ShoppingBag },
  { id: 'rentals', label: 'Rentals', icon: CalendarClock },
  { id: 'returns', label: 'Returns', icon: RotateCcw },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'suppliers', label: 'Suppliers', icon: Building2 },
  { id: 'payments', label: 'Payments', icon: CreditCard },
  { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const AdminDashboardPage: React.FC = () => {
  const { currentUser, loginAsUser, state } = useStore();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') || 'overview';
  const [prefillAcqId, setPrefillAcqId] = useState<string | undefined>(undefined);

  // Role-based access check: never expose admin-only info to ordinary customers!
  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="card space-y-4 p-8">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <ShieldAlert className="h-6 w-6" />
          </div>
          <h1 className="text-xl font-bold text-navy-900">Restricted Admin Dashboard</h1>
          <p className="text-xs leading-relaxed text-slate-600">
            This operational dashboard exposes internal landed costs, supplier offers, profitability margins, and warehouse inventory controls. Please switch to the Admin Demo role to access it.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-1">
            <button onClick={() => loginAsUser('usr-admin-1')} className="btn-navy text-xs">
              Switch to Demo Admin
            </button>
            <Link to="/" className="btn-secondary text-xs">
              <ArrowLeft className="h-3.5 w-3.5" /> Return to Marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const pendingAcqCount = state.acquisitions.filter((a) => !['Acquisition Completed', 'Rejected'].includes(a.status)).length;
  const pendingRentCount = state.rentals.filter((r) => r.status === 'Pending Approval' || r.status === 'Extension Requested').length;

  return (
    <div className="flex min-h-[calc(100vh-110px)] flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full shrink-0 border-r border-navy-800 bg-navy-950 text-slate-300 md:w-64 no-print">
        <div className="border-b border-navy-800 px-5 py-4">
          <p className="text-[10px] font-bold uppercase tracking-widest text-teal-400">Operations Control</p>
          <p className="mt-0.5 text-sm font-bold text-white">CircularTech Admin</p>
        </div>
        <nav className="flex flex-row gap-1 overflow-x-auto p-2 md:flex-col md:overflow-visible">
          {NAV.map((item) => {
            const active = tab === item.id;
            const badge =
              item.id === 'acquisitions' && pendingAcqCount > 0
                ? pendingAcqCount
                : item.id === 'rentals' && pendingRentCount > 0
                ? pendingRentCount
                : undefined;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setPrefillAcqId(undefined);
                  setParams({ tab: item.id });
                }}
                className={`flex shrink-0 items-center justify-between gap-2 rounded-md px-3 py-2 text-xs font-medium transition ${
                  active
                    ? 'bg-electric-500 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5 whitespace-nowrap">
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </span>
                {badge !== undefined && (
                  <span className="rounded-full bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-navy-950">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-x-hidden bg-slate-100/70 p-4 sm:p-6">
        {tab === 'overview' && <AdminOverview />}
        {tab === 'acquisitions' && (
          <AdminAcquisitions
            onGoToInspections={(acqId) => {
              setPrefillAcqId(acqId);
              setParams({ tab: 'inspections' });
            }}
          />
        )}
        {tab === 'inspections' && <AdminInspections prefillAcqId={prefillAcqId} />}
        {tab === 'inventory' && <AdminInventory />}
        {tab === 'listings' && <AdminListings />}
        {tab === 'orders' && <AdminOrders />}
        {tab === 'rentals' && <AdminRentals />}
        {tab === 'returns' && <AdminReturns />}
        {tab === 'customers' && <AdminCustomers />}
        {tab === 'suppliers' && <AdminSuppliers />}
        {tab === 'payments' && <AdminPayments />}
        {tab === 'reports' && <AdminReports />}
        {tab === 'settings' && <AdminSettings />}
      </main>
    </div>
  );
};
