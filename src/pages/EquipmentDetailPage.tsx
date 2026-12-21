import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  AlertTriangle,
  Recycle,
  ShoppingCart,
  CalendarClock,
  Heart,
  FileCheck2,
  CheckCircle2,
  Truck,
  PackageCheck,
  Info,
  XCircle,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { RentalPeriodType } from '../types';
import {
  addDays,
  calculateRentalCharge,
  certBadgeClass,
  daysBetween,
  findAvailableUnit,
  formatDateIN,
  formatINR,
  gradeBadgeClass,
  gradeLabel,
  todayISO,
} from '../utils/format';
import { InspectionReportModal } from '../components/InspectionReportModal';

export const EquipmentDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { state, currentUser, addToCart, toggleWishlist, requestRental, pushToast } = useStore();

  const eq = state.equipment.find((e) => e.id === id);
  const [activeImage, setActiveImage] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [rentPanelOpen, setRentPanelOpen] = useState(searchParams.get('action') === 'rent');

  // Rental booking state
  const defaultStart = addDays(todayISO(), 2);
  const [periodType, setPeriodType] = useState<RentalPeriodType>('weekly');
  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(addDays(defaultStart, 7));
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'pickup'>('delivery');
  const [deliveryAddress, setDeliveryAddress] = useState(currentUser?.address ?? 'Ahmedabad, Gujarat');
  const [purpose, setPurpose] = useState('');
  const [payNow, setPayNow] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('Simulated UPI');
  const [rentError, setRentError] = useState('');

  if (!eq) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-navy-900">Equipment not found</h1>
        <Link to="/catalog" className="btn-primary mt-4 text-xs">Back to Catalog</Link>
      </div>
    );
  }

  const units = state.units.filter((u) => u.equipmentId === eq.id);
  const availableForSale = units.filter(
    (u) => u.status === 'available' || (eq.ewasteClass === 'recycling_only' && u.status === 'recycling')
  );
  const isWished = state.wishlist.includes(eq.id);
  const inspection = state.inspections.find(
    (ins) => ins.id === eq.linkedInspectionId || ins.equipmentId === eq.id
  );

  const isRecycling = eq.ewasteClass === 'recycling_only' || eq.certificationStatus === 'Recycling Only';
  const isRepairable = eq.ewasteClass === 'repairable' || eq.certificationStatus === 'Repair Required';
  const isCertified = eq.certificationStatus === 'Tested and Certified';
  const canRent = (eq.listingType === 'rent' || eq.listingType === 'both') && isCertified && eq.dailyRate > 0;
  const canBuy = eq.listingType !== 'rent' && availableForSale.length > 0;

  // Existing blocking rentals for this equipment (calendar conflict preview)
  const blockingRentals = useMemo(
    () =>
      state.rentals.filter(
        (r) =>
          r.equipmentId === eq.id &&
          ['Confirmed', 'Ready for Pickup', 'Dispatched', 'Active', 'Extension Requested'].includes(r.status)
      ),
    [state.rentals, eq.id]
  );

  const durationDays = daysBetween(startDate, endDate);
  const rentalCharge = durationDays > 0 ? calculateRentalCharge(eq, periodType, durationDays) : 0;
  const gstAmount = Math.round((rentalCharge * state.settings.gstRate) / 100);
  const totalRentPayable = rentalCharge + gstAmount + eq.securityDeposit;
  const availableUnitForDates =
    durationDays > 0 ? findAvailableUnit(eq.id, startDate, endDate, state.units, state.rentals) : null;

  const handlePeriodPreset = (p: RentalPeriodType) => {
    setPeriodType(p);
    if (p === 'daily') setEndDate(addDays(startDate, 2));
    if (p === 'weekly') setEndDate(addDays(startDate, 7));
    if (p === 'monthly') setEndDate(addDays(startDate, 30));
  };

  const handleStartChange = (newStart: string) => {
    setStartDate(newStart);
    if (periodType === 'weekly') setEndDate(addDays(newStart, 7));
    else if (periodType === 'monthly') setEndDate(addDays(newStart, 30));
    else if (endDate <= newStart) setEndDate(addDays(newStart, 1));
  };

  const handleBuyNow = () => {
    addToCart(eq.id, 1);
    navigate('/checkout');
  };

  const handleRentalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRentError('');
    if (!currentUser) {
      pushToast('info', 'Please sign in as a Customer to book a rental');
      navigate('/login');
      return;
    }
    if (!purpose.trim()) {
      setRentError('Please specify a brief project or lab purpose for this rental.');
      return;
    }
    const res = requestRental({
      equipmentId: eq.id,
      periodType,
      startDate,
      endDate,
      deliveryMode,
      deliveryAddress,
      purpose,
      simulatePaymentNow: payNow,
      paymentMethod,
    });
    if (!res.ok) {
      setRentError(res.error || 'Could not submit rental booking.');
      return;
    }
    navigate('/account?tab=rentals');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Breadcrumb */}
      <div className="mb-5 flex items-center gap-2 text-xs text-slate-500">
        <Link to="/catalog" className="inline-flex items-center gap-1 font-medium text-navy-800 hover:text-electric-600">
          <ArrowLeft className="h-3.5 w-3.5" /> Catalog
        </Link>
        <span>/</span>
        <span>{eq.category}</span>
        <span>/</span>
        <span className="truncate font-mono text-slate-400">{eq.sku}</span>
      </div>

      {/* Warning banner for Repairable or Recycling-Only inventory */}
      {(isRecycling || isRepairable) && (
        <div
          className={`mb-6 flex items-start gap-3 rounded-lg border p-4 text-sm ${
            isRecycling
              ? 'border-slate-300 bg-slate-100 text-slate-800'
              : 'border-orange-200 bg-orange-50 text-orange-900'
          }`}
        >
          {isRecycling ? <Recycle className="mt-0.5 h-5 w-5 shrink-0" /> : <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />}
          <div>
            <p className="font-bold">
              {isRecycling
                ? 'NON-FUNCTIONAL — FOR PARTS OR AUTHORIZED RECYCLING ONLY'
                : 'REPAIR REQUIRED — NOT CERTIFIED WORKING EQUIPMENT'}
            </p>
            <p className="mt-0.5 text-xs leading-relaxed">
              {isRecycling
                ? 'This asset failed functional/power-on verification and is classified Grade D. It is offered strictly for spare parts recovery or approved e-waste recycling — not as working laboratory hardware.'
                : 'CircularTech documented known defects during inspection. Purchase only for repair training labs, troubleshooting practice, or refurbishment projects.'}
            </p>
          </div>
        </div>
      )}

      {/* Main Split */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Gallery & Details */}
        <div className="space-y-6 lg:col-span-7">
          <div className="card overflow-hidden">
            <div className="relative aspect-[4/3] bg-slate-100">
              <img
                src={eq.images[activeImage] ?? eq.images[0]}
                alt={eq.name}
                className="h-full w-full object-cover"
              />
              <button
                onClick={() => toggleWishlist(eq.id)}
                className={`absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border bg-white shadow-md transition ${
                  isWished ? 'border-rose-200 text-rose-500' : 'border-slate-200 text-slate-600 hover:text-rose-500'
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart className={`h-5 w-5 ${isWished ? 'fill-current' : ''}`} />
              </button>
            </div>
            {eq.images.length > 1 && (
              <div className="flex gap-2 border-t border-slate-100 bg-slate-50 p-3">
                {eq.images.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`h-16 w-20 overflow-hidden rounded border-2 transition ${
                      i === activeImage ? 'border-electric-500' : 'border-slate-200 opacity-75 hover:opacity-100'
                    }`}
                  >
                    <img src={src} alt={`Thumb ${i + 1}`} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description */}
          <div className="card p-6">
            <h2 className="text-base font-bold text-navy-900">Equipment Overview</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{eq.description}</p>

            {/* Technical Specs Table */}
            <h3 className="mt-6 mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Technical Specifications
            </h3>
            <div className="overflow-hidden rounded-md border border-slate-200">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-slate-100">
                  {Object.entries(eq.specs).map(([k, v]) => (
                    <tr key={k} className="even:bg-slate-50/60">
                      <td className="w-2/5 px-4 py-2.5 text-xs font-semibold text-slate-600">{k}</td>
                      <td className="px-4 py-2.5 text-xs font-medium text-navy-900">{v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Accessories & Shipping */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-navy-900">
                  <PackageCheck className="h-4 w-4 text-tealaccent-600" /> Included Accessories
                </h4>
                <ul className="mt-2 space-y-1.5 text-xs text-slate-600">
                  {eq.accessories.map((a, i) => (
                    <li key={i} className="flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" /> {a}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-slate-200 bg-slate-50 p-4">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-navy-900">
                  <Truck className="h-4 w-4 text-electric-600" /> Shipping, Pickup &amp; Warranty
                </h4>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{eq.shippingInfo}</p>
                <p className="mt-2 border-t border-slate-200 pt-2 text-xs font-semibold text-navy-900">
                  Warranty: {eq.warranty}
                </p>
              </div>
            </div>
          </div>

          {/* Certification & Inspection Box */}
          <div className="card p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`flex h-11 w-11 items-center justify-center rounded-lg ${isCertified ? 'bg-tealaccent-50 text-tealaccent-700' : 'bg-amber-50 text-amber-700'}`}>
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-navy-900">CircularTech Certification &amp; Inspection</h3>
                  <p className="text-xs text-slate-500">
                    {gradeLabel(eq.conditionGrade)} • {eq.certificationStatus}
                  </p>
                </div>
              </div>
              {inspection && (
                <button onClick={() => setReportOpen(true)} className="btn-secondary py-2 px-3.5 text-xs">
                  <FileCheck2 className="h-4 w-4 text-electric-600" /> View Inspection Report
                </button>
              )}
            </div>
            {inspection && (
              <div className="mt-4 grid grid-cols-2 gap-3 rounded-md border border-slate-100 bg-slate-50 p-3.5 text-xs sm:grid-cols-4">
                <div>
                  <p className="text-slate-500">Visual</p>
                  <p className="font-bold text-navy-900">{inspection.visualInspection}</p>
                </div>
                <div>
                  <p className="text-slate-500">Power-On</p>
                  <p className="font-bold text-navy-900">{inspection.powerOnTest}</p>
                </div>
                <div>
                  <p className="text-slate-500">Functional</p>
                  <p className="font-bold text-navy-900">{inspection.functionalTesting}</p>
                </div>
                <div>
                  <p className="text-slate-500">Tested On</p>
                  <p className="font-bold text-navy-900">{formatDateIN(inspection.inspectionDate)}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right: Pricing & Action Panel */}
        <div className="space-y-5 lg:col-span-5">
          <div className="card p-6 sticky top-36 space-y-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`badge ${gradeBadgeClass(eq.conditionGrade)}`}>
                  Grade {eq.conditionGrade}
                </span>
                <span className={`badge ${certBadgeClass(eq.certificationStatus)}`}>
                  {eq.certificationStatus}
                </span>
              </div>
              <h1 className="mt-2.5 text-2xl font-bold leading-snug text-navy-900">{eq.name}</h1>
              <p className="mt-1 text-xs text-slate-500">
                {eq.manufacturer} • Model <span className="font-mono font-medium text-slate-700">{eq.model}</span> • SKU{' '}
                <span className="font-mono text-slate-700">{eq.sku}</span>
              </p>
            </div>

            {/* Availability Pill */}
            <div className="flex items-center justify-between rounded-md border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs">
              <span className="font-semibold text-slate-600">Warehouse Availability</span>
              <span className={`font-bold ${availableForSale.length > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                {availableForSale.length > 0
                  ? `${availableForSale.length} of ${units.length} unit(s) ready`
                  : units.some((u) => u.status === 'rented')
                  ? 'All units currently rented'
                  : 'Sold Out'}
              </span>
            </div>

            {/* Purchase vs Rental Pricing Clearly Separated */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  {isRecycling ? 'Parts / Recycling Lot' : 'Purchase Price'}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-navy-900 tabular-nums">
                  {eq.listingType === 'rent' ? 'Rent Only' : formatINR(eq.sellingPrice)}
                </p>
                <p className="mt-0.5 text-[11px] text-slate-500">Excl. {state.settings.gstRate}% demo GST</p>
              </div>

              <div className="rounded-lg border border-electric-200 bg-electric-50/60 p-4">
                <p className="text-[11px] font-bold uppercase tracking-wider text-electric-700">
                  Rental Rates (Demo)
                </p>
                {canRent ? (
                  <div className="mt-1 space-y-0.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-600">Daily</span>
                      <span className="font-bold text-navy-900 tabular-nums">{formatINR(eq.dailyRate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Weekly</span>
                      <span className="font-bold text-navy-900 tabular-nums">{formatINR(eq.weeklyRate)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-600">Monthly</span>
                      <span className="font-bold text-navy-900 tabular-nums">{formatINR(eq.monthlyRate)}</span>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-500">Not available for rental</p>
                )}
              </div>
            </div>

            {canRent && (
              <div className="flex items-start gap-2 rounded-md border border-tealaccent-200 bg-tealaccent-50 px-3.5 py-2.5 text-xs text-tealaccent-900">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-tealaccent-600" />
                <span>
                  <strong>Refundable Security Deposit: {formatINR(eq.securityDeposit)}</strong> — held separately and refunded after return condition check (simulated demo workflow).
                </span>
              </div>
            )}

            {/* Primary CTAs */}
            <div className="space-y-2.5">
              {eq.listingType !== 'rent' && (
                <div className="flex gap-2">
                  <button
                    onClick={handleBuyNow}
                    disabled={!canBuy}
                    className="btn-navy flex-1 py-3 text-sm"
                  >
                    BUY THIS EQUIPMENT
                  </button>
                  <button
                    onClick={() => addToCart(eq.id, 1)}
                    disabled={!canBuy}
                    className="btn-secondary px-4"
                    title="Add to cart"
                  >
                    <ShoppingCart className="h-4 w-4" />
                  </button>
                </div>
              )}

              {canRent && (
                <button
                  onClick={() => setRentPanelOpen((v) => !v)}
                  className="btn-primary w-full py-3 text-sm"
                >
                  <CalendarClock className="h-4 w-4" />
                  {rentPanelOpen ? 'HIDE RENTAL BOOKING FORM' : 'RENT THIS EQUIPMENT'}
                </button>
              )}
            </div>

            {/* Interactive Rental Booking Panel */}
            {rentPanelOpen && canRent && (
              <form
                onSubmit={handleRentalSubmit}
                className="space-y-4 rounded-lg border border-electric-200 bg-slate-50 p-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-navy-900">
                    Interactive Rental Booking
                  </h3>
                  <span className="rounded bg-blue-100 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                    DEMO PRICING
                  </span>
                </div>

                {/* Period Presets */}
                <div className="grid grid-cols-4 gap-1.5">
                  {(['daily', 'weekly', 'monthly', 'custom'] as RentalPeriodType[]).map((p) => (
                    <button
                      type="button"
                      key={p}
                      onClick={() => handlePeriodPreset(p)}
                      className={`rounded border px-2 py-1.5 text-xs font-semibold capitalize transition ${
                        periodType === p
                          ? 'border-electric-500 bg-electric-500 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Start Date</label>
                    <input
                      type="date"
                      value={startDate}
                      min={todayISO()}
                      onChange={(e) => handleStartChange(e.target.value)}
                      className="input"
                      required
                    />
                  </div>
                  <div>
                    <label className="label">End Date</label>
                    <input
                      type="date"
                      value={endDate}
                      min={addDays(startDate, 1)}
                      onChange={(e) => { setEndDate(e.target.value); setPeriodType('custom'); }}
                      className="input"
                      required
                    />
                  </div>
                </div>

                {/* Live Availability Check */}
                {durationDays > 0 && (
                  <div
                    className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium ${
                      availableUnitForDates
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-rose-200 bg-rose-50 text-rose-800'
                    }`}
                  >
                    {availableUnitForDates ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>
                          Unit <strong className="font-mono">{availableUnitForDates.unitId}</strong> available for {durationDays} day(s)!
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 shrink-0" />
                        <span>Overlap detected — no unit free for selected dates. Try shifting dates.</span>
                      </>
                    )}
                  </div>
                )}

                {/* Occupied Dates Calendar Preview */}
                {blockingRentals.length > 0 && (
                  <div className="rounded border border-slate-200 bg-white p-2.5 text-[11px]">
                    <p className="font-semibold text-slate-600 mb-1">Reserved / Active Windows:</p>
                    <div className="flex flex-wrap gap-1.5">
                      {blockingRentals.map((r) => (
                        <span key={r.id} className="rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-amber-800">
                          {formatDateIN(r.startDate)} → {formatDateIN(r.endDate)} ({r.unitId})
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label">Fulfillment</label>
                    <select
                      value={deliveryMode}
                      onChange={(e) => setDeliveryMode(e.target.value as 'delivery' | 'pickup')}
                      className="input"
                    >
                      <option value="delivery">Insured Delivery</option>
                      <option value="pickup">Sanand Hub Pickup</option>
                    </select>
                  </div>
                  <div>
                    <label className="label">Payment Mode</label>
                    <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="input">
                      <option value="Simulated UPI">Simulated UPI</option>
                      <option value="Simulated NetBanking">Simulated NetBanking</option>
                      <option value="Simulated Card">Simulated Card</option>
                    </select>
                  </div>
                </div>

                {deliveryMode === 'delivery' && (
                  <div>
                    <label className="label">Delivery Address</label>
                    <input
                      type="text"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="input"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="label">Lab / Project Purpose</label>
                  <input
                    type="text"
                    value={purpose}
                    onChange={(e) => setPurpose(e.target.value)}
                    placeholder="e.g. Final-year embedded DSP lab demo"
                    className="input"
                    required
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    checked={payNow}
                    onChange={(e) => setPayNow(e.target.checked)}
                    className="rounded accent-electric-500"
                  />
                  Authorize simulated payment now (No real money charged)
                </label>

                {/* Breakdown */}
                <div className="space-y-1.5 rounded-md border border-slate-200 bg-white p-3 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Rental Charge ({durationDays} days • {periodType})</span>
                    <span className="font-semibold text-navy-900 tabular-nums">{formatINR(rentalCharge)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Demo GST ({state.settings.gstRate}% on rental)</span>
                    <span className="font-semibold text-navy-900 tabular-nums">{formatINR(gstAmount)}</span>
                  </div>
                  <div className="flex justify-between text-tealaccent-700">
                    <span>Refundable Security Deposit</span>
                    <span className="font-semibold tabular-nums">{formatINR(eq.securityDeposit)}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-navy-900">
                    <span>Total Demo Payable</span>
                    <span className="tabular-nums">{formatINR(totalRentPayable)}</span>
                  </div>
                </div>

                {rentError && (
                  <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                    {rentError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!availableUnitForDates || durationDays <= 0}
                  className="btn-teal w-full py-2.5 text-sm"
                >
                  Submit Rental Request
                </button>
              </form>
            )}
          </div>
        </div>
      </div>

      {reportOpen && inspection && (
        <InspectionReportModal report={inspection} onClose={() => setReportOpen(false)} />
      )}
    </div>
  );
};
