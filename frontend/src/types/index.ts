// Domain types for the Asset Management Platform

export type RoleName = "ADMIN" | "MANAGER" | "EMPLOYEE" | "VIEWER";

export type AssetStatus =
  | "AVAILABLE"
  | "BOOKED"
  | "ISSUED"
  | "UNDER_MAINTENANCE"
  | "RETIRED"
  | "LOST";

export type AssetCondition = "NEW" | "GOOD" | "FAIR" | "POOR" | "DAMAGED";

export type BookingStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED" | "FULFILLED";

export type IssueStatus = "ISSUED" | "RETURNED" | "OVERDUE";

export type MaintenanceStatus = "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";

export type NotificationType =
  | "BOOKING_REQUEST"
  | "BOOKING_APPROVED"
  | "BOOKING_REJECTED"
  | "BOOKING_CANCELLED"
  | "ASSET_ISSUED"
  | "ASSET_RETURNED"
  | "ASSET_OVERDUE"
  | "MAINTENANCE_DUE"
  | "MAINTENANCE_COMPLETED"
  | "SYSTEM";

export type AuditAction =
  | "CREATE"
  | "UPDATE"
  | "DELETE"
  | "LOGIN"
  | "LOGOUT"
  | "APPROVE"
  | "REJECT"
  | "ISSUE"
  | "RETURN"
  | "BOOK"
  | "CANCEL"
  | "MAINTENANCE";

export interface Permission {
  id: string;
  name: string;
  description?: string;
  resource: string;
  action: string;
  createdAt: string;
  updatedAt: string;
}

export interface RolePermission {
  id: string;
  roleId: string;
  permissionId: string;
  createdAt: string;
  permission: Permission;
}

export interface Role {
  id: string;
  name: RoleName;
  description?: string;
  createdAt: string;
  updatedAt: string;
  permissions?: RolePermission[];
}

export interface Department {
  id: string;
  name: string;
  description?: string;
  managerId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    users: number;
  };
}

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  avatar?: string;
  isActive: boolean;
  roleId: string;
  departmentId?: string;
  createdAt: string;
  updatedAt: string;
  role: Role;
  department?: Department;
}

export interface Category {
  id: string;
  name: string;
  description?: string;
  icon?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    assets: number;
  };
}

export interface Location {
  id: string;
  name: string;
  address?: string;
  building?: string;
  floor?: string;
  room?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    assets: number;
  };
}

export interface Vendor {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  website?: string;
  contactName?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: {
    assets: number;
  };
}

export interface Asset {
  id: string;
  name: string;
  description?: string;
  assetTag: string;
  serialNumber?: string;
  qrCode: string;
  status: AssetStatus;
  condition: AssetCondition;
  purchaseDate?: string;
  purchaseCost?: number | string;
  warrantyExpiry?: string;
  imageUrl?: string;
  notes?: string;
  categoryId: string;
  locationId?: string;
  vendorId?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  category: Category;
  location?: Location;
  vendor?: Vendor;
}

export interface AssetBooking {
  id: string;
  assetId: string;
  requesterId: string;
  approverId?: string;
  status: BookingStatus;
  purpose: string;
  startDate: string;
  endDate: string;
  approvedAt?: string;
  rejectedAt?: string;
  rejectionNote?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
  asset: Asset;
  requester: User;
  approver?: User;
}

export interface AssetIssue {
  id: string;
  assetId: string;
  issuedToId: string;
  issuedById: string;
  bookingId?: string;
  status: IssueStatus;
  issueDate: string;
  expectedReturn: string;
  conditionOnIssue: AssetCondition;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  asset: Asset;
  issuedTo: User;
  issuedBy: User;
  booking?: AssetBooking;
  returnRecord?: AssetReturn;
}

export interface AssetReturn {
  id: string;
  issueId: string;
  returnDate: string;
  conditionOnReturn: AssetCondition;
  processedById: string;
  notes?: string;
  createdAt: string;
  issue: AssetIssue;
  processedBy: User;
}

export interface AssetMaintenance {
  id: string;
  assetId: string;
  title: string;
  description?: string;
  status: MaintenanceStatus;
  scheduledDate: string;
  completedDate?: string;
  cost?: number | string;
  vendor?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
  asset: Asset;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface AuditLog {
  id: string;
  userId?: string;
  assetId?: string;
  action: AuditAction;
  entity: string;
  entityId: string;
  oldValues?: any;
  newValues?: any;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  user?: User;
  asset?: Asset;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}
