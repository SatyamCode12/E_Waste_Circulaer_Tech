import { ConditionGrade, Equipment, EquipmentUnit, RentalBooking, RentalPeriodType } from '../types';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(Math.round(safe));
}

export function formatDateIN(isoOrDate: string | undefined): string {
  if (!isoOrDate) return '—';
  const d = new Date(isoOrDate.length === 10 ? `${isoOrDate}T00:00:00` : isoOrDate);
  if (Number.isNaN(d.getTime())) return isoOrDate;
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTimeIN(iso: string | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function daysBetween(startDate: string, endDate: string): number {
  const s = new Date(`${startDate}T00:00:00`);
  const e = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) return 0;
  const diff = Math.round((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export function addDays(dateStr: string, days: number): string {
  const d = new Date(`${dateStr}T00:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function calculateRentalCharge(
  equipment: Equipment,
  periodType: RentalPeriodType,
  durationDays: number
): number {
  const days = Math.max(1, durationDays);
  if (periodType === 'daily') {
    return days * equipment.dailyRate;
  }
  if (periodType === 'weekly') {
    const weeks = Math.floor(days / 7);
    const rem = days % 7;
    return Math.max(equipment.weeklyRate, weeks * equipment.weeklyRate + rem * Math.round(equipment.weeklyRate / 7));
  }
  if (periodType === 'monthly') {
    const months = Math.floor(days / 30);
    const rem = days % 30;
    return Math.max(equipment.monthlyRate, months * equipment.monthlyRate + rem * Math.round(equipment.monthlyRate / 30));
  }
  // Custom duration blends best-value monthly/weekly/custom tiers
  const months = Math.floor(days / 30);
  const remAfterMonths = days % 30;
  const weeks = Math.floor(remAfterMonths / 7);
  const remDays = remAfterMonths % 7;
  const tierRate =
    months * equipment.monthlyRate +
    weeks * equipment.weeklyRate +
    remDays * (equipment.customRatePerDay || equipment.dailyRate);
  const flatCustom = days * (equipment.customRatePerDay || equipment.dailyRate);
  return Math.min(tierRate, flatCustom);
}

export function getLandedCost(eq: Equipment): number {
  return eq.acquisitionCost + eq.inspectionCost + eq.repairCost + eq.transportCost;
}

export function getGrossProfit(eq: Equipment): number {
  return eq.sellingPrice - getLandedCost(eq);
}

export function getProfitMarginPct(eq: Equipment): number {
  if (eq.sellingPrice <= 0) return 0;
  return ((eq.sellingPrice - getLandedCost(eq)) / eq.sellingPrice) * 100;
}

export function getRentalContribution(eq: Equipment): number {
  return eq.rentalRevenueToDate - eq.rentalExpenses;
}

const BLOCKING_RENTAL_STATUSES = new Set([
  'Confirmed',
  'Ready for Pickup',
  'Dispatched',
  'Active',
  'Extension Requested',
]);

export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
  return aStart < bEnd && bStart < aEnd;
}

/**
 * Returns the first available inventory unit ID for an equipment item
 * whose confirmed/active bookings do not overlap [startDate, endDate).
 */
export function findAvailableUnit(
  equipmentId: string,
  startDate: string,
  endDate: string,
  units: EquipmentUnit[],
  rentals: RentalBooking[],
  excludeRentalId?: string
): EquipmentUnit | null {
  const candidates = units.filter(
    (u) =>
      u.equipmentId === equipmentId &&
      u.status !== 'sold' &&
      u.status !== 'under_maintenance' &&
      u.status !== 'inspection_pending' &&
      u.status !== 'recycling'
  );
  for (const unit of candidates) {
    const conflicts = rentals.some(
      (r) =>
        r.id !== excludeRentalId &&
        r.unitId === unit.unitId &&
        BLOCKING_RENTAL_STATUSES.has(r.status) &&
        rangesOverlap(startDate, endDate, r.startDate, r.endDate)
    );
    if (!conflicts) return unit;
  }
  return null;
}

export function getLateDays(rental: RentalBooking): number {
  if (
    rental.status === 'Returned' ||
    rental.status === 'Closed' ||
    rental.status === 'Rejected' ||
    rental.status === 'Pending Approval'
  ) {
    return rental.returnRecord?.lateDays ?? 0;
  }
  const today = todayISO();
  if (today > rental.endDate) {
    return daysBetween(rental.endDate, today);
  }
  return 0;
}

export function gradeLabel(grade: ConditionGrade): string {
  switch (grade) {
    case 'A':
      return 'A Grade — Excellent';
    case 'B':
      return 'B Grade — Good';
    case 'C':
      return 'C Grade — Fair';
    case 'D':
      return 'D Grade — Parts / Repair / Recycling Only';
  }
}

export function gradeBadgeClass(grade: ConditionGrade): string {
  switch (grade) {
    case 'A':
      return 'bg-tealaccent-50 text-tealaccent-700 border border-tealaccent-100';
    case 'B':
      return 'bg-electric-50 text-electric-700 border border-electric-200';
    case 'C':
      return 'bg-amber-50 text-amber-800 border border-amber-200';
    case 'D':
      return 'bg-rose-50 text-rose-700 border border-rose-200';
  }
}

export function certBadgeClass(status: string): string {
  switch (status) {
    case 'Tested and Certified':
      return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
    case 'Pending Inspection':
      return 'bg-amber-50 text-amber-800 border border-amber-200';
    case 'Inspection in Progress':
      return 'bg-sky-50 text-sky-700 border border-sky-200';
    case 'Repair Required':
      return 'bg-orange-50 text-orange-800 border border-orange-200';
    case 'Recycling Only':
      return 'bg-slate-100 text-slate-700 border border-slate-300';
    case 'Rejected':
      return 'bg-rose-50 text-rose-700 border border-rose-200';
    default:
      return 'bg-slate-100 text-slate-700 border border-slate-200';
  }
}

export function generateId(prefix: string): string {
  const yr = new Date().getFullYear();
  const rnd = Math.floor(100 + Math.random() * 900);
  const ts = Date.now().toString().slice(-3);
  return `${prefix}-${yr}-${rnd}${ts}`;
}

export function exportToCSV(filename: string, headers: string[], rows: (string | number)[][]): void {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? '');
    return str.includes(',') || str.includes('"') || str.includes('\n')
      ? `"${str.replace(/"/g, '""')}"`
      : str;
  };
  const csv = [headers.map(escapeCell).join(','), ...rows.map((r) => r.map(escapeCell).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
