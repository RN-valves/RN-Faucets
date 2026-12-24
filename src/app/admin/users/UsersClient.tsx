"use client";

import { useEffect, useState, useMemo, useCallback } from "react";
import AdminHeader from "@/components/admin/AdminHeader";
import { useAdminTheme } from "@/app/admin/layout";
import AdminButton from "@/components/admin/ui/AdminButton";
import AdminTabs from "@/components/admin/ui/AdminTabs";
import AdminDataTable, { Column } from "@/components/admin/ui/AdminDataTable";
import AdminStatusBadge from "@/components/admin/ui/AdminStatusBadge";
import { ADMIN_DEPARTMENTS } from "@/lib/adminPermissions";
import {
  ShieldCheck,
  UserCheck,
  Plus,
  Search,
  Lock,
  Key,
  Edit2,
  Trash2,
  RefreshCw,
  Mail,
  Phone,
  MapPin,
  Users,
  Building2,
  X,
  Check,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";

interface AdminUserItem {
  _id: string;
  mobile: string;
  name: string;
  email: string;
  userCode: string;
  userType: "Admin" | "Employee";
  role?: string;
  department?: string;
  reportingIds?: string[];
  permissions: string[];
  status: "Active" | "InActive";
  address?: string;
  city?: string;
  state?: string;
  zipcode?: string;
  createdBy?: string;
  createdAt: string;
}

interface RoleItem {
  _id: string;
  name: string;
  department?: string;
  description?: string;
  isSystem?: boolean;
  permissions: string[];
  userCount?: number;
  createdAt?: string;
}

interface PermissionItem {
  _id: string;
  name: string;
  label: string;
  module: string;
  action: string;
  isSystem?: boolean;
  createdAt?: string;
}

const ACTION_BADGE_STYLES: Record<string, { bg: string; color: string; border: string }> = {
  list: { bg: "rgba(14, 165, 233, 0.12)", color: "#0284C7", border: "rgba(14, 165, 233, 0.28)" },
  create: { bg: "rgba(16, 185, 129, 0.12)", color: "#059669", border: "rgba(16, 185, 129, 0.28)" },
  edit: { bg: "rgba(245, 158, 11, 0.12)", color: "#D97706", border: "rgba(245, 158, 11, 0.28)" },
  delete: { bg: "rgba(239, 68, 68, 0.12)", color: "#DC2626", border: "rgba(239, 68, 68, 0.28)" },
  excel: { bg: "rgba(139, 92, 246, 0.12)", color: "#7C3AED", border: "rgba(139, 92, 246, 0.28)" },
  special: { bg: "rgba(99, 102, 241, 0.12)", color: "#4F46E5", border: "rgba(99, 102, 241, 0.28)" },
};

function getAuthHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("rn_admin_token");
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  return headers;
}

