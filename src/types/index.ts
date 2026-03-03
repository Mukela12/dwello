export type Role = 'LANDLORD' | 'TENANT';
export type PropertyType = 'APARTMENT' | 'HOUSE' | 'COMMERCIAL' | 'ROOM';
export type UnitStatus = 'VACANT' | 'OCCUPIED' | 'MAINTENANCE';
export type TenancyStatus = 'ACTIVE' | 'EXPIRED' | 'TERMINATED';
export type PaymentMethod = 'MOBILE_MONEY' | 'BANK_TRANSFER' | 'CASH';
export type PaymentStatus = 'PENDING' | 'COMPLETED' | 'FAILED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type RequestStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  role: Role;
  avatar?: string;
  createdAt: string;
}

export interface Property {
  id: string;
  name: string;
  address: string;
  city: string;
  type: PropertyType;
  description?: string;
  images: string[];
  landlordId: string;
  units: Unit[];
  totalUnits?: number;
  occupiedUnits?: number;
  vacantUnits?: number;
  monthlyRevenue?: number;
  createdAt: string;
}

export interface Unit {
  id: string;
  name: string;
  propertyId: string;
  property?: Property;
  rentAmount: number;
  status: UnitStatus;
  bedrooms: number;
  bathrooms: number;
  tenancies?: Tenancy[];
  createdAt: string;
}

export interface Tenancy {
  id: string;
  tenantId: string;
  tenant?: User;
  unitId: string;
  unit?: Unit;
  leaseStart: string;
  leaseEnd?: string;
  rentAmount: number;
  paymentDay: number;
  deposit: number;
  status: TenancyStatus;
  createdAt: string;
}

export interface Payment {
  id: string;
  unitId: string;
  unit?: Unit;
  tenantId: string;
  tenant?: User;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
  phoneNumber?: string;
  periodMonth: number;
  periodYear: number;
  paidAt?: string;
  createdAt: string;
}

export interface MaintenanceRequest {
  id: string;
  unitId: string;
  unit?: Unit;
  tenantId: string;
  tenant?: User;
  title: string;
  description: string;
  priority: Priority;
  status: RequestStatus;
  images: string[];
  notes?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'PAYMENT' | 'MAINTENANCE' | 'LEASE' | 'SYSTEM';
  read: boolean;
  createdAt: string;
}

export interface DashboardStats {
  totalProperties: number;
  totalUnits: number;
  occupiedUnits: number;
  vacantUnits: number;
  occupancyRate: number;
  monthlyRevenue: number;
  expectedRevenue: number;
  overdueCount: number;
  openMaintenance: number;
  recentPayments: Payment[];
  revenueHistory: { month: string; year: number; revenue: number }[];
}

export interface TenantDashboard {
  tenancy: (Tenancy & {
    currentMonthPaid: boolean;
    nextPaymentDue: string;
    unit: Unit & { property: Property };
  }) | null;
  recentPayments: Payment[];
  openRequests: number;
  unreadNotifications: number;
}
