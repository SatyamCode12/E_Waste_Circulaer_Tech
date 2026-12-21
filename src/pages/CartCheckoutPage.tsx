import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShoppingCart,
  Trash2,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  Printer,
  CreditCard,
  Info,
} from 'lucide-react';
import { useStore } from '../store/useStore';
import { formatDateTimeIN, formatINR } from '../utils/format';

interface CartCheckoutPageProps {
  mode: 'cart' | 'checkout';
}

export const CartCheckoutPage: React.FC<CartCheckoutPageProps> = ({ mode }) => {
  const { state, currentUser, updateCartQty, removeFromCart, placeOrder } = useStore();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState(currentUser?.name ?? 'Aarav Patel');
  const [customerEmail, setCustomerEmail] = useState(currentUser?.email ?? 'aarav.patel@ldce-demo.edu.in');
  const [customerPhone, setCustomerPhone] = useState(currentUser?.phone ?? '+91 97241 44510');
  const [organization, setOrganization] = useState(currentUser?.organization ?? 'L.D. College of Engineering (Demo)');
  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'pickup'>('delivery');
  const [shippingAddress, setShippingAddress] = useState(currentUser?.address ?? 'Navrangpura Campus, Ahmedabad');
  const [city, setCity] = useState(currentUser?.city ?? 'Ahmedabad');
  const [stateName, setStateName] = useState(currentUser?.state ?? 'Gujarat');
  const [paymentMethod, setPaymentMethod] = useState('Simulated UPI');
  const [error, setError] = useState('');
  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);

  const enrichedCart = state.cart
    .map((ci) => {
      const eq = state.equipment.find((e) => e.id === ci.equipmentId);
      if (!eq) return null;
      const stock = state.units.filter(
        (u) => u.equipmentId === eq.id && (u.status === 'available' || (eq.ewasteClass === 'recycling_only' && u.status === 'recycling'))
      ).length;
      return { ...ci, eq, stock };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const subtotal = enrichedCart.reduce((s, item) => s + item.eq.sellingPrice * item.quantity, 0);
  const gstAmount = Math.round((subtotal * state.settings.gstRate) / 100);
  const totalAmount = subtotal + gstAmount;

  const confirmedOrder = confirmedOrderId ? state.orders.find((o) => o.id === confirmedOrderId) : null;

  if (confirmedOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="card overflow-hidden">
          <div className="bg-navy-900 px-6 py-5 text-white flex items-center gap-3">
            <CheckCircle2 className="h-7 w-7 text-tealaccent-400 text-teal-400" />
            <div>
              <h1 className="text-lg font-bold">Order Confirmed (Simulated Payment)</h1>
              <p className="font-mono text-xs text-slate-300">
                Order ID: {confirmedOrder.id} • Payment ID: {confirmedOrder.paymentId}
              </p>
            </div>
          </div>
          <div className="space-y-4 p-6">
            <div className="rounded-md border border-blue-200 bg-blue-50 px-3 py-2 text-xs text-blue-800">
              <strong>DEMO NOTICE:</strong> No real money was collected. Inventory units have been marked as sold in the local demo store.
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <p className="text-slate-500">Customer</p>
                <p className="font-bold text-navy-900">{confirmedOrder.customerName}</p>
                <p className="text-slate-600">{confirmedOrder.organization}</p>
              </div>
              <div className="text-right">
                <p className="text-slate-500">Date</p>
                <p className="font-semibold text-navy-900">{formatDateTimeIN(confirmedOrder.createdAt)}</p>
                <p className="text-slate-600 capitalize">{confirmedOrder.deliveryMode}</p>
              </div>
            </div>
            <div className="divide-y divide-slate-100 rounded-md border border-slate-200">
              {confirmedOrder.items.map((item) => (
                <div key={item.equipmentId} className="flex items-center justify-between p-3 text-xs">
                  <div>
                    <p className="font-semibold text-navy-900">{item.name}</p>
                    <p className="font-mono text-[10px] text-slate-500">
                      Qty: {item.quantity} • Assigned Unit(s): {item.assignedUnitIds.join(', ')}
                    </p>
                  </div>
                  <span className="font-bold text-navy-900 tabular-nums">
                    {formatINR(item.unitPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="tabular-nums">{formatINR(confirmedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Demo GST ({confirmedOrder.gstRate}%)</span>
                <span className="tabular-nums">{formatINR(confirmedOrder.gstAmount)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-2 text-sm font-bold text-navy-900">
                <span>Total (Simulated Paid)</span>
                <span className="tabular-nums">{formatINR(confirmedOrder.totalAmount)}</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 pt-2 no-print">
              <button onClick={() => window.print()} className="btn-secondary text-xs">
                <Printer className="h-4 w-4" /> Print Receipt
              </button>
              <Link to="/account?tab=orders" className="btn-primary text-xs">
                Track in My Orders
              </Link>
              <Link to="/catalog" className="btn-navy text-xs">
                Continue Exploring
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (enrichedCart.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="card p-10">
          <ShoppingCart className="mx-auto h-10 w-10 text-slate-300" />
          <h1 className="mt-3 text-xl font-bold text-navy-900">Your cart is empty</h1>
          <p className="mt-1 text-xs text-slate-500">
            Browse certified semiconductor components, laboratory instruments, and reusable e-waste.
          </p>
          <Link to="/catalog" className="btn-primary mt-5 text-xs">
            Explore Marketplace <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = placeOrder({
      customerName,
      customerEmail,
      customerPhone,
      organization,
      deliveryMode,
      shippingAddress: deliveryMode === 'pickup' ? 'Sanand Recovery Hub Pickup Counter' : shippingAddress,
      city,
      state: stateName,
      paymentMethod,
    });
    if (!res.ok) {
      setError(res.error || 'Checkout failed.');
      return;
    }
    setConfirmedOrderId(res.orderId!);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-electric-600">
          {mode === 'cart' ? 'Shopping Cart' : 'Simulated Checkout'}
        </p>
        <h1 className="mt-0.5 text-2xl font-bold text-navy-900">
          {mode === 'cart' ? `Review Your Cart (${enrichedCart.length} item${enrichedCart.length > 1 ? 's' : ''})` : 'Complete Purchase Order'}
        </h1>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          {mode === 'cart' ? (
            <div className="card divide-y divide-slate-100">
              {enrichedCart.map(({ eq, quantity, stock }) => (
                <div key={eq.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center">
                  <img
                    src={eq.images[0]}
                    alt={eq.name}
                    className="h-20 w-24 shrink-0 rounded-md border border-slate-200 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <Link to={`/equipment/${eq.id}`} className="text-sm font-bold text-navy-900 hover:text-electric-600">
                      {eq.name}
                    </Link>
                    <p className="text-xs text-slate-500 font-mono">
                      {eq.sku} • Grade {eq.conditionGrade} • {eq.certificationStatus}
                    </p>
                    <p className="mt-1 text-sm font-bold text-navy-900 tabular-nums">
                      {formatINR(eq.sellingPrice)} <span className="text-xs font-normal text-slate-500">each</span>
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="flex items-center rounded border border-slate-300">
                      <button
                        onClick={() => updateCartQty(eq.id, quantity - 1)}
                        className="px-2.5 py-1 text-sm font-bold hover:bg-slate-100"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-xs font-semibold tabular-nums">{quantity}</span>
                      <button
                        onClick={() => updateCartQty(eq.id, Math.min(stock, quantity + 1))}
                        className="px-2.5 py-1 text-sm font-bold hover:bg-slate-100"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(eq.id)}
                      className="rounded p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckout} className="card space-y-5 p-6">
              <div className="flex items-start gap-2 rounded-md border border-blue-200 bg-blue-50 p-3 text-xs text-blue-800">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <strong>Simulated Payment Processing:</strong> This demo does NOT charge real cards or connect to a live payment gateway. No real credentials are needed.
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Full Name *</label>
                  <input className="input" value={customerName} onChange={(e) => setCustomerName(e.target.value)} required />
                </div>
                <div>
                  <label className="label">Institution / Organization *</label>
                  <input className="input" value={organization} onChange={(e) => setOrganization(e.target.value)} required />
                </div>
                <div>
                  <label className="label">Email *</label>
                  <input type="email" className="input" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} required />
                </div>
                <div>
                  <label className="label">Phone *</label>
                  <input className="input" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} required />
                </div>
              </div>

              <div>
                <label className="label">Fulfillment Method</label>
                <div className="grid grid-cols-2 gap-3">
                  {(['delivery', 'pickup'] as const).map((m) => (
                    <button
                      type="button"
                      key={m}
                      onClick={() => setDeliveryMode(m)}
                      className={`rounded-md border p-3 text-left text-xs transition ${
                        deliveryMode === m
                          ? 'border-electric-500 bg-electric-50 text-navy-900'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      <p className="font-bold capitalize">{m === 'delivery' ? 'Insured Courier Delivery' : 'Sanand Hub Pickup'}</p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {m === 'delivery' ? '24–48 hrs across Gujarat' : 'Plot 42, Sanand GIDC, Ahmedabad'}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {deliveryMode === 'delivery' && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="sm:col-span-3">
                    <label className="label">Shipping Address *</label>
                    <input className="input" value={shippingAddress} onChange={(e) => setShippingAddress(e.target.value)} required />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">City *</label>
                    <input className="input" value={city} onChange={(e) => setCity(e.target.value)} required />
                  </div>
                  <div>
                    <label className="label">State *</label>
                    <input className="input" value={stateName} onChange={(e) => setStateName(e.target.value)} required />
                  </div>
                </div>
              )}

              <div>
                <label className="label flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5" /> Simulated Payment Method
                </label>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {['Simulated UPI', 'Simulated NetBanking', 'Simulated Card', 'Institutional PO (Demo)'].map((pm) => (
                    <button
                      type="button"
                      key={pm}
                      onClick={() => setPaymentMethod(pm)}
                      className={`rounded-md border px-2.5 py-2 text-xs font-semibold transition ${
                        paymentMethod === pm
                          ? 'border-tealaccent-500 bg-tealaccent-50 text-tealaccent-800'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {pm.replace('Simulated ', '')}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <p className="rounded border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">{error}</p>
              )}
            </form>
          )}
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="card sticky top-36 space-y-4 p-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-navy-900">Order Summary</h2>
            <div className="space-y-2 border-b border-slate-100 pb-3 text-xs">
              {enrichedCart.map(({ eq, quantity }) => (
                <div key={eq.id} className="flex justify-between gap-2">
                  <span className="truncate text-slate-600">
                    {quantity}× {eq.name}
                  </span>
                  <span className="font-semibold text-navy-900 tabular-nums">
                    {formatINR(eq.sellingPrice * quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-600">Subtotal</span>
                <span className="font-semibold tabular-nums">{formatINR(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Applicable Demo GST ({state.settings.gstRate}%)</span>
                <span className="font-semibold tabular-nums">{formatINR(gstAmount)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Shipping</span>
                <span className="font-semibold text-emerald-700">Free (Demo)</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-navy-900">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatINR(totalAmount)}</span>
              </div>
            </div>

            {mode === 'cart' ? (
              <button onClick={() => navigate('/checkout')} className="btn-primary w-full py-3 text-sm">
                Proceed to Simulated Checkout <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button type="submit" form="checkout-form" className="btn-teal w-full py-3 text-sm">
                Confirm Order &amp; Simulate Payment
              </button>
            )}

            <div className="flex items-center gap-2 text-[11px] text-slate-500">
              <ShieldCheck className="h-4 w-4 shrink-0 text-tealaccent-600" />
              <span>Demo transaction updates live inventory, orders, revenue &amp; payment ledger.</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
