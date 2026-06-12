import { 
  LayoutDashboard, 
  Laptop, 
  CalendarDays, 
  AlertTriangle, 
  Wrench, 
  Tags, 
  MapPin, 
  Truck, 
  Building2, 
  Users, 
  History, 
  Settings, 
  QrCode,
  User
} from "lucide-react";
import { RoleName } from "@/types";

export interface NavItem {
  title: string;
  href: string;
  icon: any;
  roles: RoleName[];
}

export const NAV_ITEMS: NavItem[] = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"],
  },
  {
    title: "Assets",
    href: "/assets",
    icon: Laptop,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"],
  },
  {
    title: "Scan QR",
    href: "/assets/scan",
    icon: QrCode,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    title: "Bookings",
    href: "/bookings",
    icon: CalendarDays,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"],
  },
  {
    title: "Pending Approvals",
    href: "/bookings/approvals",
    icon: CalendarDays,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    title: "Issues & Returns",
    href: "/issues",
    icon: AlertTriangle,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    title: "Maintenance",
    href: "/maintenance",
    icon: Wrench,
    roles: ["ADMIN", "MANAGER", "VIEWER"],
  },
  {
    title: "Categories",
    href: "/categories",
    icon: Tags,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    title: "Locations",
    href: "/locations",
    icon: MapPin,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    title: "Vendors",
    href: "/vendors",
    icon: Truck,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    title: "Departments",
    href: "/departments",
    icon: Building2,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    title: "Users",
    href: "/users",
    icon: Users,
    roles: ["ADMIN"],
  },
  {
    title: "Audit Logs",
    href: "/audit-logs",
    icon: History,
    roles: ["ADMIN"],
  },
  {
    title: "Profile",
    href: "/profile",
    icon: User,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE", "VIEWER"],
  },
  {
    title: "Settings",
    href: "/settings",
    icon: Settings,
    roles: ["ADMIN"],
  },
];

export const ROLE_PERMISSIONS = {
  ADMIN: {
    assets: ["create", "read", "update", "delete"],
    bookings: ["create", "read", "update", "delete", "approve"],
    issues: ["create", "read", "update", "delete", "process"],
    maintenance: ["create", "read", "update", "delete"],
    categories: ["create", "read", "update", "delete"],
    locations: ["create", "read", "update", "delete"],
    vendors: ["create", "read", "update", "delete"],
    departments: ["create", "read", "update", "delete"],
    users: ["create", "read", "update", "delete"],
    auditLogs: ["read"],
    settings: ["read", "update"],
  },
  MANAGER: {
    assets: ["create", "read", "update"],
    bookings: ["create", "read", "update", "approve"],
    issues: ["create", "read", "update", "process"],
    maintenance: ["create", "read", "update"],
    categories: ["create", "read", "update"],
    locations: ["create", "read", "update"],
    vendors: ["create", "read", "update"],
    departments: ["read"],
    users: ["read"],
    auditLogs: [],
    settings: [],
  },
  EMPLOYEE: {
    assets: ["read"],
    bookings: ["create", "read", "cancel"],
    issues: ["create", "read"],
    maintenance: [],
    categories: [],
    locations: [],
    vendors: [],
    departments: [],
    users: [],
    auditLogs: [],
    settings: [],
  },
  VIEWER: {
    assets: ["read"],
    bookings: ["read"],
    issues: ["read"],
    maintenance: ["read"],
    categories: ["read"],
    locations: ["read"],
    vendors: ["read"],
    departments: ["read"],
    users: [],
    auditLogs: [],
    settings: [],
  },
};

export const ASSET_STATUS_OPTIONS = [
  { value: "AVAILABLE", label: "Available" },
  { value: "BOOKED", label: "Booked" },
  { value: "ISSUED", label: "Issued" },
  { value: "UNDER_MAINTENANCE", label: "Under Maintenance" },
  { value: "RETIRED", label: "Retired" },
  { value: "LOST", label: "Lost" },
];

export const ASSET_CONDITION_OPTIONS = [
  { value: "NEW", label: "New" },
  { value: "GOOD", label: "Good" },
  { value: "FAIR", label: "Fair" },
  { value: "POOR", label: "Poor" },
  { value: "DAMAGED", label: "Damaged" },
];

export const BOOKING_STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "APPROVED", label: "Approved" },
  { value: "REJECTED", label: "Rejected" },
  { value: "CANCELLED", label: "Cancelled" },
  { value: "FULFILLED", label: "Fulfilled" },
];

export const ISSUE_STATUS_OPTIONS = [
  { value: "ISSUED", label: "Issued" },
  { value: "RETURNED", label: "Returned" },
  { value: "OVERDUE", label: "Overdue" },
];

export const MAINTENANCE_STATUS_OPTIONS = [
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "IN_PROGRESS", label: "In Progress" },
  { value: "COMPLETED", label: "Completed" },
  { value: "CANCELLED", label: "Cancelled" },
];
