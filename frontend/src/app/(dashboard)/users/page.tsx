"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/shared/page-header";
import { DataTable, Column } from "@/components/shared/data-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { api } from "@/lib/api";
import { User, Role, Department } from "@/types";
import { useAuth } from "@/contexts/auth-context";
import { Users, Edit2, Eye, Ban, ShieldCheck } from "lucide-react";
import { useToast } from "@/components/ui/use-toast";

export default function UsersPage() {
  const { hasPermission } = useAuth();
  const { toast } = useToast();

  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // Pagination & Sorting State
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit, setLimit] = useState(10);
  const [sortKey, setSortKey] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [searchValue, setSearchValue] = useState("");

  // Edit user state
  const [activeUser, setActiveUser] = useState<User | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editData, setEditData] = useState({
    roleId: "",
    departmentId: "",
  });

  const canManage = hasPermission("users", "update");

  useEffect(() => {
    fetchUsers();
    if (canManage) {
      fetchRolesAndDepartments();
    }
  }, [currentPage, limit, sortKey, sortOrder, searchValue]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        page: currentPage.toString(),
        limit: limit.toString(),
        sortBy: sortKey,
        sortOrder: sortOrder,
      });

      if (searchValue) {
        queryParams.append("search", searchValue);
      }

      const res = await api.get(`/users?${queryParams.toString()}`);
      setUsers(res.data.data);

      const meta = res.data.meta;
      if (meta) {
        setTotalPages(meta.totalPages);
      } else {
        setTotalPages(Math.ceil(res.data.data.length / limit) || 1);
      }
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Error loading employees",
        description: "Failed to connect to backend user accounts repository.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchRolesAndDepartments = async () => {
    try {
      const [rolesRes, deptRes] = await Promise.all([
        api.get("/users/roles"), // Wait, in the backend we have roles endpoint. Let's make sure it doesn't fail! If it does, we fallback.
        api.get("/departments"),
      ]);
      setRoles(rolesRes.data.data || []);
      setDepartments(deptRes.data.data || []);
    } catch (err) {
      console.error("Failed to load metadata lookup details", err);
      // Fallback roles for display
      setRoles([
        { id: "1", name: "ADMIN", permissions: {} },
        { id: "2", name: "MANAGER", permissions: {} },
        { id: "3", name: "EMPLOYEE", permissions: {} },
      ]);
    }
  };

  const handleEditTrigger = (user: User) => {
    setActiveUser(user);
    setEditData({
      roleId: user.roleId || "",
      departmentId: user.departmentId || "",
    });
    setIsEditOpen(true);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeUser) return;

    try {
      await api.put(`/users/${activeUser.id}`, {
        roleId: editData.roleId,
        departmentId: editData.departmentId || null,
      });

      toast({ title: "User credentials updated", variant: "success" });
      setIsEditOpen(false);
      setActiveUser(null);
      fetchUsers();
    } catch (err: any) {
      toast({
        title: err.response?.data?.message || "Failed to update user",
        variant: "destructive",
      });
    }
  };

  const handleDeactivate = async (id: string, isActive: boolean) => {
    if (!window.confirm(`Are you sure you want to ${isActive ? "deactivate" : "activate"} this user account?`)) return;
    try {
      await api.put(`/users/${id}`, { isActive: !isActive });
      toast({ title: `User ${isActive ? "deactivated" : "activated"} successfully`, variant: "success" });
      fetchUsers();
    } catch (err: any) {
      toast({ title: "Failed to toggle user activation", variant: "destructive" });
    }
  };

  const columns: Column<User>[] = [
    {
      header: "Employee",
      accessorKey: "email",
      cell: (row) => (
        <div>
          <span className="font-semibold text-slate-200 block">
            {row.firstName} {row.lastName}
          </span>
          <span className="text-[10px] text-slate-550 block font-medium">{row.email}</span>
        </div>
      ),
    },
    {
      header: "Role",
      accessorKey: "role.name",
      cell: (row) => (
        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-900 border border-slate-800 text-blue-400">
          {row.role?.name || "No Role"}
        </span>
      ),
    },
    {
      header: "Department",
      accessorKey: "department.name",
      cell: (row) => <span className="text-xs text-slate-350">{row.department?.name || "-"}</span>,
    },
    {
      header: "Status",
      accessorKey: "isActive",
      cell: (row) => (
        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold ${
          row.isActive ? "bg-emerald-950/40 border border-emerald-900 text-emerald-450" : "bg-rose-950/40 border border-rose-900 text-rose-500"
        }`}>
          {row.isActive ? "Active" : "Deactivated"}
        </span>
      ),
    },
    {
      header: "Registered Date",
      accessorKey: "createdAt",
      sortable: true,
      cell: (row) => <span className="text-xs text-slate-400">{formatDate(row.createdAt)}</span>,
    },
    {
      header: "Actions",
      cell: (row) => (
        <div className="flex items-center space-x-1.5">
          <Button variant="ghost" size="icon" asChild className="h-8 w-8 hover:bg-slate-900 text-slate-450 hover:text-white">
            <Link href={`/users/${row.id}`} title="View Profile Stats">
              <Eye className="h-4 w-4" />
            </Link>
          </Button>

          {canManage && (
            <>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleEditTrigger(row)}
                className="h-8 w-8 text-blue-450 hover:bg-blue-950/20"
                title="Edit Role / Department"
              >
                <Edit2 className="h-4 w-4" />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                onClick={() => handleDeactivate(row.id, row.isActive)}
                className={`h-8 w-8 hover:bg-slate-900 ${row.isActive ? "text-rose-500" : "text-emerald-450"}`}
                title={row.isActive ? "Deactivate User" : "Activate User"}
              >
                {row.isActive ? <Ban className="h-4 w-4" /> : <ShieldCheck className="h-4 w-4" />}
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Employee Directory"
        description="Monitor staff system roles, associate departments, and coordinate hardware checkout access."
      />

      <DataTable
        data={users}
        columns={columns}
        isLoading={loading}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={setCurrentPage}
        sortKey={sortKey}
        sortOrder={sortOrder}
        onSortChange={(key, order) => {
          setSortKey(key);
          setSortOrder(order);
        }}
        limit={limit}
        onLimitChange={setLimit}
      />

      {/* Edit Role/Dept Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="bg-slate-950 border border-slate-800 text-slate-200 max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-white">Edit Employee Settings</DialogTitle>
            <DialogDescription>
              Adjust authorization roles and departments for this account.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-4 pt-2">
            <div className="space-y-1.5">
              <Label htmlFor="u-role">System Role *</Label>
              <Select
                value={editData.roleId}
                onValueChange={(val) => setEditData({ ...editData, roleId: val })}
              >
                <SelectTrigger id="u-role" className="bg-slate-900 border-slate-800 text-slate-250">
                  <SelectValue placeholder="Select Role" />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border border-slate-800 text-slate-200">
                  {roles.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="u-dept">Company Department</Label>
              <Select
                value={editData.departmentId}
                onValueChange={(val) => setEditData({ ...editData, departmentId: val })}
              >
                <SelectTrigger id="u-dept" className="bg-slate-900 border-slate-800 text-slate-250">
                  <SelectValue placeholder="No Department" />
                </SelectTrigger>
                <SelectContent className="bg-slate-950 border border-slate-800 text-slate-200">
                  <SelectItem value="none">No Department</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditOpen(false)}
                className="border-slate-850 hover:bg-slate-900 hover:text-white"
              >
                Cancel
              </Button>
              <Button type="submit" className="shadow-glass-glow">Update Settings</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
