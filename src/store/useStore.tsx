import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  AppNotification,
  AppSettings,
  AppState,
  Acquisition,
  AcquisitionStatus,
  ConditionGrade,
  CertificationStatus,
  Equipment,
  EquipmentCategory,
  EquipmentUnit,
  InspectionRecord,
  Order,
  OrderStatus,
  PaymentRecord,
  RentalBooking,
  RentalPeriodType,
  RentalStatus,
  SupportRequest,
  UnitStatus,
  User,
} from '../types';
import { INITIAL_STATE } from '../data/seedData';
import { assetUrl } from '../utils/assets';
import {
  calculateRentalCharge,
  daysBetween,
  findAvailableUnit,
  generateId,
  todayISO,
} from '../utils/format';

const STORAGE_KEY = 'circulartech_demo_state_v1';

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

interface StoreContextValue {
  state: AppState;
  currentUser: User | null;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (type: ToastMessage['type'], title: string, message?: string) => void;

  // Auth / Role switching
  loginAsUser: (userId: string) => void;
  loginByEmail: (email: string) => { ok: boolean; error?: string };
  logout: () => void;

  // Cart & Wishlist
  addToCart: (equipmentId: string, qty?: number) => void;
  updateCartQty: (equipmentId: string, qty: number) => void;
  removeFromCart: (equipmentId: string) => void;
  clearCart: () => void;
  toggleWishlist: (equipmentId: string) => void;

  // Orders & Simulated Checkout
  placeOrder: (params: {
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    organization: string;
    deliveryMode: 'delivery' | 'pickup';
    shippingAddress: string;
    city: string;
    state: string;
    paymentMethod: string;
  }) => { ok: boolean; orderId?: string; error?: string };
  updateOrderStatus: (orderId: string, status: OrderStatus, note?: string) => void;

  // Rentals & Returns
  requestRental: (params: {
    equipmentId: string;
    periodType: RentalPeriodType;
    startDate: string;
    endDate: string;
    deliveryMode: 'delivery' | 'pickup';
    deliveryAddress: string;
    purpose: string;
    simulatePaymentNow?: boolean;
    paymentMethod?: string;
  }) => { ok: boolean; rentalId?: string; error?: string };
  updateRentalStatus: (rentalId: string, status: RentalStatus, note?: string) => void;
  requestRentalExtension: (rentalId: string, requestedEndDate: string, reason: string) => { ok: boolean; error?: string };
  decideExtension: (rentalId: string, approve: boolean) => void;
  processRentalReturn: (params: {
    rentalId: string;
    returnCondition: string;
    conditionGradeAfter: ConditionGrade;
    damageNotes: string;
    damageFee: number;
    lateDays: number;
    lateFee: number;
    inspectedBy: string;
    refundNow: boolean;
  }) => { ok: boolean; error?: string };

  // Acquisitions (Supplier + Admin)
  submitAcquisition: (params: {
    companyName: string;
    contactPerson: string;
    email: string;
    phone: string;
    companyAddress: string;
    city: string;
    state: string;
    equipmentCategory: EquipmentCategory;
    equipmentName: string;
    manufacturer: string;
    model: string;
    quantity: number;
    yearOfPurchase: number;
    currentCondition: string;
    originalPurchasePrice?: number;
    expectedSellingPrice: number;
    description: string;
    specs: string;
    pickupLocation: string;
    photos: string[];
    documents: { id: string; name: string; type: string; sizeLabel: string; dataUrl?: string }[];
  }) => string;
  updateAcquisition: (
    id: string,
    patch: Partial<Acquisition>,
    timelineEntry?: { status: string; note: string }
  ) => void;
  completeAcquisitionToInventory: (params: {
    acquisitionId: string;
    acquiredPrice: number;
    transportCost: number;
    pickupDate: string;
    warehouseReceiptNo: string;
    warehouseLocation: string;
  }) => { ok: boolean; equipmentId?: string; error?: string };

  // Inspections & Certification
  saveInspection: (
    record: Omit<InspectionRecord, 'id' | 'reportGeneratedAt'> & { id?: string }
  ) => string;

  // Inventory & Product Listings
  upsertEquipment: (eq: Partial<Equipment> & { id?: string }, initialUnitsCount?: number) => { ok: boolean; id?: string; error?: string };
  deleteEquipmentListing: (equipmentId: string) => { ok: boolean; error?: string };
  updateUnitStatus: (unitId: string, status: UnitStatus, location?: string) => void;
  addUnit: (equipmentId: string, serialNumber: string, warehouseLocation: string) => void;

  // Support & Notifications
  createSupportRequest: (params: {
    subject: string;
    category: SupportRequest['category'];
    message: string;
  }) => void;
  replySupportRequest: (id: string, reply: string, status: SupportRequest['status']) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Settings & Data Management
  updateSettings: (patch: Partial<AppSettings>) => void;
  resetDemoData: () => void;
  importStateJson: (jsonStr: string) => { ok: boolean; error?: string };
}

const StoreContext = createContext<StoreContextValue | null>(null);

function normalizeLegacyAssetUrl(url: string): string {
  return url.startsWith('/images/') ? assetUrl(url) : url;
}