export default function UsersClient() {
  const { theme, toggleTheme } = useAdminTheme();
  const isDark = theme === "dark";

  const [tab, setTab] = useState<"users" | "roles" | "permissions">("users");
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [roles, setRoles] = useState<RoleItem[]>([]);
  const [permissions, setPermissions] = useState<PermissionItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [deptFilter, setDeptFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [permSearch, setPermSearch] = useState("");
  const [permModuleFilter, setPermModuleFilter] = useState("All");

  // Toast / Alert feedback
  const [toast, setToast] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const showToast = useCallback((type: "success" | "error", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // ── Staff Add/Edit Modal State ──
  const [showStaffModal, setShowStaffModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<AdminUserItem | null>(null);
  const [savingStaff, setSavingStaff] = useState(false);
  const [staffError, setStaffError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pinLookupMsg, setPinLookupMsg] = useState("");
  const [staffPermSearch, setStaffPermSearch] = useState("");
  const [staffForm, setStaffForm] = useState({
    name: "",
    mobile: "",
    email: "",
    userCode: "",
    password: "",
    userType: "Employee" as "Admin" | "Employee",
    role: "Catalogue Manager",
    department: "Catalogue & Product",
    reportingIds: [] as string[],
    status: "Active" as "Active" | "InActive",
    zipcode: "",
    city: "",
    state: "",
    address: "",
    permissions: [] as string[],
  });

  // ── Role Add/Edit Modal State ──
  const [showRoleModal, setShowRoleModal] = useState(false);
  const [editingRole, setEditingRole] = useState<RoleItem | null>(null);
  const [savingRole, setSavingRole] = useState(false);
  const [roleError, setRoleError] = useState("");
  const [rolePermSearch, setRolePermSearch] = useState("");
  const [roleForm, setRoleForm] = useState({
    name: "",
    department: "Management",
    description: "",
    permissions: [] as string[],
    syncToStaff: true,
  });

  // ── Permission Add/Edit Modal State ──
  const [showPermModal, setShowPermModal] = useState(false);
  const [editingPerm, setEditingPerm] = useState<PermissionItem | null>(null);
  const [savingPerm, setSavingPerm] = useState(false);
  const [permError, setPermError] = useState("");
  const [permForm, setPermForm] = useState({
    name: "",
    label: "",
    module: "Products & Catalogue",
    action: "list",
  });

  // ── Theme Tokens ──
  const cardBg = isDark ? "#0D1117" : "#FFFFFF";
  const surfaceBg = isDark ? "#161B22" : "#F8FAFC";
  const border = isDark ? "#21262D" : "#E2E8F0";
  const inputBorder = isDark ? "#30363D" : "#CBD5E1";
  const inputBg = isDark ? "#0D1117" : "#FFFFFF";
  const textMain = isDark ? "#F0F6FC" : "#0F172A";
  const textMuted = isDark ? "#8B949E" : "#64748B";
  const accent = "#0077B6";

  const fetchAllData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = getAuthHeaders();
      const [uRes, rRes, pRes] = await Promise.all([
        fetch("/api/customers?type=Admin", { credentials: "include", headers }),
        fetch("/api/admin/roles", { credentials: "include", headers }),
        fetch("/api/admin/permissions", { credentials: "include", headers }),
      ]);
      if (uRes.ok) {
        const uData = await uRes.json();
        setUsers(uData.users || []);
      }
      if (rRes.ok) {
        const rData = await rRes.json();
        setRoles(rData.roles || []);
      }
      if (pRes.ok) {
        const pData = await pRes.json();
        setPermissions(pData.permissions || []);
      }
    } catch (err) {
      console.error("Failed to fetch admin staff/roles/permissions:", err);
      showToast("error", "Failed to load admin staff directory.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  // Group permissions by module
  const permissionModules = useMemo(() => {
    const map = new Map<string, PermissionItem[]>();
    for (const p of permissions) {
      const mod = p.module || "General";
      if (!map.has(mod)) map.set(mod, []);
      map.get(mod)!.push(p);
    }
    return Array.from(map.entries()).map(([moduleName, items]) => ({
      moduleName,
      items,
    }));
  }, [permissions]);

  const allPermissionNames = useMemo(() => permissions.map((p) => p.name), [permissions]);

  // ── Pincode Lookup Helper (exact Laravel zipcode auto-fill feel) ──
  const handlePincodeChange = async (val: string) => {
    const clean = val.replace(/\D/g, "").slice(0, 6);
    setStaffForm((prev) => ({ ...prev, zipcode: clean }));
    setPinLookupMsg("");
    if (clean.length === 6) {
      try {
        const res = await fetch(`https://api.postalpincode.in/pincode/${clean}`);
        if (res.ok) {
          const data = await res.json();
          const po = data?.[0]?.PostOffice?.[0];
          if (po) {
            setStaffForm((prev) => ({
              ...prev,
              city: po.District || po.Name || prev.city,
              state: po.State || prev.state,
            }));
            setPinLookupMsg(`Matched: ${po.District}, ${po.State}`);
          } else {
            setPinLookupMsg("PIN not found — enter City & State manually.");
          }
        }
      } catch {
        // Silent fallback to manual entry
      }
    }
  };

  const scrollPageTop = () => {
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // ── Staff Modal Handlers ──
  const handleOpenAddStaff = () => {
    const defaultRole = roles.find((r) => r.name === "Catalogue Manager") || roles[0];
    setSelectedUser(null);
    setStaffError("");
    setPinLookupMsg("");
    setShowPassword(false);
    setStaffPermSearch("");
    setStaffForm({
      name: "",
      mobile: "",
      email: "",
      userCode: "",
      password: "",
      userType: "Employee",
      role: defaultRole?.name || "Employee",
      department: defaultRole?.department || "Catalogue & Product",
      reportingIds: [],
      status: "Active",
      zipcode: "",
      city: "",
      state: "",
      address: "",
      permissions: defaultRole?.permissions ? [...defaultRole.permissions] : [],
    });
    setShowRoleModal(false);
    setShowPermModal(false);
    setShowStaffModal(true);
    scrollPageTop();
  };

  const handleOpenEditStaff = (u: AdminUserItem) => {
    const matchedRole = roles.find(
      (r) => r.name.toLowerCase() === String(u.role || "").toLowerCase()
    );
    setSelectedUser(u);
    setStaffError("");
    setPinLookupMsg("");
    setShowPassword(false);
    setStaffPermSearch("");
    setStaffForm({
      name: u.name || "",
      mobile: u.mobile || "",
      email: u.email || "",
      userCode: u.userCode || "",
      password: "",
      userType: u.userType || "Employee",
      role: u.role || "Employee",
      department: u.department || matchedRole?.department || "Management",
      reportingIds: Array.isArray(u.reportingIds) ? u.reportingIds : [],
      status: u.status === "InActive" ? "InActive" : "Active",
      zipcode: u.zipcode || "",
      city: u.city || "",
      state: u.state || "",
      address: u.address || "",
      permissions:
        u.permissions && u.permissions.length > 0
          ? [...u.permissions]
          : matchedRole?.permissions
          ? [...matchedRole.permissions]
          : [],
    });
    setShowRoleModal(false);
    setShowPermModal(false);
    setShowStaffModal(true);
    scrollPageTop();
  };

  const handleRoleSelectInStaffForm = (roleName: string) => {
    const matched = roles.find((r) => r.name === roleName);
    setStaffForm((prev) => ({
      ...prev,
      role: roleName,
      userType: roleName === "Super Admin" || roleName === "Admin" ? "Admin" : "Employee",
      department: matched?.department || prev.department,
      permissions: matched ? [...matched.permissions] : prev.permissions,
    }));
  };

  const toggleStaffPermission = (permName: string) => {
    setStaffForm((prev) => {
      const current = prev.permissions.includes("all")
        ? [...allPermissionNames]
        : [...prev.permissions];
      const next = current.includes(permName)
        ? current.filter((p) => p !== permName)
        : [...current, permName];
      return { ...prev, permissions: next };
    });
  };

  const toggleStaffModulePermissions = (modItems: PermissionItem[]) => {
    const names = modItems.map((i) => i.name);
    setStaffForm((prev) => {
      const current = prev.permissions.includes("all")
        ? [...allPermissionNames]
        : [...prev.permissions];
      const allSelected = names.every((n) => current.includes(n));
      const next = allSelected
        ? current.filter((p) => !names.includes(p))
        : Array.from(new Set([...current, ...names]));
      return { ...prev, permissions: next };
    });
  };

  const toggleReportingId = (staffId: string) => {
    setStaffForm((prev) => ({
      ...prev,
      reportingIds: prev.reportingIds.includes(staffId)
        ? prev.reportingIds.filter((id) => id !== staffId)
        : [...prev.reportingIds, staffId],
    }));
  };

  const handleSaveStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffError("");
    const cleanMobile = staffForm.mobile.replace(/\D/g, "");
    if (!staffForm.name.trim()) {
      setStaffError("Full Name is required.");
      return;
    }
    if (cleanMobile.length !== 10) {
      setStaffError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setSavingStaff(true);
    try {
      const payload = {
        ...staffForm,
        name: staffForm.name.trim(),
        mobile: cleanMobile,
        email: staffForm.email.trim(),
        userCode: staffForm.userCode.trim(),
        approvalStatus: "Approved",
      };

      const url = selectedUser ? `/api/customers/${selectedUser._id}` : "/api/customers";
      const method = selectedUser ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setStaffError(data.error || "Failed to save staff member.");
        return;
      }

      setShowStaffModal(false);
      showToast(
        "success",
        selectedUser
          ? `Updated "${staffForm.name}" successfully.`
          : `Added staff member "${staffForm.name}" successfully.`
      );
      fetchAllData();
    } catch (err: any) {
      setStaffError(err?.message || "Network error while saving staff member.");
    } finally {
      setSavingStaff(false);
    }
  };

  const handleToggleStaffStatus = async (u: AdminUserItem) => {
    const nextStatus = u.status === "Active" ? "InActive" : "Active";
    try {
      const res = await fetch(`/api/customers/${u._id}`, {
        method: "PUT",
        credentials: "include",
        headers: getAuthHeaders(),
        body: JSON.stringify({ status: nextStatus }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((item) => (item._id === u._id ? { ...item, status: nextStatus } : item))
        );
        showToast("success", `${u.name} marked as ${nextStatus}.`);
      }
    } catch {
      showToast("error", "Unable to update status.");
    }
  };

  const handleDeleteStaff = async (u: AdminUserItem) => {
    if (u.mobile === "8737029643" || u.role === "Super Admin") {
      showToast("error", "Protected Super Admin account cannot be deleted.");
      return;
    }
    if (!window.confirm(`Delete staff member "${u.name}" (${u.mobile})? This cannot be undone.`)) {
      return;
    }
    try {
      const res = await fetch(`/api/customers/${u._id}`, {
        method: "DELETE",
        credentials: "include",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        showToast("success", `Removed staff account "${u.name}".`);
        fetchAllData();
      } else {
        const d = await res.json();
        showToast("error", d.error || "Failed to delete staff member.");
      }
    } catch {
      showToast("error", "Network error deleting staff member.");
    }
  };

  // ── Role Modal Handlers ──
  const handleOpenAddRole = () => {
    setEditingRole(null);
    setRoleError("");
    setRolePermSearch("");
    setRoleForm({
      name: "",
      department: "Management",
      description: "",
      permissions: ["product-list", "order-list"],
      syncToStaff: true,
    });
    setShowStaffModal(false);
    setShowPermModal(false);
    setShowRoleModal(true);
    scrollPageTop();
  };

  const handleOpenEditRole = (r: RoleItem) => {
    setEditingRole(r);
    setRoleError("");
    setRolePermSearch("");
    setRoleForm({
      name: r.name,
      department: r.department || "Management",
      description: r.description || "",
      permissions: r.permissions.includes("all") ? ["all"] : [...r.permissions],
      syncToStaff: true,
    });
    setShowStaffModal(false);
    setShowPermModal(false);
    setShowRoleModal(true);
    scrollPageTop();
  };

  const toggleRolePermission = (permName: string) => {
    setRoleForm((prev) => {
      const current = prev.permissions.includes("all")
        ? [...allPermissionNames]
        : [...prev.permissions];
      const next = current.includes(permName)
        ? current.filter((p) => p !== permName)
        : [...current, permName];
      return { ...prev, permissions: next };
    });
  };

  const toggleRoleModulePermissions = (modItems: PermissionItem[]) => {
    const names = modItems.map((i) => i.name);
    setRoleForm((prev) => {
      const current = prev.permissions.includes("all")
        ? [...allPermissionNames]
        : [...prev.permissions];
      const allSelected = names.every((n) => current.includes(n));
      const next = allSelected
        ? current.filter((p) => !names.includes(p))
        : Array.from(new Set([...current, ...names]));
      return { ...prev, permissions: next };
    });
  };

  const handleSaveRole = async (e: React.FormEvent) => {
    e.preventDefault();
    setRoleError("");
    if (!roleForm.name.trim()) {
      setRoleError("Role / Designation name is required.");
      return;
    }
    if (roleForm.permissions.length === 0) {
      setRoleError("Please select at least 1 permission for this role.");
      return;
    }
    setSavingRole(true);
    try {
      const url = editingRole ? `/api/admin/roles/${editingRole._id}` : "/api/admin/roles";
      const method = editingRole ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: getAuthHeaders(),
        body: JSON.stringify(roleForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setRoleError(data.error || "Failed to save role.");
        return;
      }
      setShowRoleModal(false);
      showToast(
        "success",
        editingRole
          ? `Role "${roleForm.name}" updated${roleForm.syncToStaff ? " & synced to staff" : ""}.`
          : `Role "${roleForm.name}" created successfully.`
      );
      fetchAllData();
    } catch (err: any) {
      setRoleError(err?.message || "Failed to save role.");
    } finally {
      setSavingRole(false);
    }
  };

  const handleDeleteRole = async (r: RoleItem) => {
    if (r.name === "Super Admin") {
      showToast("error", "Super Admin is protected and cannot be deleted.");
      return;
    }
    if (!window.confirm(`Delete role "${r.name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/roles/${r._id}`, {
        method: "DELETE",
        credentials: "include",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        showToast("success", `Deleted role "${r.name}".`);
        fetchAllData();
      } else {
        const d = await res.json();
        showToast("error", d.error || "Failed to delete role.");
      }
    } catch {
      showToast("error", "Network error deleting role.");
    }
  };

  // ── Permission Modal Handlers ──
  const handleOpenAddPerm = () => {
    setEditingPerm(null);
    setPermError("");
    setPermForm({
      name: "",
      label: "",
      module: "Products & Catalogue",
      action: "list",
    });
    setShowStaffModal(false);
    setShowRoleModal(false);
    setShowPermModal(true);
    scrollPageTop();
  };

  const handleOpenEditPerm = (p: PermissionItem) => {
    setEditingPerm(p);
    setPermError("");
    setPermForm({
      name: p.name,
      label: p.label,
      module: p.module,
      action: p.action || "special",
    });
    setShowStaffModal(false);
    setShowRoleModal(false);
    setShowPermModal(true);
    scrollPageTop();
  };

  const handleSavePerm = async (e: React.FormEvent) => {
    e.preventDefault();
    setPermError("");
    if (!permForm.name.trim()) {
      setPermError("Permission key is required (e.g. report-export).");
      return;
    }
    setSavingPerm(true);
    try {
      const url = editingPerm
        ? `/api/admin/permissions/${editingPerm._id}`
        : "/api/admin/permissions";
      const method = editingPerm ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        credentials: "include",
        headers: getAuthHeaders(),
        body: JSON.stringify(permForm),
      });
      const data = await res.json();
      if (!res.ok) {
        setPermError(data.error || "Failed to save permission.");
        return;
      }
      setShowPermModal(false);
      showToast(
        "success",
        editingPerm ? `Permission "${permForm.name}" updated.` : `Permission "${permForm.name}" created.`
      );
      fetchAllData();
    } catch (err: any) {
      setPermError(err?.message || "Failed to save permission.");
    } finally {
      setSavingPerm(false);
    }
  };

  const handleDeletePerm = async (p: PermissionItem) => {
    if (!window.confirm(`Delete permission "${p.name}"?`)) return;
    try {
      const res = await fetch(`/api/admin/permissions/${p._id}`, {
        method: "DELETE",
        credentials: "include",
        headers: getAuthHeaders(),
      });
      if (res.ok) {
        showToast("success", `Deleted permission "${p.name}".`);
        fetchAllData();
      }
    } catch {
      showToast("error", "Failed to delete permission.");
    }
  };

  // ── Filtered Data ──
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = searchQuery.trim().toLowerCase();
      const matchQ =
        !q ||
        u.name?.toLowerCase().includes(q) ||
        u.email?.toLowerCase().includes(q) ||
        u.mobile?.includes(q) ||
        u.userCode?.toLowerCase().includes(q) ||
        u.role?.toLowerCase().includes(q) ||
        u.city?.toLowerCase().includes(q);
      const matchRole = roleFilter === "All" || (u.role || "Employee") === roleFilter;
      const matchDept = deptFilter === "All" || (u.department || "") === deptFilter;
      const matchStatus = statusFilter === "All" || (u.status || "Active") === statusFilter;
      return matchQ && matchRole && matchDept && matchStatus;
    });
  }, [users, searchQuery, roleFilter, deptFilter, statusFilter]);

  const userNameMap = useMemo(() => {
    const m = new Map<string, string>();
    for (const u of users) m.set(u._id, u.name || u.mobile);
    return m;
  }, [users]);

  const activeUsersCount = useMemo(
    () => users.filter((u) => (u.status || "Active") === "Active").length,
    [users]
  );

  // ── Shared Inline Input Styles (100% immune to globals.css * { padding: 0; margin: 0 }) ──
  const fieldStyle: React.CSSProperties = {
    width: "100%",
    height: "40px",
    padding: "8px 12px",
    borderRadius: "8px",
    border: `1px solid ${inputBorder}`,
    background: inputBg,
    color: textMain,
    fontSize: "13.5px",
    fontFamily: "'Manrope', system-ui, sans-serif",
    outline: "none",
    boxSizing: "border-box",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "12px",
    fontWeight: 700,
    color: textMuted,
    marginBottom: "6px",
    letterSpacing: "0.01em",
  };

  // ── Staff Table Columns ──
  const userColumns: Column<AdminUserItem>[] = [
    {
      header: "Staff Member",
      accessor: (u) => (
        <div style={{ display: "flex", alignItems: "center", gap: "11px" }}>
          <div
            style={{
              width: "38px",
              height: "38px",
              borderRadius: "10px",
              background:
                u.role === "Super Admin"
                  ? "linear-gradient(135deg, #0F172A 0%, #0077B6 100%)"
                  : "linear-gradient(135deg, #0077B6 0%, #00AEEF 100%)",
              color: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 800,
              fontSize: "14px",
              flexShrink: 0,
            }}
          >
            {u.name ? u.name.charAt(0).toUpperCase() : "A"}
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 700, fontSize: "13.5px", color: textMain }}>
              {u.name || "Unnamed Staff"}
            </div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                marginTop: "2px",
                fontSize: "11px",
                color: textMuted,
              }}
            >
              <span style={{ fontFamily: "monospace" }}>{u.userCode || "-"}</span>
              <span>•</span>
              <span>{u.userType}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      header: "Contact & Location",
      accessor: (u) => (
        <div style={{ fontSize: "12.5px", display: "flex", flexDirection: "column", gap: "3px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px", fontWeight: 600, color: textMain }}>
            <Phone size={12} style={{ color: accent, flexShrink: 0 }} />
            <span>{u.mobile}</span>
          </div>
          {u.email && (
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: textMuted }}>
              <Mail size={12} style={{ flexShrink: 0 }} />
              <span>{u.email}</span>
            </div>
          )}
          {(u.city || u.state) && (
            <div style={{ display: "flex", alignItems: "center", gap: "6px", color: textMuted, fontSize: "11.5px" }}>
              <MapPin size={11} style={{ flexShrink: 0 }} />
              <span>
                {[u.city, u.state].filter(Boolean).join(", ")}
                {u.zipcode ? ` - ${u.zipcode}` : ""}
              </span>
            </div>
          )}
        </div>
      ),
    },
    {
      header: "Role & Reporting",
      accessor: (u) => {
        const repNames = (u.reportingIds || [])
          .map((rid) => userNameMap.get(rid))
          .filter(Boolean);
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: "5px", alignItems: "flex-start" }}>
            <AdminStatusBadge
              status={u.role || "Employee"}
              variant={u.role === "Super Admin" ? "success" : "info"}
              isDark={isDark}
            />
            {u.department && (
              <span
                style={{
                  fontSize: "11px",
                  color: textMuted,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                <Building2 size={11} /> {u.department}
              </span>
            )}
            {repNames.length > 0 && (
              <span style={{ fontSize: "11px", color: textMuted }}>
                Reports to: <strong style={{ color: textMain }}>{repNames.join(", ")}</strong>
              </span>
            )}
          </div>
        );
      },
    },
    {
      header: "Permissions",
      accessor: (u) => {
        const isAll = u.role === "Super Admin" || u.permissions?.includes("all");
        const list = u.permissions || [];
        return (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "4px", maxWidth: "280px" }}>
            {isAll ? (
              <AdminStatusBadge
                status={`Full Access (${permissions.length || 130})`}
                variant="success"
                isDark={isDark}
              />
            ) : list.length === 0 ? (
              <span style={{ fontSize: "12px", color: textMuted, fontStyle: "italic" }}>
                Role default / none
              </span>
            ) : (
              <>
                {list.slice(0, 3).map((p) => (
                  <span
                    key={p}
                    style={{
                      fontSize: "10.5px",
                      padding: "2px 7px",
                      borderRadius: "4px",
                      background: isDark ? "#21262D" : "#F1F5F9",
                      color: isDark ? "#C9D1D9" : "#334155",
                      border: `1px solid ${border}`,
                      fontFamily: "monospace",
                    }}
                  >
                    {p}
                  </span>
                ))}
                {list.length > 3 && (
                  <span
                    style={{
                      fontSize: "10.5px",
                      padding: "2px 7px",
                      borderRadius: "4px",
                      background: "rgba(0, 119, 182, 0.12)",
                      color: accent,
                      fontWeight: 700,
                    }}
                  >
                    +{list.length - 3} more
                  </span>
                )}
              </>
            )}
          </div>
        );
      },
    },
    {
      header: "Status",
      accessor: (u) => {
        const isActive = (u.status || "Active") === "Active";
        return (
          <button
            type="button"
            onClick={() => handleToggleStaffStatus(u)}
            title="Click to toggle Active / InActive"
            style={{
              background: isActive ? "rgba(16, 185, 129, 0.14)" : "rgba(239, 68, 68, 0.14)",
              color: isActive ? "#059669" : "#DC2626",
              border: `1px solid ${isActive ? "rgba(16, 185, 129, 0.35)" : "rgba(239, 68, 68, 0.35)"}`,
              borderRadius: "999px",
              padding: "4px 11px",
              fontSize: "11.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {isActive ? "● Active" : "○ InActive"}
          </button>
        );
      },
    },
    {
      header: "Actions",
      align: "right",
      accessor: (u) => (
        <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
          <AdminButton
            variant="secondary"
            size="sm"
            icon={<Edit2 size={13} />}
            isDark={isDark}
            onClick={() => handleOpenEditStaff(u)}
          >
            Edit
          </AdminButton>
          {u.mobile !== "8737029643" && u.role !== "Super Admin" && (
            <button
              type="button"
              onClick={() => handleDeleteStaff(u)}
              title="Delete staff member"
              style={{
                height: "30px",
                width: "30px",
                borderRadius: "6px",
                border: `1px solid rgba(239, 68, 68, 0.3)`,
                background: "rgba(239, 68, 68, 0.08)",
                color: "#DC2626",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
              }}
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      ),
    },
  ];

  // Reusable Grouped Permission Matrix Picker for Staff & Role Modals
  const renderPermissionMatrixPicker = (
    selectedPerms: string[],
    searchVal: string,
    onSearchChange: (v: string) => void,
    onToggleOne: (name: string) => void,
    onToggleModule: (items: PermissionItem[]) => void,
    onSelectAll: () => void,
    onClearAll: () => void,
    extraButton?: React.ReactNode
  ) => {
    const isAllSelected =
      selectedPerms.includes("all") ||
      (allPermissionNames.length > 0 && selectedPerms.length >= allPermissionNames.length);
    const activeCount = selectedPerms.includes("all")
      ? allPermissionNames.length
      : selectedPerms.length;
    const q = searchVal.trim().toLowerCase();

    return (
      <div
        style={{
          border: `1px solid ${border}`,
          borderRadius: "10px",
          background: surfaceBg,
          overflow: "hidden",
        }}
      >
        {/* Toolbar */}
        <div
          style={{
            padding: "12px 14px",
            borderBottom: `1px solid ${border}`,
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "10px",
            background: cardBg,
          }}
        >
          <div style={{ position: "relative", flex: "1 1 220px", maxWidth: "320px" }}>
            <Search
              size={14}
              style={{
                position: "absolute",
                left: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                color: textMuted,
              }}
            />
            <input
              type="text"
              value={searchVal}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Filter permissions (e.g. product, order, excel)..."
              style={{
                ...fieldStyle,
                height: "34px",
                paddingLeft: "32px",
                fontSize: "12.5px",
              }}
            />
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
            <span
              style={{
                fontSize: "12px",
                fontWeight: 700,
                color: accent,
                background: "rgba(0, 119, 182, 0.1)",
                padding: "4px 10px",
                borderRadius: "999px",
              }}
            >
              {activeCount} / {allPermissionNames.length} selected
            </span>
            {extraButton}
            <button
              type="button"
              onClick={onSelectAll}
              style={{
                padding: "5px 10px",
                borderRadius: "6px",
                border: `1px solid ${inputBorder}`,
                background: cardBg,
                color: textMain,
                fontSize: "11.5px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Select All
            </button>
            <button
              type="button"
              onClick={onClearAll}
              style={{
                padding: "5px 10px",
                borderRadius: "6px",
                border: `1px solid ${inputBorder}`,
                background: cardBg,
                color: textMuted,
                fontSize: "11.5px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              Clear
            </button>
          </div>
        </div>

        {/* Module Groups (Full-page flow — zero nested scroll trap & zero flexbox shrink!) */}
        <div
          style={{
            padding: "16px",
            display: "flex",
            flexDirection: "column",
            gap: "14px",
          }}
        >
          {permissionModules.map(({ moduleName, items }) => {
            const visibleItems = q
              ? items.filter(
                  (p) =>
                    p.name.toLowerCase().includes(q) ||
                    p.label.toLowerCase().includes(q) ||
                    moduleName.toLowerCase().includes(q)
                )
              : items;
            if (visibleItems.length === 0) return null;

            const modSelectedCount = visibleItems.filter(
              (p) => isAllSelected || selectedPerms.includes(p.name)
            ).length;
            const modAllChecked = modSelectedCount === visibleItems.length;

            return (
              <div
                key={moduleName}
                style={{
                  background: cardBg,
                  border: `1px solid ${border}`,
                  borderRadius: "10px",
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                <div
                  style={{
                    padding: "11px 16px",
                    background: isDark ? "#161B22" : "#F1F5F9",
                    borderBottom: `1px solid ${border}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "10px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span style={{ fontSize: "13.5px", fontWeight: 800, color: textMain }}>
                      {moduleName}
                    </span>
                    <span style={{ fontSize: "12px", color: textMuted, fontWeight: 600 }}>
                      ({modSelectedCount}/{visibleItems.length})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleModule(visibleItems)}
                    style={{
                      background: "transparent",
                      border: "none",
                      color: accent,
                      fontSize: "12px",
                      fontWeight: 700,
                      cursor: "pointer",
                      padding: "3px 8px",
                    }}
                  >
                    {modAllChecked ? "Unselect Module" : "Select Module"}
                  </button>
                </div>

                <div
                  style={{
                    padding: "14px 16px",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                    gap: "10px",
                  }}
                >
                  {visibleItems.map((perm) => {
                    const checked = isAllSelected || selectedPerms.includes(perm.name);
                    const badge =
                      ACTION_BADGE_STYLES[perm.action] || ACTION_BADGE_STYLES.special;
                    return (
                      <label
                        key={perm.name}
                        style={{
                          display: "flex",
                          alignItems: "flex-start",
                          gap: "8px",
                          padding: "7px 9px",
                          borderRadius: "6px",
                          border: `1px solid ${checked ? "rgba(0, 119, 182, 0.45)" : border}`,
                          background: checked
                            ? isDark
                              ? "rgba(0, 119, 182, 0.14)"
                              : "#F0F9FF"
                            : "transparent",
                          cursor: "pointer",
                          transition: "border-color 0.15s ease, background 0.15s ease",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleOne(perm.name)}
                          style={{
                            width: "15px",
                            height: "15px",
                            marginTop: "2px",
                            accentColor: accent,
                            cursor: "pointer",
                            flexShrink: 0,
                          }}
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div
                            style={{
                              fontSize: "12px",
                              fontWeight: 600,
                              color: textMain,
                              lineHeight: 1.3,
                            }}
                          >
                            {perm.label}
                          </div>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: "5px",
                              marginTop: "3px",
                              flexWrap: "wrap",
                            }}
                          >
                            <span
                              style={{
                                fontSize: "10.5px",
                                color: textMuted,
                                fontFamily: "monospace",
                              }}
                            >
                              {perm.name}
                            </span>
                            <span
                              style={{
                                fontSize: "9.5px",
                                fontWeight: 800,
                                textTransform: "uppercase",
                                padding: "1px 5px",
                                borderRadius: "4px",
                                background: badge.bg,
                                color: badge.color,
                                border: `1px solid ${badge.border}`,
                              }}
                            >
                              {perm.action}
                            </span>
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
      <AdminHeader
        title="Admin Staff, Roles & Permissions"
        subtitle="Manage internal employees, reporting hierarchy, designations/roles, and 130+ granular module permissions."
        onRefresh={fetchAllData}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: "fixed",
            top: "20px",
            right: "24px",
            zIndex: 100000,
            padding: "12px 18px",
            borderRadius: "10px",
            background: toast.type === "success" ? "#065F46" : "#991B1B",
            color: "#FFFFFF",
            fontSize: "13.5px",
            fontWeight: 700,
            display: "flex",
            alignItems: "center",
            gap: "9px",
            boxShadow: "0 12px 32px rgba(0, 0, 0, 0.25)",
          }}
        >
          {toast.type === "success" ? <CheckCircle2 size={17} /> : <AlertCircle size={17} />}
          <span>{toast.text}</span>
        </div>
      )}

      <main
        style={{
          padding: "24px 28px 48px",
          maxWidth: "1440px",
          margin: "0 auto",
          width: "100%",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          gap: "20px",
        }}
      >
        {!showStaffModal && !showRoleModal && !showPermModal && (
          <>
        {/* Top Summary KPI Strip */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "14px",
          }}
        >
          {[
            {
              label: "Total Admin Staff",
              value: users.length,
              sub: `${activeUsersCount} Active • ${users.length - activeUsersCount} InActive`,
              icon: <Users size={19} />,
              color: "#0077B6",
            },
            {
              label: "Roles & Designations",
              value: roles.length,
              sub: `${roles.filter((r) => !r.isSystem).length} Custom • ${roles.filter((r) => r.isSystem).length} System`,
              icon: <Lock size={19} />,
              color: "#7C3AED",
            },
            {
              label: "Granular Permissions",
              value: permissions.length,
              sub: `Across ${permissionModules.length} Operational Modules`,
              icon: <Key size={19} />,
              color: "#059669",
            },
            {
              label: "Super Admins",
              value: users.filter((u) => u.role === "Super Admin").length,
              sub: "Unrestricted full system access",
              icon: <ShieldCheck size={19} />,
              color: "#D97706",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "12px",
                padding: "16px 18px",
                display: "flex",
                alignItems: "center",
                gap: "14px",
                boxShadow: isDark ? "none" : "0 1px 3px rgba(15, 23, 42, 0.04)",
              }}
            >
              <div
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "10px",
                  background: `${stat.color}18`,
                  color: stat.color,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {stat.icon}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: "12px", fontWeight: 600, color: textMuted }}>
                  {stat.label}
                </div>
                <div style={{ fontSize: "22px", fontWeight: 800, color: textMain, lineHeight: 1.2 }}>
                  {stat.value}
                </div>
                <div style={{ fontSize: "11px", color: textMuted, marginTop: "2px" }}>
                  {stat.sub}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Tabs */}
        <AdminTabs
          isDark={isDark}
          activeTab={tab}
          onChange={(t) => setTab(t as any)}
          tabs={[
            { id: "users", label: "Admin Staff Users", count: users.length, icon: <UserCheck size={16} /> },
            { id: "roles", label: "Roles & Designations", count: roles.length, icon: <Lock size={16} /> },
            { id: "permissions", label: "Permissions Matrix", count: permissions.length, icon: <Key size={16} /> },
          ]}
          rightAction={
            tab === "users" ? (
              <AdminButton
                variant="primary"
                size="md"
                icon={<Plus size={15} />}
                isDark={isDark}
                onClick={handleOpenAddStaff}
              >
                Add Staff Member
              </AdminButton>
            ) : tab === "roles" ? (
              <AdminButton
                variant="primary"
                size="md"
                icon={<Plus size={15} />}
                isDark={isDark}
                onClick={handleOpenAddRole}
              >
                Create Role / Designation
              </AdminButton>
            ) : (
              <AdminButton
                variant="primary"
                size="md"
                icon={<Plus size={15} />}
                isDark={isDark}
                onClick={handleOpenAddPerm}
              >
                Add Permission
              </AdminButton>
            )
          }
        />

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 1: ADMIN STAFF USERS (Laravel UserController + UserTable)
        ═══════════════════════════════════════════════════════════════════ */}
        {tab === "users" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Search & Filters Bar */}
            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "12px",
                padding: "14px 16px",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <div style={{ position: "relative", flex: "1 1 260px" }}>
                <Search
                  size={15}
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: textMuted,
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, mobile, email, user code, role, or city..."
                  style={{ ...fieldStyle, paddingLeft: "36px" }}
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                style={{ ...fieldStyle, width: "auto", minWidth: "175px" }}
              >
                <option value="All">All Roles ({users.length})</option>
                {roles.map((r) => (
                  <option key={r._id} value={r.name}>
                    {r.name}
                  </option>
                ))}
              </select>

              <select
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                style={{ ...fieldStyle, width: "auto", minWidth: "175px" }}
              >
                <option value="All">All Departments</option>
                {ADMIN_DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{ ...fieldStyle, width: "auto", minWidth: "130px" }}
              >
                <option value="All">All Status</option>
                <option value="Active">Active Only</option>
                <option value="InActive">InActive Only</option>
              </select>

              <AdminButton
                variant="icon"
                size="md"
                icon={<RefreshCw size={15} />}
                isDark={isDark}
                onClick={fetchAllData}
                title="Refresh staff list"
              />
            </div>

            <AdminDataTable
              isDark={isDark}
              loading={loading}
              columns={userColumns}
              data={filteredUsers}
              keyExtractor={(u) => u._id}
            />
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 2: ROLES & DESIGNATIONS (Laravel RoleController Full CRUD)
        ═══════════════════════════════════════════════════════════════════ */}
        {tab === "roles" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(380px, 1fr))",
              gap: "16px",
            }}
          >
            {roles.map((r) => {
              const isAll = r.permissions.includes("all");
              return (
                <div
                  key={r._id}
                  style={{
                    background: cardBg,
                    border: `1px solid ${border}`,
                    borderRadius: "12px",
                    padding: "20px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "14px",
                    boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.05)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      justifyContent: "space-between",
                      gap: "12px",
                    }}
                  >
                    <div>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                        <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 800, color: textMain }}>
                          {r.name}
                        </h3>
                        <span
                          style={{
                            padding: "2px 9px",
                            fontSize: "11px",
                            fontWeight: 700,
                            borderRadius: "999px",
                            background: r.isSystem
                              ? "rgba(99, 102, 241, 0.12)"
                              : "rgba(16, 185, 129, 0.12)",
                            color: r.isSystem ? "#4F46E5" : "#059669",
                            border: `1px solid ${
                              r.isSystem ? "rgba(99, 102, 241, 0.3)" : "rgba(16, 185, 129, 0.3)"
                            }`,
                          }}
                        >
                          {r.isSystem ? "System Role" : "Custom Role"}
                        </span>
                      </div>
                      {r.department && (
                        <div
                          style={{
                            fontSize: "12px",
                            color: textMuted,
                            marginTop: "4px",
                            display: "flex",
                            alignItems: "center",
                            gap: "5px",
                          }}
                        >
                          <Building2 size={12} /> {r.department}
                        </div>
                      )}
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      <AdminButton
                        variant="secondary"
                        size="sm"
                        icon={<Edit2 size={13} />}
                        isDark={isDark}
                        onClick={() => handleOpenEditRole(r)}
                      >
                        Edit
                      </AdminButton>
                      {r.name !== "Super Admin" && (
                        <button
                          type="button"
                          onClick={() => handleDeleteRole(r)}
                          title="Delete role"
                          style={{
                            height: "30px",
                            width: "30px",
                            borderRadius: "6px",
                            border: "1px solid rgba(239, 68, 68, 0.3)",
                            background: "rgba(239, 68, 68, 0.08)",
                            color: "#DC2626",
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                          }}
                        >
                          <Trash2 size={13} />
                        </button>
                      )}
                    </div>
                  </div>

                  {r.description && (
                    <p style={{ margin: 0, fontSize: "13px", color: textMuted, lineHeight: 1.5 }}>
                      {r.description}
                    </p>
                  )}

                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      fontSize: "12px",
                      fontWeight: 700,
                      color: textMain,
                    }}
                  >
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "6px",
                        background: surfaceBg,
                        border: `1px solid ${border}`,
                      }}
                    >
                      Staff Assigned: {r.userCount ?? 0}
                    </span>
                    <span
                      style={{
                        padding: "4px 10px",
                        borderRadius: "6px",
                        background: "rgba(0, 119, 182, 0.1)",
                        color: accent,
                      }}
                    >
                      {isAll
                        ? `All Permissions (${permissions.length})`
                        : `${r.permissions.length} Permissions`}
                    </span>
                  </div>

                  <div
                    style={{
                      paddingTop: "12px",
                      borderTop: `1px solid ${border}`,
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "6px",
                    }}
                  >
                    {isAll ? (
                      <span
                        style={{
                          padding: "3px 9px",
                          fontSize: "11.5px",
                          fontWeight: 700,
                          borderRadius: "5px",
                          background: "rgba(16, 185, 129, 0.12)",
                          color: "#059669",
                          border: "1px solid rgba(16, 185, 129, 0.3)",
                        }}
                      >
                        * Full Unrestricted System Control
                      </span>
                    ) : (
                      <>
                        {r.permissions.slice(0, 8).map((p) => (
                          <span
                            key={p}
                            style={{
                              padding: "2px 8px",
                              fontSize: "11px",
                              fontWeight: 600,
                              fontFamily: "monospace",
                              borderRadius: "5px",
                              background: surfaceBg,
                              color: textMain,
                              border: `1px solid ${border}`,
                            }}
                          >
                            {p}
                          </span>
                        ))}
                        {r.permissions.length > 8 && (
                          <span
                            style={{
                              padding: "2px 8px",
                              fontSize: "11px",
                              fontWeight: 700,
                              borderRadius: "5px",
                              background: "rgba(0, 119, 182, 0.12)",
                              color: accent,
                            }}
                          >
                            +{r.permissions.length - 8} more
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════
            TAB 3: PERMISSIONS MATRIX (Laravel PermissionController Full CRUD)
        ═══════════════════════════════════════════════════════════════════ */}
        {tab === "permissions" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {/* Search + Module filter */}
            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "12px",
                padding: "14px 16px",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <div style={{ position: "relative", flex: "1 1 260px" }}>
                <Search
                  size={15}
                  style={{
                    position: "absolute",
                    left: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: textMuted,
                  }}
                />
                <input
                  type="text"
                  value={permSearch}
                  onChange={(e) => setPermSearch(e.target.value)}
                  placeholder="Search 130+ permissions by key or label (e.g. product-excel-upload)..."
                  style={{ ...fieldStyle, paddingLeft: "36px" }}
                />
              </div>

              <select
                value={permModuleFilter}
                onChange={(e) => setPermModuleFilter(e.target.value)}
                style={{ ...fieldStyle, width: "auto", minWidth: "220px" }}
              >
                <option value="All">All Modules ({permissionModules.length})</option>
                {permissionModules.map((m) => (
                  <option key={m.moduleName} value={m.moduleName}>
                    {m.moduleName} ({m.items.length})
                  </option>
                ))}
              </select>
            </div>

            {/* Module Cards */}
            {permissionModules
              .filter((m) => permModuleFilter === "All" || m.moduleName === permModuleFilter)
              .map(({ moduleName, items }) => {
                const q = permSearch.trim().toLowerCase();
                const visible = q
                  ? items.filter(
                      (p) =>
                        p.name.toLowerCase().includes(q) ||
                        p.label.toLowerCase().includes(q) ||
                        moduleName.toLowerCase().includes(q)
                    )
                  : items;
                if (visible.length === 0) return null;

                return (
                  <div
                    key={moduleName}
                    style={{
                      background: cardBg,
                      border: `1px solid ${border}`,
                      borderRadius: "12px",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        padding: "14px 18px",
                        background: surfaceBg,
                        borderBottom: `1px solid ${border}`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                      }}
                    >
                      <h3 style={{ margin: 0, fontSize: "14.5px", fontWeight: 800, color: textMain }}>
                        {moduleName}
                      </h3>
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 700,
                          color: accent,
                          background: "rgba(0, 119, 182, 0.1)",
                          padding: "3px 10px",
                          borderRadius: "999px",
                        }}
                      >
                        {visible.length} permissions
                      </span>
                    </div>

                    <div
                      style={{
                        padding: "16px 18px",
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fill, minmax(270px, 1fr))",
                        gap: "10px",
                      }}
                    >
                      {visible.map((perm) => {
                        const badge =
                          ACTION_BADGE_STYLES[perm.action] || ACTION_BADGE_STYLES.special;
                        return (
                          <div
                            key={perm._id}
                            style={{
                              padding: "11px 13px",
                              borderRadius: "8px",
                              background: surfaceBg,
                              border: `1px solid ${border}`,
                              display: "flex",
                              alignItems: "flex-start",
                              justifyContent: "space-between",
                              gap: "10px",
                            }}
                          >
                            <div style={{ minWidth: 0 }}>
                              <div style={{ fontSize: "13px", fontWeight: 700, color: textMain }}>
                                {perm.label}
                              </div>
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "6px",
                                  marginTop: "4px",
                                  flexWrap: "wrap",
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: "11px",
                                    fontFamily: "monospace",
                                    color: textMuted,
                                  }}
                                >
                                  {perm.name}
                                </span>
                                <span
                                  style={{
                                    fontSize: "9.5px",
                                    fontWeight: 800,
                                    textTransform: "uppercase",
                                    padding: "1px 6px",
                                    borderRadius: "4px",
                                    background: badge.bg,
                                    color: badge.color,
                                    border: `1px solid ${badge.border}`,
                                  }}
                                >
                                  {perm.action}
                                </span>
                              </div>
                            </div>

                            <div style={{ display: "flex", alignItems: "center", gap: "4px", flexShrink: 0 }}>
                              <button
                                type="button"
                                onClick={() => handleOpenEditPerm(perm)}
                                title="Edit permission"
                                style={{
                                  width: "26px",
                                  height: "26px",
                                  borderRadius: "5px",
                                  border: `1px solid ${border}`,
                                  background: cardBg,
                                  color: textMuted,
                                  display: "inline-flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  cursor: "pointer",
                                }}
                              >
                                <Edit2 size={12} />
                              </button>
                              {!perm.isSystem && (
                                <button
                                  type="button"
                                  onClick={() => handleDeletePerm(perm)}
                                  title="Delete custom permission"
                                  style={{
                                    width: "26px",
                                    height: "26px",
                                    borderRadius: "5px",
                                    border: "1px solid rgba(239, 68, 68, 0.3)",
                                    background: "rgba(239, 68, 68, 0.08)",
                                    color: "#DC2626",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    cursor: "pointer",
                                  }}
                                >
                                  <Trash2 size={12} />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
          </>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════
            FULL PAGE 1: ADD / EDIT ADMIN STAFF MEMBER (Laravel admin/users/create.blade.php)
        ═══════════════════════════════════════════════════════════════════════ */}
        {showStaffModal && (
          <form
            onSubmit={handleSaveStaff}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              width: "100%",
            }}
          >
            {/* Full-Page Top Action Header */}
            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                padding: "18px 22px",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "14px",
                boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.05)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowStaffModal(false);
                    scrollPageTop();
                  }}
                  style={{
                    height: "38px",
                    padding: "0 14px",
                    borderRadius: "8px",
                    border: `1px solid ${inputBorder}`,
                    background: surfaceBg,
                    color: textMain,
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                  }}
                >
                  <ArrowLeft size={15} />
                  <span>Back to Staff List</span>
                </button>
                <div>
                  <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: textMain }}>
                    {selectedUser
                      ? `Edit Staff Member — ${selectedUser.name}`
                      : "Create New Admin Staff Member"}
                  </h2>
                  <p style={{ margin: "2px 0 0", fontSize: "12.5px", color: textMuted }}>
                    Home &rsaquo; Users &rsaquo; {selectedUser ? "Edit Staff" : "Create Staff"}
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowStaffModal(false);
                    scrollPageTop();
                  }}
                  style={{
                    height: "40px",
                    padding: "0 18px",
                    borderRadius: "8px",
                    border: `1px solid ${inputBorder}`,
                    background: cardBg,
                    color: textMain,
                    fontSize: "13.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingStaff}
                  style={{
                    height: "40px",
                    padding: "0 22px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#0077B6",
                    color: "#FFFFFF",
                    fontSize: "13.5px",
                    fontWeight: 700,
                    cursor: savingStaff ? "wait" : "pointer",
                    opacity: savingStaff ? 0.75 : 1,
                    boxShadow: "0 4px 12px rgba(0, 119, 182, 0.25)",
                  }}
                >
                  {savingStaff
                    ? "Saving..."
                    : selectedUser
                    ? "Update Staff Member"
                    : "Save Staff Member"}
                </button>
              </div>
            </div>

            {staffError && (
              <div
                style={{
                  padding: "13px 16px",
                  borderRadius: "10px",
                  background: "rgba(239, 68, 68, 0.1)",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  color: "#DC2626",
                  fontSize: "13.5px",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: "9px",
                }}
              >
                <AlertCircle size={17} />
                <span>{staffError}</span>
              </div>
            )}

            {/* Card 1: Basic & Account Credentials */}
            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                padding: "22px 24px",
                boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.04)",
              }}
            >
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                  color: accent,
                  marginBottom: "16px",
                  paddingBottom: "10px",
                  borderBottom: `1px solid ${border}`,
                }}
              >
                1. Employee Identity &amp; Account Credentials
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: "16px",
                }}
              >
                    <div>
                      <label style={labelStyle}>Full Name *</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Rahul Sharma"
                        value={staffForm.name}
                        onChange={(e) => setStaffForm({ ...staffForm, name: e.target.value })}
                        style={fieldStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Mobile Number (10 digits) *</label>
                      <input
                        type="text"
                        required
                        maxLength={10}
                        placeholder="e.g. 9876543210"
                        value={staffForm.mobile}
                        onChange={(e) =>
                          setStaffForm({
                            ...staffForm,
                            mobile: e.target.value.replace(/\D/g, "").slice(0, 10),
                          })
                        }
                        style={fieldStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>Email Address</label>
                      <input
                        type="email"
                        placeholder="e.g. staff@rnvalves.com"
                        value={staffForm.email}
                        onChange={(e) => setStaffForm({ ...staffForm, email: e.target.value })}
                        style={fieldStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>User Code (Optional)</label>
                      <input
                        type="text"
                        placeholder="Auto-generated if blank"
                        value={staffForm.userCode}
                        onChange={(e) => setStaffForm({ ...staffForm, userCode: e.target.value })}
                        style={fieldStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>
                        {selectedUser ? "New Password (Optional)" : "Login Password (Defaults to Mobile)"}
                      </label>
                      <div style={{ position: "relative" }}>
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder={selectedUser ? "Leave blank to keep existing" : "Leave blank to use mobile"}
                          value={staffForm.password}
                          onChange={(e) => setStaffForm({ ...staffForm, password: e.target.value })}
                          style={{ ...fieldStyle, paddingRight: "38px" }}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((p) => !p)}
                          style={{
                            position: "absolute",
                            right: "8px",
                            top: "50%",
                            transform: "translateY(-50%)",
                            background: "none",
                            border: "none",
                            color: textMuted,
                            cursor: "pointer",
                            display: "flex",
                            alignItems: "center",
                            padding: "4px",
                          }}
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label style={labelStyle}>Account Status</label>
                      <select
                        value={staffForm.status}
                        onChange={(e) =>
                          setStaffForm({
                            ...staffForm,
                            status: e.target.value as "Active" | "InActive",
                          })
                        }
                        style={fieldStyle}
                      >
                        <option value="Active">Active</option>
                        <option value="InActive">InActive</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Card 2: Role, Department & Reporting Hierarchy */}
                <div
                  style={{
                    background: cardBg,
                    border: `1px solid ${border}`,
                    borderRadius: "14px",
                    padding: "22px 24px",
                    boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.04)",
                  }}
                >
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      color: accent,
                      marginBottom: "16px",
                      paddingBottom: "10px",
                      borderBottom: `1px solid ${border}`,
                    }}
                  >
                    2. Role, Department &amp; Reporting Hierarchy
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                      gap: "16px",
                      marginBottom: "16px",
                    }}
                  >
                    <div>
                      <label style={labelStyle}>Assigned Role / Designation *</label>
                      <select
                        value={staffForm.role}
                        onChange={(e) => handleRoleSelectInStaffForm(e.target.value)}
                        style={fieldStyle}
                      >
                        {roles.map((r) => (
                          <option key={r._id} value={r.name}>
                            {r.name}
                          </option>
                        ))}
                        {!roles.some((r) => r.name === staffForm.role) && (
                          <option value={staffForm.role}>{staffForm.role}</option>
                        )}
                      </select>
                    </div>

                    <div>
                      <label style={labelStyle}>Department</label>
                      <select
                        value={staffForm.department}
                        onChange={(e) => setStaffForm({ ...staffForm, department: e.target.value })}
                        style={fieldStyle}
                      >
                        {ADMIN_DEPARTMENTS.map((dept) => (
                          <option key={dept} value={dept}>
                            {dept}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label style={labelStyle}>Account Type</label>
                      <select
                        value={staffForm.userType}
                        onChange={(e) =>
                          setStaffForm({
                            ...staffForm,
                            userType: e.target.value as "Admin" | "Employee",
                          })
                        }
                        style={fieldStyle}
                      >
                        <option value="Employee">Employee</option>
                        <option value="Admin">Admin</option>
                      </select>
                    </div>
                  </div>

                  {/* Reporting To (Laravel reporting_ids[] multi-select) */}
                  <div>
                    <label style={labelStyle}>
                      Reporting To (Select Managers / Supervisors)
                    </label>
                    <div
                      style={{
                        border: `1px solid ${inputBorder}`,
                        borderRadius: "8px",
                        padding: "10px 12px",
                        background: surfaceBg,
                        display: "flex",
                        flexWrap: "wrap",
                        gap: "8px",
                        maxHeight: "120px",
                        overflowY: "auto",
                      }}
                    >
                      {users
                        .filter((u) => !selectedUser || u._id !== selectedUser._id)
                        .map((emp) => {
                          const isPicked = staffForm.reportingIds.includes(emp._id);
                          return (
                            <button
                              key={emp._id}
                              type="button"
                              onClick={() => toggleReportingId(emp._id)}
                              style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "5px 11px",
                                borderRadius: "999px",
                                fontSize: "12px",
                                fontWeight: 700,
                                cursor: "pointer",
                                border: `1px solid ${isPicked ? accent : inputBorder}`,
                                background: isPicked ? accent : cardBg,
                                color: isPicked ? "#FFFFFF" : textMain,
                                transition: "all 0.15s ease",
                              }}
                            >
                              {isPicked && <Check size={12} />}
                              <span>{emp.name || emp.mobile}</span>
                              <span style={{ opacity: 0.72, fontSize: "10.5px" }}>
                                ({emp.role || "Staff"})
                              </span>
                            </button>
                          );
                        })}
                      {users.length <= 1 && (
                        <span style={{ fontSize: "12px", color: textMuted }}>
                          No other staff members available yet.
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Card 3: Location & Address (Laravel Pincode/City/State/Address) */}
                <div
                  style={{
                    background: cardBg,
                    border: `1px solid ${border}`,
                    borderRadius: "14px",
                    padding: "22px 24px",
                    boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.04)",
                  }}
                >
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      color: accent,
                      marginBottom: "16px",
                      paddingBottom: "10px",
                      borderBottom: `1px solid ${border}`,
                    }}
                  >
                    3. Location &amp; Address
                  </div>
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                      gap: "16px",
                      marginBottom: "16px",
                    }}
                  >
                    <div>
                      <label style={labelStyle}>Zip / PIN Code (Auto-fills City & State)</label>
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="e.g. 201010"
                        value={staffForm.zipcode}
                        onChange={(e) => handlePincodeChange(e.target.value)}
                        style={fieldStyle}
                      />
                      {pinLookupMsg && (
                        <div style={{ fontSize: "11px", color: accent, marginTop: "4px", fontWeight: 600 }}>
                          {pinLookupMsg}
                        </div>
                      )}
                    </div>

                    <div>
                      <label style={labelStyle}>City</label>
                      <input
                        type="text"
                        placeholder="e.g. Ghaziabad"
                        value={staffForm.city}
                        onChange={(e) => setStaffForm({ ...staffForm, city: e.target.value })}
                        style={fieldStyle}
                      />
                    </div>

                    <div>
                      <label style={labelStyle}>State</label>
                      <input
                        type="text"
                        placeholder="e.g. Uttar Pradesh"
                        value={staffForm.state}
                        onChange={(e) => setStaffForm({ ...staffForm, state: e.target.value })}
                        style={fieldStyle}
                      />
                    </div>
                  </div>

                  <div>
                    <label style={labelStyle}>Full Address</label>
                    <textarea
                      rows={2}
                      placeholder="Street, office / residential address..."
                      value={staffForm.address}
                      onChange={(e) => setStaffForm({ ...staffForm, address: e.target.value })}
                      style={{
                        ...fieldStyle,
                        height: "auto",
                        minHeight: "68px",
                        padding: "10px 12px",
                        resize: "vertical",
                      }}
                    />
                  </div>
                </div>

                {/* Card 4: Granular Module-Wise Permissions Matrix */}
                <div
                  style={{
                    background: cardBg,
                    border: `1px solid ${border}`,
                    borderRadius: "14px",
                    padding: "22px 24px",
                    boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.04)",
                  }}
                >
                  <div
                    style={{
                      fontSize: "13px",
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.06em",
                      color: accent,
                      marginBottom: "14px",
                    }}
                  >
                    4. Configurable Granular Permissions (Laravel Spatie Matrix)
                  </div>
                  {renderPermissionMatrixPicker(
                    staffForm.permissions,
                    staffPermSearch,
                    setStaffPermSearch,
                    toggleStaffPermission,
                    toggleStaffModulePermissions,
                    () => setStaffForm((p) => ({ ...p, permissions: ["all"] })),
                    () => setStaffForm((p) => ({ ...p, permissions: [] })),
                    <button
                      type="button"
                      onClick={() => handleRoleSelectInStaffForm(staffForm.role)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: "6px",
                        border: `1px solid ${inputBorder}`,
                        background: cardBg,
                        color: accent,
                        fontSize: "11.5px",
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "4px",
                      }}
                    >
                      <RotateCcw size={12} /> Role Defaults
                    </button>
                  )}
                </div>

              {/* Sticky Bottom Action Bar */}
              <div
                style={{
                  position: "sticky",
                  bottom: "16px",
                  zIndex: 30,
                  padding: "14px 22px",
                  borderRadius: "12px",
                  border: `1px solid ${border}`,
                  background: cardBg,
                  boxShadow: "0 12px 32px rgba(15, 23, 42, 0.14)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                  flexWrap: "wrap",
                }}
              >
                <span style={{ fontSize: "13px", color: textMuted, fontWeight: 600 }}>
                  {selectedUser
                    ? `Editing ${selectedUser.name} (${selectedUser.mobile})`
                    : "Review details and permissions before saving staff member."}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setShowStaffModal(false);
                      scrollPageTop();
                    }}
                    style={{
                      height: "40px",
                      padding: "0 20px",
                      borderRadius: "8px",
                      border: `1px solid ${inputBorder}`,
                      background: cardBg,
                      color: textMain,
                      fontSize: "13.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingStaff}
                    style={{
                      height: "40px",
                      padding: "0 24px",
                      borderRadius: "8px",
                      border: "none",
                      background: "#0077B6",
                      color: "#FFFFFF",
                      fontSize: "13.5px",
                      fontWeight: 700,
                      cursor: savingStaff ? "wait" : "pointer",
                      opacity: savingStaff ? 0.75 : 1,
                      boxShadow: "0 4px 12px rgba(0, 119, 182, 0.25)",
                    }}
                  >
                    {savingStaff
                      ? "Saving..."
                      : selectedUser
                      ? "Update Staff Member"
                      : "Save Staff Member"}
                  </button>
                </div>
              </div>
          </form>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════
            FULL PAGE 2: CREATE / EDIT ROLE & SYNC PERMISSIONS (Laravel RoleController)
        ═══════════════════════════════════════════════════════════════════════ */}
        {showRoleModal && (
          <form
            onSubmit={handleSaveRole}
            style={{ display: "flex", flexDirection: "column", gap: "20px", width: "100%" }}
          >
            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                padding: "18px 22px",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: "14px",
                boxShadow: isDark ? "none" : "0 1px 4px rgba(15, 23, 42, 0.05)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowRoleModal(false);
                    scrollPageTop();
                  }}
                  style={{
                    height: "38px",
                    padding: "0 14px",
                    borderRadius: "8px",
                    border: `1px solid ${inputBorder}`,
                    background: surfaceBg,
                    color: textMain,
                    fontSize: "13px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                  }}
                >
                  <ArrowLeft size={15} />
                  <span>Back to Roles</span>
                </button>
                <div>
                  <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: textMain }}>
                    {editingRole
                      ? `Edit Role / Designation — ${editingRole.name}`
                      : "Create New Role / Designation"}
                  </h2>
                  <p style={{ margin: "2px 0 0", fontSize: "12.5px", color: textMuted }}>
                    Select at least 1 permission to define the access scope for this role.
                  </p>
                </div>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                <button
                  type="button"
                  onClick={() => {
                    setShowRoleModal(false);
                    scrollPageTop();
                  }}
                  style={{
                    height: "40px",
                    padding: "0 18px",
                    borderRadius: "8px",
                    border: `1px solid ${inputBorder}`,
                    background: cardBg,
                    color: textMain,
                    fontSize: "13.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingRole}
                  style={{
                    height: "40px",
                    padding: "0 22px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#0077B6",
                    color: "#FFFFFF",
                    fontSize: "13.5px",
                    fontWeight: 700,
                    cursor: savingRole ? "wait" : "pointer",
                    opacity: savingRole ? 0.75 : 1,
                  }}
                >
                  {savingRole ? "Saving..." : editingRole ? "Update Role" : "Create Role"}
                </button>
              </div>
            </div>

            {roleError && (
              <div
                style={{
                  padding: "13px 16px",
                  borderRadius: "10px",
                  background: "rgba(239, 68, 68, 0.1)",
                  border: "1px solid rgba(239, 68, 68, 0.35)",
                  color: "#DC2626",
                  fontSize: "13.5px",
                  fontWeight: 600,
                  display: "flex",
                  alignItems: "center",
                  gap: "9px",
                }}
              >
                <AlertCircle size={17} />
                <span>{roleError}</span>
              </div>
            )}

            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                padding: "22px 24px",
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }}
            >
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                  gap: "16px",
                }}
              >
                <div>
                  <label style={labelStyle}>Role / Designation Name *</label>
                  <input
                    type="text"
                    required
                    disabled={editingRole?.name === "Super Admin"}
                    placeholder="e.g. Warehouse Supervisor"
                    value={roleForm.name}
                    onChange={(e) => setRoleForm({ ...roleForm, name: e.target.value })}
                    style={fieldStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Department</label>
                  <select
                    value={roleForm.department}
                    onChange={(e) => setRoleForm({ ...roleForm, department: e.target.value })}
                    style={fieldStyle}
                  >
                    {ADMIN_DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label style={labelStyle}>Role Description</label>
                <input
                  type="text"
                  placeholder="Short summary of responsibilities..."
                  value={roleForm.description}
                  onChange={(e) => setRoleForm({ ...roleForm, description: e.target.value })}
                  style={fieldStyle}
                />
              </div>

              {editingRole && (
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "9px",
                    padding: "11px 14px",
                    borderRadius: "8px",
                    background: surfaceBg,
                    border: `1px solid ${border}`,
                    fontSize: "13px",
                    fontWeight: 600,
                    color: textMain,
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={roleForm.syncToStaff}
                    onChange={(e) =>
                      setRoleForm({ ...roleForm, syncToStaff: e.target.checked })
                    }
                    style={{ width: "16px", height: "16px", accentColor: accent }}
                  />
                  <span>
                    Sync updated permissions automatically to all staff assigned to &ldquo;{editingRole.name}&rdquo;
                  </span>
                </label>
              )}
            </div>

            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                padding: "22px 24px",
              }}
            >
              <label style={{ ...labelStyle, fontSize: "13px", color: accent, textTransform: "uppercase", marginBottom: "14px" }}>
                Assigned Permissions (Select at least 1) *
              </label>
              {renderPermissionMatrixPicker(
                roleForm.permissions,
                rolePermSearch,
                setRolePermSearch,
                toggleRolePermission,
                toggleRoleModulePermissions,
                () => setRoleForm((p) => ({ ...p, permissions: ["all"] })),
                () => setRoleForm((p) => ({ ...p, permissions: [] }))
              )}
            </div>

            <div
              style={{
                position: "sticky",
                bottom: "16px",
                zIndex: 30,
                padding: "14px 22px",
                borderRadius: "12px",
                border: `1px solid ${border}`,
                background: cardBg,
                boxShadow: "0 12px 32px rgba(15, 23, 42, 0.14)",
                display: "flex",
                alignItems: "center",
                justifyContent: "flex-end",
                gap: "12px",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setShowRoleModal(false);
                  scrollPageTop();
                }}
                style={{
                  height: "40px",
                  padding: "0 20px",
                  borderRadius: "8px",
                  border: `1px solid ${inputBorder}`,
                  background: cardBg,
                  color: textMain,
                  fontSize: "13.5px",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingRole}
                style={{
                  height: "40px",
                  padding: "0 24px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#0077B6",
                  color: "#FFFFFF",
                  fontSize: "13.5px",
                  fontWeight: 700,
                  cursor: savingRole ? "wait" : "pointer",
                  opacity: savingRole ? 0.75 : 1,
                }}
              >
                {savingRole ? "Saving..." : editingRole ? "Update Role" : "Create Role"}
              </button>
            </div>
          </form>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════
            FULL PAGE 3: CREATE / EDIT PERMISSION (Laravel PermissionController)
        ═══════════════════════════════════════════════════════════════════════ */}
        {showPermModal && (
          <form
            onSubmit={handleSavePerm}
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "20px",
              maxWidth: "760px",
              width: "100%",
            }}
          >
            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                padding: "18px 22px",
                display: "flex",
                alignItems: "center",
                gap: "14px",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setShowPermModal(false);
                  scrollPageTop();
                }}
                style={{
                  height: "38px",
                  padding: "0 14px",
                  borderRadius: "8px",
                  border: `1px solid ${inputBorder}`,
                  background: surfaceBg,
                  color: textMain,
                  fontSize: "13px",
                  fontWeight: 700,
                  cursor: "pointer",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                }}
              >
                <ArrowLeft size={15} />
                <span>Back to Permissions</span>
              </button>
              <h2 style={{ margin: 0, fontSize: "20px", fontWeight: 800, color: textMain }}>
                {editingPerm ? "Edit Permission" : "Create New Permission"}
              </h2>
            </div>

            <div
              style={{
                background: cardBg,
                border: `1px solid ${border}`,
                borderRadius: "14px",
                padding: "24px",
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }}
            >
              {permError && (
                <div
                  style={{
                    padding: "11px 14px",
                    borderRadius: "8px",
                    background: "rgba(239, 68, 68, 0.1)",
                    border: "1px solid rgba(239, 68, 68, 0.35)",
                    color: "#DC2626",
                    fontSize: "13px",
                    fontWeight: 600,
                  }}
                >
                  {permError}
                </div>
              )}

              <div>
                <label style={labelStyle}>Permission Key (Spatie slug) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. report-export or dealer-approve"
                  value={permForm.name}
                  onChange={(e) => setPermForm({ ...permForm, name: e.target.value })}
                  style={{ ...fieldStyle, fontFamily: "monospace" }}
                />
              </div>

              <div>
                <label style={labelStyle}>Display Label *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Export Sales Reports"
                  value={permForm.label}
                  onChange={(e) => setPermForm({ ...permForm, label: e.target.value })}
                  style={fieldStyle}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
                <div>
                  <label style={labelStyle}>Module Group</label>
                  <input
                    type="text"
                    list="rn-perm-module-list"
                    value={permForm.module}
                    onChange={(e) => setPermForm({ ...permForm, module: e.target.value })}
                    style={fieldStyle}
                  />
                  <datalist id="rn-perm-module-list">
                    {permissionModules.map((m) => (
                      <option key={m.moduleName} value={m.moduleName} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label style={labelStyle}>Action Type</label>
                  <select
                    value={permForm.action}
                    onChange={(e) => setPermForm({ ...permForm, action: e.target.value })}
                    style={fieldStyle}
                  >
                    <option value="list">List / View</option>
                    <option value="create">Create</option>
                    <option value="edit">Edit</option>
                    <option value="delete">Delete</option>
                    <option value="excel">Excel / Bulk</option>
                    <option value="special">Special</option>
                  </select>
                </div>
              </div>

              <div
                style={{
                  paddingTop: "16px",
                  borderTop: `1px solid ${border}`,
                  display: "flex",
                  justifyContent: "flex-end",
                  gap: "12px",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setShowPermModal(false);
                    scrollPageTop();
                  }}
                  style={{
                    height: "40px",
                    padding: "0 20px",
                    borderRadius: "8px",
                    border: `1px solid ${inputBorder}`,
                    background: cardBg,
                    color: textMain,
                    fontSize: "13.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingPerm}
                  style={{
                    height: "40px",
                    padding: "0 24px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#0077B6",
                    color: "#FFFFFF",
                    fontSize: "13.5px",
                    fontWeight: 700,
                    cursor: savingPerm ? "wait" : "pointer",
                  }}
                >
                  {savingPerm ? "Saving..." : editingPerm ? "Update Permission" : "Create Permission"}
                </button>
              </div>
            </div>
          </form>
        )}
      </main>
    </div>
  );
}
