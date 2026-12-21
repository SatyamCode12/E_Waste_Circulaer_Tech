export type UserRole = 'admin' | 'customer' | 'supplier';
export type CustomerProfileType = 'student_researcher' | 'institution';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  organization: string;
  city: string;
  state: string;
  address: string;
  profileType?: CustomerProfileType;
  gstNumber?: string;
  supplierId?: string;
  joinedAt: string;
}

export interface SupplierCompany {
  id: string;
  name: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  industry: string;
  gstNumber: string;
  totalSubmissions: number;
  totalAcquiredValue: number;
  rating: number;
  joinedAt: string;
}

export type EquipmentCategory =
  | 'Semiconductor Components'
  | 'Laboratory & Scientific Equipment'
  | 'Reusable E-waste & Electronics';

export type ConditionGrade = 'A' | 'B' | 'C' | 'D';

export type CertificationStatus =
  | 'Pending Inspection'
  | 'Inspection in Progress'
  | 'Tested and Certified'
  | 'Repair Required'
  | 'Rejected'
  | 'Recycling Only';

export type EwasteClassification = 'reusable' | 'repairable' | 'recycling_only';

export type ListingType = 'sale' | 'rent' | 'both' | 'recycling';

export type UnitStatus =
  | 'available'
  | 'reserved'
  | 'rented'
  | 'sold'
  | 'under_maintenance'
  | 'inspection_pending'
  | 'recycling';

export interface EquipmentUnit {
  unitId: string;
  equipmentId: string;
  serialNumber: string;
  status: UnitStatus;
  warehouseLocation: string;
  acquiredAt: string;
  notes?: string;
}

export interface Equipment {
  id: string;
  sku: string;
  name: string;
  manufacturer: string;
  model: string;
  category: EquipmentCategory;
  subcategory: string;
  description: string;
  specs: Record<string, string>;
  images: string[];
  conditionGrade: ConditionGrade;
  certificationStatus: CertificationStatus;
  ewasteClass?: EwasteClassification;
  listingType: ListingType;
  sellingPrice: number;
  dailyRate: number;
  weeklyRate: number;
  monthlyRate: number;
  customRatePerDay: number;
  securityDeposit: number;
  warranty: string;
  accessories: string[];
  shippingInfo: string;
  // Financial & Profitability tracking (admin-only fields)
  acquisitionCost: number;
  inspectionCost: number;
  repairCost: number;
  transportCost: number;
  rentalExpenses: number;
  rentalRevenueToDate: number;
  linkedAcquisitionId?: string;
  linkedInspectionId?: string;
  supplierCity?: string;
  published: boolean;
  featured: boolean;
  popularRental?: boolean;
  addedAt: string;
  rating: number;
  reviewCount: number;
}

export type AcquisitionStatus =
  | 'Submitted'
  | 'Under Initial Review'
  | 'Inspection Scheduled'
  | 'Physical Inspection Completed'
  | 'Testing Completed'
  | 'Purchase Offer Sent'
  | 'Offer Accepted'
  | 'Acquisition Completed'
  | 'Rejected';

export interface TimelineEntry {
  status: string;
  date: string;
  note: string;
  actor: string;
}

export interface AcquisitionDocument {
  id: string;
  name: string;
  type: string;
  dataUrl?: string;
  sizeLabel: string;
}

export interface Acquisition {
  id: string;
  supplierId: string;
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
  documents: AcquisitionDocument[];
  status: AcquisitionStatus;
  scheduledInspectionDate?: string;
  inspectionId?: string;
  estimatedResaleValue?: number;
  offerAmount?: number;
  acquiredPrice?: number;
  transportCost?: number;
  pickupDate?: string;
  warehouseReceiptNo?: string;
  linkedEquipmentId?: string;
  adminNotes?: string;
  createdAt: string;
  updatedAt: string;
  timeline: TimelineEntry[];
}

export type TestResult = 'Pass' | 'Fail' | 'Partial' | 'Pending' | 'N/A';

export interface InspectionRecord {
  id: string;
  acquisitionId?: string;
  equipmentId?: string;
  equipmentName: string;
  manufacturer: string;
  model: string;
  serialNumber: string;
  visualInspection: TestResult;
  physicalCondition: string;
  powerOnTest: TestResult;
  functionalTesting: TestResult;
  componentTesting: TestResult;
  specVerification: TestResult;
  accessoriesVerification: string;
  missingParts: string;
  defectsIdentified: string;
  repairRequirements: string;
  inspectorName: string;
  inspectionDate: string;
  inspectionNotes: string;
  photos: string[];
  conditionGrade: ConditionGrade;
  certificationStatus: CertificationStatus;
  inspectionCost: number;
  estimatedRepairCost: number;
  reportGeneratedAt?: string;
}