function normalizeStateAssetUrls(state: AppState): AppState {
  return {
    ...state,
    equipment: state.equipment.map((eq) => ({
      ...eq,
      images: eq.images.map(normalizeLegacyAssetUrl),
    })),
    acquisitions: Array.isArray(state.acquisitions)
      ? state.acquisitions.map((acq) => ({
          ...acq,
          photos: acq.photos.map(normalizeLegacyAssetUrl),
        }))
      : state.acquisitions,
    inspections: Array.isArray(state.inspections)
      ? state.inspections.map((ins) => ({
          ...ins,
          photos: ins.photos.map(normalizeLegacyAssetUrl),
        }))
      : state.inspections,
    orders: Array.isArray(state.orders)
      ? state.orders.map((ord) => ({
          ...ord,
          items: ord.items.map((item) => ({
            ...item,
            image: normalizeLegacyAssetUrl(item.image),
          })),
        }))
      : state.orders,
    rentals: Array.isArray(state.rentals)
      ? state.rentals.map((ren) => ({
          ...ren,
          equipmentImage: normalizeLegacyAssetUrl(ren.equipmentImage),
        }))
      : state.rentals,
  };
}

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_STATE;
    const parsed = JSON.parse(raw) as AppState;
    if (!parsed || !Array.isArray(parsed.equipment) || !Array.isArray(parsed.users)) {
      return INITIAL_STATE;
    }
    return normalizeStateAssetUrls(parsed);
  } catch {
    return INITIAL_STATE;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota fallback — keep running in memory
    }
  }, [state]);

  const pushToast = useCallback((type: ToastMessage['type'], title: string, message?: string) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const currentUser = state.users.find((u) => u.id === state.currentUserId) ?? null;

  const makeNotification = (
    recipientRole: AppNotification['recipientRole'],
    title: string,
    message: string,
    link?: string,
    recipientUserId?: string
  ): AppNotification => ({
    id: generateId('NTF'),
    recipientRole,
    recipientUserId,
    title,
    message,
    link,
    read: false,
    createdAt: new Date().toISOString(),
  });

  // --- Auth ---
  const loginAsUser = useCallback(
    (userId: string) => {
      const user = state.users.find((u) => u.id === userId);
      if (!user) return;
      setState((prev) => ({ ...prev, currentUserId: userId }));
      pushToast('success', `Signed in as ${user.name}`, `Role: ${user.role.toUpperCase()} (Demo Mode)`);
    },
    [state.users, pushToast]
  );

  const loginByEmail = useCallback(
    (email: string) => {
      const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!found) {
        return { ok: false, error: 'No demo account matched that email. Use one of the listed demo credentials.' };
      }
      setState((prev) => ({ ...prev, currentUserId: found.id }));
      pushToast('success', `Welcome back, ${found.name}`, `Role: ${found.role.toUpperCase()} (Demo Mode)`);
      return { ok: true };
    },
    [state.users, pushToast]
  );

  const logout = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    pushToast('info', 'Signed out of demo session');
  }, [pushToast]);

  // --- Cart & Wishlist ---
  const addToCart = useCallback(
    (equipmentId: string, qty = 1) => {
      const eq = state.equipment.find((e) => e.id === equipmentId);
      if (!eq) return;
      const avail = state.units.filter((u) => u.equipmentId === equipmentId && (u.status === 'available' || (eq.ewasteClass === 'recycling_only' && u.status === 'recycling'))).length;
      if (avail <= 0) {
        pushToast('error', 'Currently out of stock', 'No purchasable inventory unit is available right now.');
        return;
      }
      setState((prev) => {
        const existing = prev.cart.find((c) => c.equipmentId === equipmentId);
        const nextQty = Math.min(avail, (existing?.quantity ?? 0) + qty);
        const nextCart = existing
          ? prev.cart.map((c) => (c.equipmentId === equipmentId ? { ...c, quantity: nextQty } : c))
          : [...prev.cart, { equipmentId, quantity: Math.min(avail, qty) }];
        return { ...prev, cart: nextCart };
      });
      pushToast('success', 'Added to cart', eq.name);
    },
    [state.equipment, state.units, pushToast]
  );

  const updateCartQty = useCallback((equipmentId: string, qty: number) => {
    setState((prev) => ({
      ...prev,
      cart:
        qty <= 0
          ? prev.cart.filter((c) => c.equipmentId !== equipmentId)
          : prev.cart.map((c) => (c.equipmentId === equipmentId ? { ...c, quantity: qty } : c)),
    }));
  }, []);

  const removeFromCart = useCallback((equipmentId: string) => {
    setState((prev) => ({ ...prev, cart: prev.cart.filter((c) => c.equipmentId !== equipmentId) }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const toggleWishlist = useCallback(
    (equipmentId: string) => {
      setState((prev) => {
        const exists = prev.wishlist.includes(equipmentId);
        return {
          ...prev,
          wishlist: exists ? prev.wishlist.filter((id) => id !== equipmentId) : [...prev.wishlist, equipmentId],
        };
      });
      const exists = state.wishlist.includes(equipmentId);
      pushToast('info', exists ? 'Removed from wishlist' : 'Saved to wishlist');
    },
    [state.wishlist, pushToast]
  );

  // --- Orders ---
  const placeOrder = useCallback(
    (params: {
      customerName: string;
      customerEmail: string;
      customerPhone: string;
      organization: string;
      deliveryMode: 'delivery' | 'pickup';
      shippingAddress: string;
      city: string;
      state: string;
      paymentMethod: string;
    }) => {
      if (state.cart.length === 0) {
        return { ok: false, error: 'Your cart is empty.' };
      }
      const orderId = generateId('ORD');
      const paymentId = generateId('PAY');
      const assignedUnitsToMark: string[] = [];
      const orderItems: Order['items'] = [];
      let subtotal = 0;

      for (const ci of state.cart) {
        const eq = state.equipment.find((e) => e.id === ci.equipmentId);
        if (!eq) continue;
        const availableUnits = state.units.filter(
          (u) =>
            u.equipmentId === eq.id &&
            !assignedUnitsToMark.includes(u.unitId) &&
            (u.status === 'available' || (eq.ewasteClass === 'recycling_only' && u.status === 'recycling'))
        );
        if (availableUnits.length < ci.quantity) {
          return {
            ok: false,
            error: `Only ${availableUnits.length} unit(s) of "${eq.name}" are currently available.`,
          };
        }
        const picked = availableUnits.slice(0, ci.quantity).map((u) => u.unitId);
        assignedUnitsToMark.push(...picked);
        orderItems.push({
          equipmentId: eq.id,
          name: eq.name,
          sku: eq.sku,
          image: eq.images[0],
          quantity: ci.quantity,
          unitPrice: eq.sellingPrice,
          assignedUnitIds: picked,
        });
        subtotal += eq.sellingPrice * ci.quantity;
      }

      const gstRate = state.settings.gstRate;
      const gstAmount = Math.round((subtotal * gstRate) / 100);
      const totalAmount = subtotal + gstAmount;
      const now = new Date().toISOString();
      const custId = state.currentUserId ?? 'usr-cust-1';

      const newOrder: Order = {
        id: orderId,
        customerId: custId,
        customerName: params.customerName,
        customerEmail: params.customerEmail,
        customerPhone: params.customerPhone,
        organization: params.organization,
        items: orderItems,
        deliveryMode: params.deliveryMode,
        shippingAddress: params.shippingAddress,
        city: params.city,
        state: params.state,
        subtotal,
        gstRate,
        gstAmount,
        totalAmount,
        paymentStatus: 'Simulated Paid',
        paymentMethod: params.paymentMethod,
        paymentId,
        orderStatus: 'Confirmed',
        createdAt: now,
        timeline: [
          {
            status: 'Confirmed',
            date: now,
            note: `Simulated ${params.paymentMethod} payment recorded (Demo — no real money charged).`,
            actor: params.customerName,
          },
        ],
      };

      const newPayment: PaymentRecord = {
        id: paymentId,
        userId: custId,
        userName: params.customerName,
        referenceId: orderId,
        type: 'purchase',
        amount: totalAmount,
        method: params.paymentMethod,
        status: 'Simulated Paid',
        createdAt: now,
        note: `Purchase order ${orderId} incl. ${gstRate}% demo GST`,
      };

      setState((prev) => ({
        ...prev,
        orders: [newOrder, ...prev.orders],
        payments: [newPayment, ...prev.payments],
        cart: [],
        units: prev.units.map((u) =>
          assignedUnitsToMark.includes(u.unitId)
            ? { ...u, status: 'sold', warehouseLocation: `Sold (${orderId})` }
            : u
        ),
        monthlyMetrics: prev.monthlyMetrics.map((m, idx) =>
          idx === prev.monthlyMetrics.length - 1
            ? { ...m, salesRevenue: m.salesRevenue + subtotal }
            : m
        ),
        notifications: [
          makeNotification('admin', 'New Purchase Order', `${params.customerName} placed ${orderId} (₹${totalAmount.toLocaleString('en-IN')}).`, '/admin?tab=orders'),
          makeNotification('customer', 'Order Confirmed', `Order ${orderId} confirmed (Simulated Payment).`, '/account?tab=orders', custId),
          ...prev.notifications,
        ],
      }));

      pushToast('success', `Order ${orderId} confirmed!`, 'Simulated payment recorded — inventory updated.');
      return { ok: true, orderId };
    },
    [state, pushToast]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, note?: string) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const ord = prev.orders.find((o) => o.id === orderId);
        if (!ord) return prev;
        return {
          ...prev,
          orders: prev.orders.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  orderStatus: status,
                  timeline: [...o.timeline, { status, date: now, note: note ?? `Status updated to ${status}.`, actor: 'Admin' }],
                }
              : o
          ),
          notifications: [
            makeNotification('customer', `Order ${orderId}: ${status}`, note ?? `Your order status changed to ${status}.`, '/account?tab=orders', ord.customerId),
            ...prev.notifications,
          ],
        };
      });
      pushToast('success', `Order ${orderId} updated to ${status}`);
    },
    [pushToast]
  );

  // --- Rentals ---
  const requestRental = useCallback(
    (params: {
      equipmentId: string;
      periodType: RentalPeriodType;
      startDate: string;
      endDate: string;
      deliveryMode: 'delivery' | 'pickup';
      deliveryAddress: string;
      purpose: string;
      simulatePaymentNow?: boolean;
      paymentMethod?: string;
    }) => {
      const eq = state.equipment.find((e) => e.id === params.equipmentId);
      if (!eq) return { ok: false, error: 'Equipment not found.' };
      if (eq.listingType !== 'rent' && eq.listingType !== 'both') {
        return { ok: false, error: 'This item is not available for rental.' };
      }
      if (eq.certificationStatus !== 'Tested and Certified') {
        return { ok: false, error: 'Only certified working equipment can be rented.' };
      }
      const duration = daysBetween(params.startDate, params.endDate);
      if (duration <= 0) {
        return { ok: false, error: 'End date must be after the start date.' };
      }
      const availUnit = findAvailableUnit(eq.id, params.startDate, params.endDate, state.units, state.rentals);
      if (!availUnit) {
        return {
          ok: false,
          error: 'No inventory unit is available for those dates (overlapping confirmed booking detected). Please pick different dates.',
        };
      }

      const rentalCharge = calculateRentalCharge(eq, params.periodType, duration);
      const gstAmount = Math.round((rentalCharge * state.settings.gstRate) / 100);
      const securityDeposit = eq.securityDeposit;
      const totalPayable = rentalCharge + gstAmount + securityDeposit;
      const rentalId = generateId('RNT');
      const now = new Date().toISOString();
      const user = state.users.find((u) => u.id === state.currentUserId) ?? state.users.find((u) => u.role === 'customer')!;
      const paymentId = params.simulatePaymentNow ? generateId('PAY') : undefined;

      const booking: RentalBooking = {
        id: rentalId,
        customerId: user.id,
        customerName: user.name,
        customerEmail: user.email,
        organization: user.organization,
        equipmentId: eq.id,
        equipmentName: eq.name,
        equipmentImage: eq.images[0],
        unitId: availUnit.unitId,
        periodType: params.periodType,
        startDate: params.startDate,
        endDate: params.endDate,
        durationDays: duration,
        rentalCharge,
        gstAmount,
        securityDeposit,
        totalPayable,
        paymentStatus: params.simulatePaymentNow ? 'Simulated Paid' : 'Pending',
        paymentMethod: params.paymentMethod,
        paymentId,
        status: 'Pending Approval',
        deliveryMode: params.deliveryMode,
        deliveryAddress: params.deliveryAddress,
        purpose: params.purpose,
        createdAt: now,
        timeline: [
          {
            status: 'Pending Approval',
            date: now,
            note: params.simulatePaymentNow
              ? `Rental request submitted with simulated ${params.paymentMethod ?? 'UPI'} authorization.`
              : 'Rental request submitted — awaiting admin approval.',
            actor: user.name,
          },
        ],
      };

      const paymentsToAdd: PaymentRecord[] = paymentId
        ? [
            {
              id: paymentId,
              userId: user.id,
              userName: user.name,
              referenceId: rentalId,
              type: 'rental',
              amount: totalPayable,
              method: params.paymentMethod ?? 'Simulated UPI',
              status: 'Simulated Paid',
              createdAt: now,
              note: `Rental booking ${rentalId} (${duration}d) + refundable deposit`,
            },
          ]
        : [];

      setState((prev) => ({
        ...prev,
        rentals: [booking, ...prev.rentals],
        payments: [...paymentsToAdd, ...prev.payments],
        notifications: [
          makeNotification('admin', 'New Rental Request', `${user.name} requested ${eq.name} (${rentalId}) for ${duration} day(s).`, '/admin?tab=rentals'),
          makeNotification('customer', 'Rental Request Submitted', `Booking ${rentalId} is awaiting admin confirmation.`, '/account?tab=rentals', user.id),
          ...prev.notifications,
        ],
      }));

      pushToast('success', `Rental request ${rentalId} submitted!`, 'Awaiting admin approval in dashboard.');
      return { ok: true, rentalId };
    },
    [state, pushToast]
  );

  const updateRentalStatus = useCallback(
    (rentalId: string, status: RentalStatus, note?: string) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const rental = prev.rentals.find((r) => r.id === rentalId);
        if (!rental) return prev;

        // Overlap check before confirming
        if (status === 'Confirmed') {
          const unit = findAvailableUnit(
            rental.equipmentId,
            rental.startDate,
            rental.endDate,
            prev.units,
            prev.rentals,
            rental.id
          );
          if (!unit) {
            pushToast('error', 'Cannot confirm — date overlap', 'Another confirmed booking occupies this unit for those dates.');
            return prev;
          }
        }

        let unitStatusUpdate: UnitStatus | null = null;
        if (status === 'Confirmed' || status === 'Ready for Pickup') unitStatusUpdate = 'reserved';
        if (status === 'Dispatched' || status === 'Active') unitStatusUpdate = 'rented';
        if (status === 'Rejected') unitStatusUpdate = 'available';

        const shouldAutoPay = status === 'Confirmed' && rental.paymentStatus === 'Pending';
        const payId = shouldAutoPay ? generateId('PAY') : rental.paymentId;

        const addedPayments: PaymentRecord[] = shouldAutoPay
          ? [
              {
                id: payId!,
                userId: rental.customerId,
                userName: rental.customerName,
                referenceId: rental.id,
                type: 'rental',
                amount: rental.totalPayable,
                method: 'Simulated NetBanking',
                status: 'Simulated Paid',
                createdAt: now,
                note: `Rental confirmation ${rental.id} + refundable deposit`,
              },
            ]
          : [];

        return {
          ...prev,
          rentals: prev.rentals.map((r) =>
            r.id === rentalId
              ? {
                  ...r,
                  status,
                  paymentStatus: shouldAutoPay ? 'Simulated Paid' : r.paymentStatus,
                  paymentId: payId,
                  timeline: [
                    ...r.timeline,
                    {
                      status,
                      date: now,
                      note: note ?? (shouldAutoPay ? 'Approved by admin; simulated payment confirmed.' : `Status updated to ${status}.`),
                      actor: 'Admin',
                    },
                  ],
                }
              : r
          ),
          units: unitStatusUpdate
            ? prev.units.map((u) =>
                u.unitId === rental.unitId
                  ? {
                      ...u,
                      status: unitStatusUpdate!,
                      warehouseLocation:
                        unitStatusUpdate === 'rented'
                          ? `With Customer (${rental.id})`
                          : unitStatusUpdate === 'reserved'
                          ? `Dispatch Hold (${rental.id})`
                          : 'Sanand Recovery Hub',
                    }
                  : u
              )
            : prev.units,
          equipment:
            status === 'Confirmed' && rental.status === 'Pending Approval'
              ? prev.equipment.map((eq) =>
                  eq.id === rental.equipmentId
                    ? { ...eq, rentalRevenueToDate: eq.rentalRevenueToDate + rental.rentalCharge }
                    : eq
                )
              : prev.equipment,
          monthlyMetrics:
            status === 'Confirmed' && rental.status === 'Pending Approval'
              ? prev.monthlyMetrics.map((m, idx) =>
                  idx === prev.monthlyMetrics.length - 1
                    ? { ...m, rentalRevenue: m.rentalRevenue + rental.rentalCharge }
                    : m
                )
              : prev.monthlyMetrics,
          payments: [...addedPayments, ...prev.payments],
          notifications: [
            makeNotification('customer', `Rental ${rentalId}: ${status}`, note ?? `Your rental booking is now ${status}.`, '/account?tab=rentals', rental.customerId),
            ...prev.notifications,
          ],
        };
      });
      pushToast('success', `Rental ${rentalId} → ${status}`);
    },
    [pushToast]
  );

  const requestRentalExtension = useCallback(
    (rentalId: string, requestedEndDate: string, reason: string) => {
      const rental = state.rentals.find((r) => r.id === rentalId);
      if (!rental) return { ok: false, error: 'Booking not found.' };
      if (requestedEndDate <= rental.endDate) {
        return { ok: false, error: 'New return date must be after the current return date.' };
      }
      const eq = state.equipment.find((e) => e.id === rental.equipmentId);
      const extraDays = daysBetween(rental.endDate, requestedEndDate);
      const additionalCharge = eq ? extraDays * (eq.customRatePerDay || eq.dailyRate) : extraDays * 300;
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        rentals: prev.rentals.map((r) =>
          r.id === rentalId
            ? {
                ...r,
                status: 'Extension Requested',
                extensionRequest: {
                  requestedEndDate,
                  additionalCharge,
                  reason,
                  status: 'Pending',
                },
                timeline: [
                  ...r.timeline,
                  { status: 'Extension Requested', date: now, note: `Requested extension to ${requestedEndDate} (+${extraDays} days).`, actor: r.customerName },
                ],
              }
            : r
        ),
        notifications: [
          makeNotification('admin', 'Rental Extension Requested', `${rental.customerName} requested extension on ${rentalId} to ${requestedEndDate}.`, '/admin?tab=rentals'),
          ...prev.notifications,
        ],
      }));
      pushToast('success', 'Extension request sent to admin');
      return { ok: true };
    },
    [state.rentals, state.equipment, pushToast]
  );

  const decideExtension = useCallback(
    (rentalId: string, approve: boolean) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const rental = prev.rentals.find((r) => r.id === rentalId);
        if (!rental || !rental.extensionRequest) return prev;
        const ext = rental.extensionRequest;
        return {
          ...prev,
          rentals: prev.rentals.map((r) =>
            r.id === rentalId
              ? {
                  ...r,
                  status: 'Active',
                  endDate: approve ? ext.requestedEndDate : r.endDate,
                  durationDays: approve ? daysBetween(r.startDate, ext.requestedEndDate) : r.durationDays,
                  rentalCharge: approve ? r.rentalCharge + ext.additionalCharge : r.rentalCharge,
                  extensionRequest: { ...ext, status: approve ? 'Approved' : 'Rejected' },
                  timeline: [
                    ...r.timeline,
                    {
                      status: approve ? 'Extension Approved' : 'Extension Rejected',
                      date: now,
                      note: approve ? `Extended return date to ${ext.requestedEndDate}.` : 'Original return date retained.',
                      actor: 'Admin',
                    },
                  ],
                }
              : r
          ),
          notifications: [
            makeNotification('customer', approve ? 'Extension Approved' : 'Extension Declined', `${rentalId} extension request was ${approve ? 'approved' : 'declined'}.`, '/account?tab=rentals', rental.customerId),
            ...prev.notifications,
          ],
        };
      });
      pushToast('info', approve ? 'Extension approved' : 'Extension rejected');
    },
    [pushToast]
  );

  const processRentalReturn = useCallback(
    (params: {
      rentalId: string;
      returnCondition: string;
      conditionGradeAfter: ConditionGrade;
      damageNotes: string;
      damageFee: number;
      lateDays: number;
      lateFee: number;
      inspectedBy: string;
      refundNow: boolean;
    }) => {
      const rental = state.rentals.find((r) => r.id === params.rentalId);
      if (!rental) return { ok: false, error: 'Rental not found.' };
      const depositRefunded = Math.max(0, rental.securityDeposit - params.damageFee - params.lateFee);
      const refundPayId = params.refundNow ? generateId('PAY') : undefined;
      const now = new Date().toISOString();

      const addedPayments: PaymentRecord[] = params.refundNow
        ? [
            {
              id: refundPayId!,
              userId: rental.customerId,
              userName: rental.customerName,
              referenceId: rental.id,
              type: 'deposit_refund',
              amount: depositRefunded,
              method: 'Simulated Refund',
              status: 'Refunded (Simulated)',
              createdAt: now,
              note: `Deposit refund (₹${rental.securityDeposit} - ₹${params.damageFee} dmg - ₹${params.lateFee} late fee)`,
            },
          ]
        : [];

      setState((prev) => ({
        ...prev,
        rentals: prev.rentals.map((r) =>
          r.id === params.rentalId
            ? {
                ...r,
                status: params.refundNow ? 'Closed' : 'Returned',
                returnRecord: {
                  returnedAt: now,
                  returnCondition: params.returnCondition,
                  conditionGradeAfter: params.conditionGradeAfter,
                  damageNotes: params.damageNotes,
                  damageFee: params.damageFee,
                  lateDays: params.lateDays,
                  lateFee: params.lateFee,
                  depositRefunded,
                  refundStatus: params.refundNow ? 'Refunded (Simulated)' : 'Pending',
                  refundPaymentId: refundPayId,
                  inspectedBy: params.inspectedBy,
                },
                timeline: [
                  ...r.timeline,
                  {
                    status: params.refundNow ? 'Closed' : 'Returned',
                    date: now,
                    note: `Equipment returned (Grade ${params.conditionGradeAfter}). Deposit refund: ₹${depositRefunded.toLocaleString('en-IN')}.`,
                    actor: params.inspectedBy,
                  },
                ],
              }
            : r
        ),
        units: prev.units.map((u) =>
          u.unitId === rental.unitId
            ? {
                ...u,
                status: params.conditionGradeAfter === 'D' ? 'under_maintenance' : 'available',
                warehouseLocation:
                  params.conditionGradeAfter === 'D' ? 'Service Bench (Post-Rental Damage)' : 'Sanand Recovery Hub',
              }
            : u
        ),
        payments: [...addedPayments, ...prev.payments],
        notifications: [
          makeNotification(
            'customer',
            `Return Processed: ${rental.id}`,
            `Return inspected. Refundable deposit ₹${depositRefunded.toLocaleString('en-IN')} ${params.refundNow ? 'refunded (Simulated)' : 'pending payout'}.`,
            '/account?tab=rentals',
            rental.customerId
          ),
          ...prev.notifications,
        ],
      }));

      pushToast('success', `Return processed for ${params.rentalId}`, `Deposit refund: ₹${depositRefunded.toLocaleString('en-IN')}`);
      return { ok: true };
    },
    [state.rentals, pushToast]
  );

  // --- Acquisitions ---
  const submitAcquisition = useCallback(
    (params: Parameters<StoreContextValue['submitAcquisition']>[0]) => {
      const id = generateId('ACQ');
      const now = new Date().toISOString();
      const matchedSupplier = state.suppliers.find(
        (s) => s.email.toLowerCase() === params.email.toLowerCase() || s.name.toLowerCase() === params.companyName.toLowerCase()
      );
      const supplierId = matchedSupplier?.id ?? generateId('SUP');

      const newAcq: Acquisition = {
        id,
        supplierId,
        companyName: params.companyName,
        contactPerson: params.contactPerson,
        email: params.email,
        phone: params.phone,
        companyAddress: params.companyAddress,
        city: params.city,
        state: params.state,
        equipmentCategory: params.equipmentCategory,
        equipmentName: params.equipmentName,
        manufacturer: params.manufacturer,
        model: params.model,
        quantity: params.quantity,
        yearOfPurchase: params.yearOfPurchase,
        currentCondition: params.currentCondition,
        originalPurchasePrice: params.originalPurchasePrice,
        expectedSellingPrice: params.expectedSellingPrice,
        description: params.description,
        specs: params.specs,
        pickupLocation: params.pickupLocation,
        photos: params.photos.length > 0 ? params.photos : [assetUrl('images/reusable-pcb.jpg')],
        documents: params.documents,
        status: 'Submitted',
        createdAt: now,
        updatedAt: now,
        timeline: [
          {
            status: 'Submitted',
            date: now,
            note: `Submitted by ${params.companyName} (${params.quantity} unit(s)).`,
            actor: params.contactPerson,
          },
        ],
      };

      setState((prev) => ({
        ...prev,
        acquisitions: [newAcq, ...prev.acquisitions],
        suppliers: matchedSupplier
          ? prev.suppliers.map((s) =>
              s.id === matchedSupplier.id ? { ...s, totalSubmissions: s.totalSubmissions + 1 } : s
            )
          : [
              {
                id: supplierId,
                name: params.companyName,
                contactPerson: params.contactPerson,
                email: params.email,
                phone: params.phone,
                address: params.companyAddress,
                city: params.city,
                state: params.state,
                industry: 'Electronics / Industrial',
                gstNumber: '24XXXXX0000X1Z0',
                totalSubmissions: 1,
                totalAcquiredValue: 0,
                rating: 4.5,
                joinedAt: todayISO(),
              },
              ...prev.suppliers,
            ],
        notifications: [
          makeNotification('admin', 'New Supplier Acquisition', `${params.companyName} submitted ${params.equipmentName} (${id}).`, '/admin?tab=acquisitions'),
          ...prev.notifications,
        ],
      }));

      pushToast('success', `Acquisition ${id} submitted!`, 'Our engineering team will review and schedule inspection.');
      return id;
    },
    [state.suppliers, pushToast]
  );

  const updateAcquisition = useCallback(
    (
      id: string,
      patch: Partial<Acquisition>,
      timelineEntry?: { status: string; note: string }
    ) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const acq = prev.acquisitions.find((a) => a.id === id);
        if (!acq) return prev;
        const actor = prev.users.find((u) => u.id === prev.currentUserId)?.name ?? 'Admin';
        const nextStatus = (patch.status ?? acq.status) as AcquisitionStatus;
        return {
          ...prev,
          acquisitions: prev.acquisitions.map((a) =>
            a.id === id
              ? {
                  ...a,
                  ...patch,
                  updatedAt: now,
                  timeline: timelineEntry
                    ? [...a.timeline, { status: timelineEntry.status, date: now, note: timelineEntry.note, actor }]
                    : a.timeline,
                }
              : a
          ),
          notifications:
            nextStatus === 'Purchase Offer Sent'
              ? [
                  makeNotification('supplier', `Purchase Offer Sent: ${id}`, `CircularTech offered ₹${(patch.offerAmount ?? acq.offerAmount ?? 0).toLocaleString('en-IN')} for ${acq.equipmentName}.`, '/supplier'),
                  ...prev.notifications,
                ]
              : nextStatus === 'Offer Accepted'
              ? [
                  makeNotification('admin', `Offer Accepted: ${id}`, `${acq.companyName} accepted the purchase offer.`, '/admin?tab=acquisitions'),
                  ...prev.notifications,
                ]
              : prev.notifications,
        };
      });
      pushToast('success', `Acquisition ${id} updated`);
    },
    [pushToast]
  );

  const completeAcquisitionToInventory = useCallback(
    (params: {
      acquisitionId: string;
      acquiredPrice: number;
      transportCost: number;
      pickupDate: string;
      warehouseReceiptNo: string;
      warehouseLocation: string;
    }) => {
      const acq = state.acquisitions.find((a) => a.id === params.acquisitionId);
      if (!acq) return { ok: false, error: 'Acquisition not found.' };

      // Check linked inspection (IMPORTANT: Do not auto-certify simply because admin acquires!)
      const linkedInsp = state.inspections.find(
        (i) => i.acquisitionId === acq.id || i.id === acq.inspectionId
      );
      const certStatus: CertificationStatus = linkedInsp
        ? linkedInsp.certificationStatus
        : 'Pending Inspection';
      const grade: ConditionGrade = linkedInsp ? linkedInsp.conditionGrade : 'B';

      const newEqId = `eq-acq-${Date.now().toString().slice(-5)}`;
      const sku = `CT-ACQ-${Math.floor(100 + Math.random() * 900)}`;
      const perUnitAcq = Math.round(params.acquiredPrice / Math.max(1, acq.quantity));
      const perUnitTrans = Math.round(params.transportCost / Math.max(1, acq.quantity));
      const estResale = acq.estimatedResaleValue ?? Math.round(perUnitAcq * 1.65);

      const newEq: Equipment = {
        id: newEqId,
        sku,
        name: acq.equipmentName,
        manufacturer: acq.manufacturer,
        model: acq.model,
        category: acq.equipmentCategory,
        subcategory:
          acq.equipmentCategory === 'Semiconductor Components'
            ? 'Development Boards'
            : acq.equipmentCategory === 'Laboratory & Scientific Equipment'
            ? 'Testing Instruments'
            : 'Industrial Electronic Modules',
        description: `${acq.description} (Acquired from ${acq.companyName}, ${acq.city}. Ownership transferred under receipt ${params.warehouseReceiptNo}.)`,
        specs: {
          'Key Specs': acq.specs || 'See inspection report',
          'Year Purchased': String(acq.yearOfPurchase),
          'Acquired From': `${acq.city}, ${acq.state}`,
        },
        images: acq.photos.length > 0 ? acq.photos : [assetUrl('images/reusable-pcb.jpg')],
        conditionGrade: grade,
        certificationStatus: certStatus,
        ewasteClass:
          acq.equipmentCategory === 'Reusable E-waste & Electronics'
            ? grade === 'D'
              ? 'recycling_only'
              : certStatus === 'Repair Required'
              ? 'repairable'
              : 'reusable'
            : undefined,
        listingType: certStatus === 'Recycling Only' ? 'recycling' : 'both',
        sellingPrice: estResale,
        dailyRate: Math.max(150, Math.round(estResale * 0.02)),
        weeklyRate: Math.max(800, Math.round(estResale * 0.1)),
        monthlyRate: Math.max(2200, Math.round(estResale * 0.28)),
        customRatePerDay: Math.max(130, Math.round(estResale * 0.017)),
        securityDeposit: Math.max(1500, Math.round(estResale * 0.25)),
        warranty:
          certStatus === 'Tested and Certified'
            ? '90-Day CircularTech Lab Warranty (Demo)'
            : 'Pending Certification — Not Yet Published',
        accessories: ['Verified at warehouse receipt'],
        shippingInfo: `Stored at ${params.warehouseLocation}`,
        acquisitionCost: perUnitAcq,
        inspectionCost: linkedInsp?.inspectionCost ?? 0,
        repairCost: linkedInsp?.estimatedRepairCost ?? 0,
        transportCost: perUnitTrans,
        rentalExpenses: 0,
        rentalRevenueToDate: 0,
        linkedAcquisitionId: acq.id,
        linkedInspectionId: linkedInsp?.id,
        supplierCity: acq.city,
        // NEVER auto-publish as working if not yet certified!
        published: certStatus === 'Tested and Certified',
        featured: false,
        addedAt: todayISO(),
        rating: 0,
        reviewCount: 0,
      };

      const newUnits: EquipmentUnit[] = Array.from({ length: Math.max(1, acq.quantity) }, (_, idx) => ({
        unitId: `UNT-${sku.slice(3)}-${idx + 1}`,
        equipmentId: newEqId,
        serialNumber: `${acq.model.replace(/\s+/g, '').slice(0, 6).toUpperCase()}-${100 + idx}`,
        status:
          certStatus === 'Tested and Certified'
            ? 'available'
            : certStatus === 'Recycling Only'
            ? 'recycling'
            : 'inspection_pending',
        warehouseLocation: params.warehouseLocation,
        acquiredAt: params.pickupDate,
      }));

      const now = new Date().toISOString();
      const payId = generateId('PAY');
      const payout: PaymentRecord = {
        id: payId,
        userId: acq.supplierId,
        userName: acq.companyName,
        referenceId: acq.id,
        type: 'supplier_payout',
        amount: params.acquiredPrice,
        method: 'Simulated NEFT / RTGS',
        status: 'Simulated Paid',
        createdAt: now,
        note: `Ownership acquisition payout for ${acq.equipmentName} (${params.warehouseReceiptNo})`,
      };

      setState((prev) => ({
        ...prev,
        equipment: [newEq, ...prev.equipment],
        units: [...newUnits, ...prev.units],
        payments: [payout, ...prev.payments],
        suppliers: prev.suppliers.map((s) =>
          s.id === acq.supplierId
            ? { ...s, totalAcquiredValue: s.totalAcquiredValue + params.acquiredPrice }
            : s
        ),
        acquisitions: prev.acquisitions.map((a) =>
          a.id === acq.id
            ? {
                ...a,
                status: 'Acquisition Completed',
                acquiredPrice: params.acquiredPrice,
                transportCost: params.transportCost,
                pickupDate: params.pickupDate,
                warehouseReceiptNo: params.warehouseReceiptNo,
                linkedEquipmentId: newEqId,
                updatedAt: now,
                timeline: [
                  ...a.timeline,
                  {
                    status: 'Acquisition Completed',
                    date: now,
                    note: `Ownership transferred (Receipt ${params.warehouseReceiptNo}). Added ${newUnits.length} unit(s) to inventory. Certification: ${certStatus}.`,
                    actor: 'Admin',
                  },
                ],
              }
            : a
        ),
        inspections: linkedInsp
          ? prev.inspections.map((ins) => (ins.id === linkedInsp.id ? { ...ins, equipmentId: newEqId } : ins))
          : prev.inspections,
        monthlyMetrics: prev.monthlyMetrics.map((m, idx) =>
          idx === prev.monthlyMetrics.length - 1
            ? {
                ...m,
                acquisitions: m.acquisitions + 1,
                acquisitionSpend: m.acquisitionSpend + params.acquiredPrice,
              }
            : m
        ),
      }));

      pushToast(
        'success',
        `Ownership acquired (${params.warehouseReceiptNo})`,
        certStatus === 'Tested and Certified'
          ? 'Certified equipment added & published to marketplace.'
          : 'Added to Inventory Quarantine — complete inspection before publishing.'
      );
      return { ok: true, equipmentId: newEqId };
    },
    [state.acquisitions, state.inspections, pushToast]
  );

  // --- Inspections ---
  const saveInspection = useCallback(
    (record: Omit<InspectionRecord, 'id' | 'reportGeneratedAt'> & { id?: string }) => {
      const id = record.id || generateId('INS');
      const now = new Date().toISOString();
      const full: InspectionRecord = {
        ...record,
        id,
        reportGeneratedAt: now,
      };

      setState((prev) => {
        const exists = prev.inspections.some((i) => i.id === id);
        const nextInspections = exists
          ? prev.inspections.map((i) => (i.id === id ? full : i))
          : [full, ...prev.inspections];

        const nextAcq = record.acquisitionId
          ? prev.acquisitions.map((a) =>
              a.id === record.acquisitionId
                ? {
                    ...a,
                    inspectionId: id,
                    status:
                      a.status === 'Acquisition Completed'
                        ? a.status
                        : record.certificationStatus === 'Tested and Certified' ||
                          record.certificationStatus === 'Recycling Only' ||
                          record.certificationStatus === 'Repair Required'
                        ? ('Testing Completed' as AcquisitionStatus)
                        : ('Physical Inspection Completed' as AcquisitionStatus),
                    timeline: [
                      ...a.timeline,
                      {
                        status: record.certificationStatus,
                        date: now,
                        note: `Inspection ${id} saved — Grade ${record.conditionGrade} (${record.certificationStatus}).`,
                        actor: record.inspectorName,
                      },
                    ],
                  }
                : a
            )
          : prev.acquisitions;

        const nextEq = record.equipmentId
          ? prev.equipment.map((eq) =>
              eq.id === record.equipmentId
                ? {
                    ...eq,
                    conditionGrade: record.conditionGrade,
                    certificationStatus: record.certificationStatus,
                    inspectionCost: record.inspectionCost,
                    repairCost: record.estimatedRepairCost,
                    linkedInspectionId: id,
                    ewasteClass:
                      eq.category === 'Reusable E-waste & Electronics'
                        ? record.certificationStatus === 'Recycling Only'
                          ? 'recycling_only'
                          : record.certificationStatus === 'Repair Required'
                          ? 'repairable'
                          : 'reusable'
                        : eq.ewasteClass,
                  }
                : eq
            )
          : prev.equipment;

        const nextUnits = record.equipmentId
          ? prev.units.map((u) => {
              if (u.equipmentId !== record.equipmentId) return u;
              if (u.status === 'sold' || u.status === 'rented' || u.status === 'reserved') return u;
              if (record.certificationStatus === 'Tested and Certified') return { ...u, status: 'available' as UnitStatus };
              if (record.certificationStatus === 'Recycling Only') return { ...u, status: 'recycling' as UnitStatus };
              if (record.certificationStatus === 'Repair Required') return { ...u, status: 'under_maintenance' as UnitStatus };
              return u;
            })
          : prev.units;

        return {
          ...prev,
          inspections: nextInspections,
          acquisitions: nextAcq,
          equipment: nextEq,
          units: nextUnits,
        };
      });

      pushToast('success', `Inspection report ${id} saved`, `Grade ${record.conditionGrade} • ${record.certificationStatus}`);
      return id;
    },
    [pushToast]
  );

  // --- Inventory & Listings ---
  const upsertEquipment = useCallback(
    (eqPatch: Partial<Equipment> & { id?: string }, initialUnitsCount = 1) => {
      // Enforce business rule: non-certified equipment cannot be published as certified working
      if (
        eqPatch.published &&
        eqPatch.certificationStatus &&
        eqPatch.certificationStatus !== 'Tested and Certified' &&
        eqPatch.listingType !== 'recycling' &&
        eqPatch.ewasteClass !== 'repairable' &&
        eqPatch.ewasteClass !== 'recycling_only'
      ) {
        return {
          ok: false,
          error:
            'Only Tested & Certified equipment can be published as working stock. Mark it Repairable / Recycling Only or complete inspection first.',
        };
      }

      const id = eqPatch.id || `eq-${Date.now().toString().slice(-6)}`;
      const isNew = !state.equipment.some((e) => e.id === id);

      if (isNew) {
        const sku = eqPatch.sku || `CT-NEW-${Math.floor(100 + Math.random() * 900)}`;
        const full: Equipment = {
          id,
          sku,
          name: eqPatch.name || 'New Equipment Listing',
          manufacturer: eqPatch.manufacturer || 'Unknown',
          model: eqPatch.model || 'N/A',
          category: eqPatch.category || 'Laboratory & Scientific Equipment',
          subcategory: eqPatch.subcategory || 'Testing Instruments',
          description: eqPatch.description || '',
          specs: eqPatch.specs || {},
          images: eqPatch.images && eqPatch.images.length > 0 ? eqPatch.images : [assetUrl('images/oscilloscope.jpg')],
          conditionGrade: eqPatch.conditionGrade || 'B',
          certificationStatus: eqPatch.certificationStatus || 'Pending Inspection',
          ewasteClass: eqPatch.ewasteClass,
          listingType: eqPatch.listingType || 'both',
          sellingPrice: eqPatch.sellingPrice ?? 0,
          dailyRate: eqPatch.dailyRate ?? 0,
          weeklyRate: eqPatch.weeklyRate ?? 0,
          monthlyRate: eqPatch.monthlyRate ?? 0,
          customRatePerDay: eqPatch.customRatePerDay ?? 0,
          securityDeposit: eqPatch.securityDeposit ?? 0,
          warranty: eqPatch.warranty || '90-Day CircularTech Demo Warranty',
          accessories: eqPatch.accessories || [],
          shippingInfo: eqPatch.shippingInfo || 'Ships from Sanand Warehouse, Ahmedabad',
          acquisitionCost: eqPatch.acquisitionCost ?? 0,
          inspectionCost: eqPatch.inspectionCost ?? 0,
          repairCost: eqPatch.repairCost ?? 0,
          transportCost: eqPatch.transportCost ?? 0,
          rentalExpenses: eqPatch.rentalExpenses ?? 0,
          rentalRevenueToDate: eqPatch.rentalRevenueToDate ?? 0,
          published: Boolean(eqPatch.published),
          featured: Boolean(eqPatch.featured),
          popularRental: Boolean(eqPatch.popularRental),
          addedAt: todayISO(),
          rating: 0,
          reviewCount: 0,
        };
        const unitsToAdd: EquipmentUnit[] = Array.from({ length: Math.max(1, initialUnitsCount) }, (_, i) => ({
          unitId: `UNT-${sku.slice(3)}-${i + 1}`,
          equipmentId: id,
          serialNumber: `${sku}-${101 + i}`,
          status:
            full.certificationStatus === 'Tested and Certified'
              ? 'available'
              : full.certificationStatus === 'Recycling Only'
              ? 'recycling'
              : 'inspection_pending',
          warehouseLocation: 'Sanand Recovery Hub',
          acquiredAt: todayISO(),
        }));
        setState((prev) => ({
          ...prev,
          equipment: [full, ...prev.equipment],
          units: [...unitsToAdd, ...prev.units],
        }));
        pushToast('success', `Equipment "${full.name}" added`);
      } else {
        setState((prev) => ({
          ...prev,
          equipment: prev.equipment.map((e) => (e.id === id ? { ...e, ...eqPatch } : e)),
        }));
        pushToast('success', 'Listing updated successfully');
      }
      return { ok: true, id };
    },
    [state.equipment, pushToast]
  );

  const deleteEquipmentListing = useCallback(
    (equipmentId: string) => {
      const eq = state.equipment.find((e) => e.id === equipmentId);
      if (!eq) return { ok: false, error: 'Listing not found.' };
      const activeRental = state.rentals.some(
        (r) => r.equipmentId === equipmentId && !['Returned', 'Closed', 'Rejected'].includes(r.status)
      );
      if (activeRental) {
        return { ok: false, error: 'Cannot delete equipment with active rental bookings.' };
      }
      setState((prev) => ({
        ...prev,
        equipment: prev.equipment.filter((e) => e.id !== equipmentId),
        units: prev.units.filter((u) => u.equipmentId !== equipmentId),
      }));
      pushToast('info', `Listing "${eq.name}" removed`);
      return { ok: true };
    },
    [state.equipment, state.rentals, pushToast]
  );

  const updateUnitStatus = useCallback(
    (unitId: string, status: UnitStatus, location?: string) => {
      setState((prev) => ({
        ...prev,
        units: prev.units.map((u) =>
          u.unitId === unitId
            ? { ...u, status, warehouseLocation: location ?? u.warehouseLocation }
            : u
        ),
      }));
      pushToast('success', `Unit ${unitId} marked ${status.replace('_', ' ')}`);
    },
    [pushToast]
  );

  const addUnit = useCallback(
    (equipmentId: string, serialNumber: string, warehouseLocation: string) => {
      const eq = state.equipment.find((e) => e.id === equipmentId);
      if (!eq) return;
      const unit: EquipmentUnit = {
        unitId: generateId('UNT'),
        equipmentId,
        serialNumber,
        status: eq.certificationStatus === 'Tested and Certified' ? 'available' : 'inspection_pending',
        warehouseLocation,
        acquiredAt: todayISO(),
      };
      setState((prev) => ({ ...prev, units: [unit, ...prev.units] }));
      pushToast('success', `Added unit ${unit.unitId}`);
    },
    [state.equipment, pushToast]
  );

  // --- Support & Notifications ---
  const createSupportRequest = useCallback(
    (params: { subject: string; category: SupportRequest['category']; message: string }) => {
      const user = state.users.find((u) => u.id === state.currentUserId);
      const req: SupportRequest = {
        id: generateId('SUP'),
        userId: user?.id ?? 'guest',
        userName: user?.name ?? 'Demo User',
        subject: params.subject,
        category: params.category,
        message: params.message,
        status: 'Open',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        supportRequests: [req, ...prev.supportRequests],
        notifications: [
          makeNotification('admin', 'New Support Request', `${req.userName}: ${req.subject}`, '/admin?tab=customers'),
          ...prev.notifications,
        ],
      }));
      pushToast('success', 'Support ticket submitted', req.id);
    },
    [state.users, state.currentUserId, pushToast]
  );

  const replySupportRequest = useCallback(
    (id: string, reply: string, status: SupportRequest['status']) => {
      setState((prev) => ({
        ...prev,
        supportRequests: prev.supportRequests.map((s) =>
          s.id === id ? { ...s, adminReply: reply, status } : s
        ),
      }));
      pushToast('success', `Ticket ${id} updated`);
    },
    [pushToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
      pushToast('success', 'Settings saved');
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
    pushToast('info', 'Demo data reset to factory seed state');
  }, [pushToast]);

  const importStateJson = useCallback(
    (jsonStr: string) => {
      try {
        const parsed = JSON.parse(jsonStr) as AppState;
        if (!parsed.equipment || !parsed.users) {
          return { ok: false, error: 'Invalid CircularTech JSON backup file.' };
        }
        setState(parsed);
        pushToast('success', 'State imported successfully');
        return { ok: true };
      } catch {
        return { ok: false, error: 'Could not parse JSON file.' };
      }
    },
    [pushToast]
  );

  return (
    <StoreContext.Provider
      value={{
        state,
        currentUser,
        toasts,
        dismissToast,
        pushToast,
        loginAsUser,
        loginByEmail,
        logout,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        placeOrder,
        updateOrderStatus,
        requestRental,
        updateRentalStatus,
        requestRentalExtension,
        decideExtension,
        processRentalReturn,
        submitAcquisition,
        updateAcquisition,
        completeAcquisitionToInventory,
        saveInspection,
        upsertEquipment,
        deleteEquipmentListing,
        updateUnitStatus,
        addUnit,
        createSupportRequest,
        replySupportRequest,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
        importStateJson,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
