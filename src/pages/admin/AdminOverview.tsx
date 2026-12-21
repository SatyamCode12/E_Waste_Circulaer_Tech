import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
} from 'recharts';
import {
  Package,
  IndianRupee,
  ShoppingBag,
  CalendarClock,
  Inbox,
  ShieldCheck,
  TrendingUp,
  Layers,
} from 'lucide-react';
import { useStore } from '../../store/useStore';
import { formatINR, getGrossProfit, getLandedCost } from '../../utils/format';

const COLORS = ['#0F243E', '#2563EB', '#0D9488', '#F59E0B', '#64748B', '#E11D48'];

export const AdminOverview: React.FC = () => {
  const { state } = useStore();

  const totalAcquired = state.units.length;
  const inventoryValue = state.equipment.reduce((sum, eq) => {
    const unitCount = state.units.filter((u) => u.equipmentId === eq.id && u.status !== 'sold').length;
    return sum + getLandedCost(eq) * unitCount;
  }, 0);
  const activeListings = state.equipment.filter((e) => e.published).length;
  const availForRent = state.equipment.filter(
    (e) =>
      e.published &&
      (e.listingType === 'rent' || e.listingType === 'both') &&
      e.certificationStatus === 'Tested and Certified' &&
      state.units.some((u) => u.equipmentId === e.id && u.status === 'available')
  ).length;
  const activeRentals = state.rentals.filter((r) =>
    ['Confirmed', 'Ready for Pickup', 'Dispatched', 'Active', 'Extension Requested'].includes(r.status)
  ).length;
  const pendingAcqs = state.acquisitions.filter(
    (a) => !['Acquisition Completed', 'Rejected'].includes(a.status)
  ).length;
  const pendingInsp = state.inspections.filter(
    (i) => i.certificationStatus === 'Pending Inspection' || i.certificationStatus === 'Inspection in Progress'
  ).length;

  const lastMonth = state.monthlyMetrics[state.monthlyMetrics.length - 1];
  const estGrossProfit = state.equipment.reduce((sum, eq) => sum + Math.max(0, getGrossProfit(eq)), 0);

  const kpis = [
    { label: 'Total Equipment Units', value: String(totalAcquired), icon: Layers, tone: 'text-navy-900 bg-navy-50' },
    { label: 'Total Inventory Value', value: formatINR(inventoryValue), icon: IndianRupee, tone: 'text-electric-600 bg-electric-50' },
    { label: 'Active Listings', value: String(activeListings), icon: Package, tone: 'text-tealaccent-700 bg-tealaccent-50' },
    { label: 'Available for Rent', value: String(availForRent), icon: CalendarClock, tone: 'text-electric-600 bg-electric-50' },
    { label: 'Active Rentals', value: String(activeRentals), icon: CalendarClock, tone: 'text-amber-700 bg-amber-50' },
    { label: 'Pending Acquisitions', value: String(pendingAcqs), icon: Inbox, tone: 'text-orange-700 bg-orange-50' },
    { label: 'Pending Inspections', value: String(pendingInsp), icon: ShieldCheck, tone: 'text-rose-700 bg-rose-50' },
    { label: 'Monthly Sales Revenue', value: formatINR(lastMonth?.salesRevenue ?? 0), icon: ShoppingBag, tone: 'text-navy-900 bg-navy-50' },
    { label: 'Monthly Rental Revenue', value: formatINR(lastMonth?.rentalRevenue ?? 0), icon: IndianRupee, tone: 'text-tealaccent-700 bg-tealaccent-50' },
    { label: 'Estimated Gross Profit', value: formatINR(estGrossProfit), icon: TrendingUp, tone: 'text-emerald-700 bg-emerald-50' },
  ];

  // Category distribution
  const catMap = new Map<string, number>();
  state.equipment.forEach((eq) => {
    const short =
      eq.category === 'Semiconductor Components'
        ? 'Semiconductors'
        : eq.category === 'Laboratory & Scientific Equipment'
        ? 'Lab Equipment'
        : 'Reusable E-Waste';
    catMap.set(short, (catMap.get(short) ?? 0) + 1);
  });
  const categoryData = Array.from(catMap.entries()).map(([name, value]) => ({ name, value }));

  // Inventory status distribution
  const statusMap = new Map<string, number>();
  state.units.forEach((u) => {
    const key = u.status.replace('_', ' ');
    statusMap.set(key, (statusMap.get(key) ?? 0) + 1);
  });
  const statusData = Array.from(statusMap.entries()).map(([name, value]) => ({ name, value }));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-navy-900">Executive Operations Overview</h2>
        <p className="text-xs text-slate-500">
          Real-time metrics across acquisitions, certified inventory, sales &amp; rentals (Demo Data • INR)
        </p>
      </div>

      {/* 10 KPI Cards */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {kpis.map((k) => (
          <div key={k.label} className="card p-4">
            <div className={`inline-flex h-8 w-8 items-center justify-center rounded-md ${k.tone}`}>
              <k.icon className="h-4 w-4" />
            </div>
            <p className="mt-2.5 text-[11px] font-medium text-slate-500 leading-tight">{k.label}</p>
            <p className="mt-0.5 text-lg font-extrabold text-navy-900 tabular-nums">{k.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="card p-5 lg:col-span-8">
          <h3 className="text-sm font-bold text-navy-900">Monthly Sales vs Rental Revenue (₹)</h3>
          <p className="text-[11px] text-slate-500 mb-4">Six-month simulated circular revenue growth</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={state.monthlyMetrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${v / 1000}k`} />
                <Tooltip formatter={(val: number) => formatINR(val)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="salesRevenue" name="Sales Revenue" fill="#0F243E" radius={[3, 3, 0, 0]} />
                <Bar dataKey="rentalRevenue" name="Rental Revenue" fill="#0D9488" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5 lg:col-span-4">
          <h3 className="text-sm font-bold text-navy-900">Equipment Category Distribution</h3>
          <p className="text-[11px] text-slate-500 mb-4">Catalog SKU breakdown</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} dataKey="value" nameKey="name" cx="50%" cy="44%" outerRadius={68} innerRadius={36} label>
                  {categoryData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 4 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="card p-5">
          <h3 className="text-sm font-bold text-navy-900">Acquisition Trends</h3>
          <p className="text-[11px] text-slate-500 mb-3">Monthly industrial lots acquired</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={state.monthlyMetrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="acquisitions" stroke="#2563EB" fill="#DBEAFE" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-bold text-navy-900">Inventory Status Distribution</h3>
          <p className="text-[11px] text-slate-500 mb-3">By serialized warehouse unit</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusData} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis type="number" tick={{ fontSize: 11 }} />
                <YAxis dataKey="name" type="category" width={92} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="value" fill="#2563EB" radius={[0, 3, 3, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-bold text-navy-900">Rental Utilization Rate (%)</h3>
          <p className="text-[11px] text-slate-500 mb-3">Share of rentable fleet deployed</p>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={state.monthlyMetrics}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} tickFormatter={(v) => `${v}%`} />
                <Tooltip formatter={(v: number) => `${v}%`} />
                <Line type="monotone" dataKey="utilizationRate" stroke="#0D9488" strokeWidth={2.5} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