export type OrderStatus = 'Confirmed' | 'Processing' | 'Dispatched' | 'Ready for Pickup' | 'Delivered' | 'Cancelled';

export interface OrderItem {
  equipmentId: string;
  name: string;
  sku: string;
  image: string;
  quantity: number;
  unitPrice: number;
  assignedUnitIds: string[];
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  organization: string;
  items: OrderItem[];
  deliveryMode: 'delivery' | 'pickup';
  shippingAddress: string;
  city: string;
  state: string;
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  totalAmount: number;
  paymentStatus: 'Simulated Paid';
  paymentMethod: string;
  paymentId: string;
  orderStatus: OrderStatus;
  createdAt: string;
  timeline: TimelineEntry[];
}

export type RentalPeriodType = 'daily' | 'weekly' | 'monthly' | 'custom';

export type RentalStatus =
  | 'Pending Approval'
  | 'Confirmed'
  | 'Ready for Pickup'
  | 'Dispatched'
  | 'Active'
  | 'Extension Requested'
  | 'Returned'
  | 'Closed'
  | 'Rejected';

export interface ReturnRecord {
  returnedAt: string;
  returnCondition: string;
  conditionGradeAfter: ConditionGrade;
  damageNotes: string;
  damageFee: number;
  lateDays: number;
  lateFee: number;
  depositRefunded: number;
  refundStatus: 'Pending' | 'Refunded (Simulated)';
  refundPaymentId?: string;
  inspectedBy: string;
}

export interface RentalBooking {
  id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  organization: string;
  equipmentId: string;
  equipmentName: string;
  equipmentImage: string;
  unitId: string;
  periodType: RentalPeriodType;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  durationDays: number;
  rentalCharge: number;
  gstAmount: number;
  securityDeposit: number;
  totalPayable: number;
  paymentStatus: 'Pending' | 'Simulated Paid';
  paymentMethod?: string;
  paymentId?: string;
  status: RentalStatus;
  deliveryMode: 'delivery' | 'pickup';
  deliveryAddress: string;
  purpose: string;
  extensionRequest?: {
    requestedEndDate: string;
    additionalCharge: number;
    reason: string;
    status: 'Pending' | 'Approved' | 'Rejected';
  };
  returnRecord?: ReturnRecord;
  createdAt: string;
  timeline: TimelineEntry[];
}

export interface PaymentRecord {
  id: string;
  userId: string;
  userName: string;
  referenceId: string;
  type: 'purchase' | 'rental' | 'deposit_refund' | 'supplier_payout';
  amount: number;
  method: string;
  status: 'Simulated Paid' | 'Refunded (Simulated)' | 'Pending';
  createdAt: string;
  note: string;
}

export interface SupportRequest {
  id: string;
  userId: string;
  userName: string;
  subject: string;
  category: 'Order' | 'Rental' | 'Technical' | 'Billing' | 'Pickup';
  message: string;
  status: 'Open' | 'In Progress' | 'Resolved';
  adminReply?: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  recipientRole: UserRole | 'all';
  recipientUserId?: string;
  title: string;
  message: string;
  link?: string;
  read: boolean;
  createdAt: string;
}

export interface CartItem {
  equipmentId: string;
  quantity: number;
}

export interface Testimonial {
  id: string;
  name: string;
  role: string;
  institution: string;
  city: string;
  quote: string;
  category: 'college' | 'student' | 'startup' | 'supplier';
}

export interface MonthlyMetric {
  month: string;
  salesRevenue: number;
  rentalRevenue: number;
  acquisitions: number;
  acquisitionSpend: number;
  utilizationRate: number;
}

export interface AppSettings {
  gstRate: number;
  showDemoBanner: boolean;
  warehouseAddress: string;
  supportEmail: string;
  supportPhone: string;
  lateFeePerDayPercent: number;
}

export interface AppState {
  currentUserId: string | null;
  users: User[];
  suppliers: SupplierCompany[];
  equipment: Equipment[];
  units: EquipmentUnit[];
  acquisitions: Acquisition[];
  inspections: InspectionRecord[];
  orders: Order[];
  rentals: RentalBooking[];
  payments: PaymentRecord[];
  supportRequests: SupportRequest[];
  notifications: AppNotification[];
  cart: CartItem[];
  wishlist: string[];
  monthlyMetrics: MonthlyMetric[];
  settings: AppSettings;
}
