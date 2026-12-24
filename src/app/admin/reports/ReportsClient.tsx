"use client";

import { useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import AdminHeader from "@/components/admin/AdminHeader";
import { useAdminTheme } from "@/app/admin/layout";
import AdminShimmer from "@/components/admin/ui/AdminShimmer";
import {
  FileSpreadsheet,
  FileText,
  Filter,
  RotateCcw,
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  X,
  Check,
  ChevronDown,
  Eye,
} from "lucide-react";

// ── Types ──
interface GlobalSummary {
  totalOrders: number;
  totalProducts: number;
  totalRemarks: number;
  totalRevenue: number;
}

interface OrderReportItem {
  _id?: string;
  id: string;
  legacyId?: number;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  shippingAddress?: {
    firstName?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    state?: string;
    pinCode?: string;
  };
  items?: {
    name: string;
    code?: string;
    productCode?: string;
    color?: string;
    size?: string;
    price: number;
    quantity: number;
    totalAmount?: number;
    image?: string;
  }[];
  totalAmount: number;
  discountCode?: string;
  discountAmount?: number;
  shippingAmount?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  status?: string;
  courierPartner?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  transportDetails?: {
    transportName?: string;
    trackingNumber?: string;
    trackingUrl?: string;
  };
  deliveredAt?: string;
  updatedAt?: string;
  orderDate?: string;
  createdAt: string;
}

interface RemarkLogItem {
  _id?: string;
  id?: string;
  legacyId?: number;
  customerName: string;
  customerMobile: string;
  adminUserName: string;
  remark: string;
  message: string;
  logableType?: string;
  createdAt: string;
}

function formatLaravelOrderDate(dateStr?: string): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
  return `${get("day")}-${get("month")}-${get("year")} ${get("hour")}:${get("minute")} ${get("dayPeriod").toUpperCase()}`;
}

function formatPowerGridDate(dateStr?: string): string {
  if (!dateStr) return "-";
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return dateStr;
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(d);
  const get = (t: string) => parts.find((p) => p.type === t)?.value || "";
  return `${get("day")} ${get("month")} ${get("year")}, ${get("hour")}:${get("minute")}:${get("second")}`;
}

// ── Reusable Select2-Style Multi-Select Component (Matching Laravel classic Select2) ──
function MultiSelectBox({
  label,
  options,
  selected,
  onChange,
  placeholder = "Select options...",
  includeAllOption = false,
  isDark,
}: {
  label?: string;
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (vals: string[]) => void;
  placeholder?: string;
  includeAllOption?: boolean;
  isDark: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [filterText, setFilterText] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  const border = isDark ? "#30363D" : "#CED4DA";
  const bg = isDark ? "#161B22" : "#FFFFFF";
  const textMain = isDark ? "#F0F6FC" : "#212529";
  const textMuted = isDark ? "#8B949E" : "#6C757D";
  const chipBg = isDark ? "#21262D" : "#E9ECEF";
  const hoverBg = isDark ? "#21262D" : "#F1F5F9";

  const toggleVal = (val: string) => {
    if (val === "all") {
      onChange(selected.includes("all") ? [] : ["all"]);
      return;
    }
    const withoutAll = selected.filter((v) => v !== "all");
    if (withoutAll.includes(val)) {
      onChange(withoutAll.filter((v) => v !== val));
    } else {
      onChange([...withoutAll, val]);
    }
  };

  const filteredOpts = (options || []).filter((o) =>
    String(o?.label || "").toLowerCase().includes(filterText.trim().toLowerCase())
  );

  const labelFor = (val: string) => {
    if (val === "all") return "All";
    return (options || []).find((o) => o.value === val)?.label || val;
  };

  return (
    <div ref={containerRef} style={{ position: "relative", width: "100%" }}>
      {label && (
        <label
          style={{
            display: "block",
            fontSize: "12.5px",
            fontWeight: 600,
            color: textMain,
            marginBottom: "6px",
          }}
        >
          {label}
        </label>
      )}
      <div
        onClick={() => setOpen((p) => !p)}
        style={{
          minHeight: "38px",
          padding: "4px 28px 4px 8px",
          borderRadius: "4px",
          border: `1px solid ${open ? "#0EA5E9" : border}`,
          background: bg,
          color: textMain,
          cursor: "pointer",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: "4px",
          position: "relative",
          boxSizing: "border-box",
        }}
      >
        {selected.length === 0 ? (
          <span style={{ fontSize: "13px", color: textMuted, padding: "2px 4px" }}>
            {placeholder}
          </span>
        ) : (
          selected.map((val) => (
            <span
              key={val}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                background: chipBg,
                border: `1px solid ${border}`,
                borderRadius: "3px",
                padding: "1px 6px",
                fontSize: "12px",
                fontWeight: 600,
                color: textMain,
              }}
            >
              <span>{labelFor(val)}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(selected.filter((v) => v !== val));
                }}
                style={{
                  background: "none",
                  border: "none",
                  padding: 0,
                  cursor: "pointer",
                  color: textMuted,
                  display: "inline-flex",
                  alignItems: "center",
                }}
                aria-label={`Remove ${labelFor(val)}`}
              >
                <X size={11} />
              </button>
            </span>
          ))
        )}
        <ChevronDown
          size={14}
          style={{
            position: "absolute",
            right: "8px",
            top: "50%",
            transform: open ? "translateY(-50%) rotate(180deg)" : "translateY(-50%)",
            color: textMuted,
            transition: "transform 0.15s ease",
          }}
        />
      </div>

      {open && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 4px)",
            left: 0,
            right: 0,
            zIndex: 50,
            background: bg,
            border: `1px solid ${border}`,
            borderRadius: "4px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.14)",
            maxHeight: "240px",
            display: "flex",
            flexDirection: "column",
            overflow: "hidden",
          }}
        >
          <div style={{ padding: "6px", borderBottom: `1px solid ${border}` }}>
            <input
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Search..."
              onClick={(e) => e.stopPropagation()}
              style={{
                width: "100%",
                height: "30px",
                padding: "0 8px",
                fontSize: "12.5px",
                borderRadius: "3px",
                border: `1px solid ${border}`,
                background: isDark ? "#0D1117" : "#F8FAFC",
                color: textMain,
                outline: "none",
                boxSizing: "border-box",
              }}
            />
          </div>
          <div style={{ overflowY: "auto", maxHeight: "196px" }}>
            {includeAllOption && (
              <div
                onClick={(e) => {
                  e.stopPropagation();
                  toggleVal("all");
                }}
                style={{
                  padding: "7px 10px",
                  fontSize: "12.5px",
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  background: selected.includes("all") ? hoverBg : "transparent",
                  fontWeight: selected.includes("all") ? 700 : 500,
                  color: textMain,
                  borderBottom: `1px solid ${border}`,
                }}
              >
                <span>All</span>
                {selected.includes("all") && <Check size={13} color="#0EA5E9" />}
              </div>
            )}
            {filteredOpts.length === 0 ? (
              <div style={{ padding: "10px", fontSize: "12px", color: textMuted, textAlign: "center" }}>
                No options found
              </div>
            ) : (
              filteredOpts.map((opt) => {
                const isSel = selected.includes(opt.value);
                return (
                  <div
                    key={opt.value}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleVal(opt.value);
                    }}
                    style={{
                      padding: "7px 10px",
                      fontSize: "12.5px",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      background: isSel ? hoverBg : "transparent",
                      fontWeight: isSel ? 700 : 400,
                      color: textMain,
                    }}
                  >
                    <span>{opt.label}</span>
                    {isSel && <Check size={13} color="#0EA5E9" />}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminReportsPageWrapper() {
  return (
    <Suspense
      fallback={
        <div style={{ padding: "40px" }}>
          <AdminShimmer height={300} />
        </div>
      }
    >
      <AdminReportsContent />
    </Suspense>
  );
}

function AdminReportsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { theme, toggleTheme } = useAdminTheme();
  const isDark = theme === "dark";

  // Active Tab: remarks | orders | products
  const tabParam =
    searchParams.get("tab")?.toLowerCase() ||
    searchParams.get("type")?.toLowerCase() ||
    "remarks";
  const activeTab: "remarks" | "orders" | "products" =
    tabParam === "sales" || tabParam === "orders"
      ? "orders"
      : tabParam === "inventory" || tabParam === "products"
      ? "products"
      : "remarks";

  const [globalSummary, setGlobalSummary] = useState<GlobalSummary>({
    totalOrders: 0,
    totalProducts: 0,
    totalRemarks: 0,
    totalRevenue: 0,
  });

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Common Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  // ── Remark Logs (Laravel PowerGrid) State ──
  const [remarkLogs, setRemarkLogs] = useState<RemarkLogItem[]>([]);
  const [selectedAdmin, setSelectedAdmin] = useState("All");
  const [selectedRemark, setSelectedRemark] = useState("All");
  const [distinctRemarks, setDistinctRemarks] = useState<string[]>([]);
  const [distinctAdmins, setDistinctAdmins] = useState<string[]>([]);
  const [checkedIds, setCheckedIds] = useState<string[]>([]);

  // Per-Column PowerGrid Inline Filters
  const [colId, setColId] = useState("");
  const [colDate, setColDate] = useState("");
  const [colCustomerName, setColCustomerName] = useState("");
  const [colCustomerMobile, setColCustomerMobile] = useState("");
  const [colCallerName, setColCallerName] = useState("");
  const [colContent, setColContent] = useState("");

  // Sorting State (PowerGrid)
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");

  // ── Order Report (Laravel order_report.blade.php) State ──
  const [orders, setOrders] = useState<OrderReportItem[]>([]);
  const [selectedOrderStatuses, setSelectedOrderStatuses] = useState<string[]>([]);
  const [distinctStatuses, setDistinctStatuses] = useState<string[]>([]);
  const [ordersSummary, setOrdersSummary] = useState({
    totalFilteredOrders: 0,
    totalFilteredAmount: 0,
    paidCount: 0,
    paidAmount: 0,
  });
  const [selectedOrderModal, setSelectedOrderModal] = useState<OrderReportItem | null>(null);

  // ── Product Report (Laravel product_report.blade.php) State ──
  const [categories, setCategories] = useState<{ id: string; name: string; slug: string }[]>([]);
  const [subcategories, setSubcategories] = useState<
    { id: string; categoryId: string; categoryName?: string; name: string }[]
  >([]);
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["all"]);
  const [selectedSubcategories, setSelectedSubcategories] = useState<string[]>([]);
  const [productStock, setProductStock] = useState("all");
  const [productStatus, setProductStatus] = useState("All");

  // Theme colors (Classic Laravel Bootstrap / PowerGrid feel, dark-mode safe)
  const cardBg = isDark ? "#0D1117" : "#FFFFFF";
  const border = isDark ? "#21262D" : "#DEE2E6";
  const tableBorder = isDark ? "#2D333B" : "#DEE2E6";
  const theadBg = isDark ? "#161B22" : "#F8F9FA";
  const filterRowBg = isDark ? "#0D1117" : "#F1F5F9";
  const stripeBg = isDark ? "rgba(255,255,255,0.025)" : "#F9FAFB";
  const textMain = isDark ? "#F0F6FC" : "#212529";
  const textMuted = isDark ? "#8B949E" : "#6C757D";
  const inputBg = isDark ? "#161B22" : "#FFFFFF";
  const inputBorder = isDark ? "#30363D" : "#CED4DA";

  const handleTabChange = (target: "remarks" | "orders" | "products") => {
    setCurrentPage(1);
    setCheckedIds([]);
    router.replace(`/admin/reports?tab=${target}`);
  };

  // Build query params for current tab
  const buildParams = (page: number, isExport = false) => {
    const params = new URLSearchParams();
    params.set("type", activeTab);
    if (isExport) {
      params.set("export", "true");
    } else {
      params.set("page", String(page));
      params.set("limit", String(perPage));
    }

    if (searchQuery.trim()) params.set("q", searchQuery.trim());
    if (fromDate) params.set("fromDate", fromDate);
    if (toDate) params.set("toDate", toDate);

    if (activeTab === "remarks") {
      if (selectedAdmin !== "All") params.set("adminUser", selectedAdmin);
      if (selectedRemark !== "All") params.set("remark", selectedRemark);
      if (colId.trim()) params.set("colId", colId.trim());
      if (colDate.trim()) params.set("colDate", colDate.trim());
      if (colCustomerName.trim()) params.set("colCustomerName", colCustomerName.trim());
      if (colCustomerMobile.trim()) params.set("colCustomerMobile", colCustomerMobile.trim());
      if (colCallerName.trim()) params.set("colCallerName", colCallerName.trim());
      if (colContent.trim()) params.set("colContent", colContent.trim());
      params.set("sortBy", sortBy);
      params.set("sortDir", sortDir);
    } else if (activeTab === "orders") {
      if (selectedOrderStatuses.length > 0) {
        params.set("status", selectedOrderStatuses.join(","));
      }
    } else if (activeTab === "products") {
      const hasAll = selectedCategories.includes("all") || selectedCategories.length === 0;
      if (!hasAll) {
        params.set("categoryId", selectedCategories.join(","));
      }
      if (selectedSubcategories.length > 0) {
        params.set("subcategoryId", selectedSubcategories.join(","));
      }
      if (productStock !== "all") params.set("stock", productStock);
      if (productStatus !== "All") params.set("status", productStatus);
    }

    return params;
  };

  const fetchReports = async (page: number = currentPage) => {
    setLoading(true);
    try {
      const params = buildParams(page, false);
      const savedToken =
        typeof window !== "undefined" ? localStorage.getItem("rn_admin_token") : null;
      const headers: Record<string, string> = {};
      if (savedToken) headers["Authorization"] = `Bearer ${savedToken}`;

      const res = await fetch(`/api/reports?${params.toString()}`, {
        credentials: "include",
        headers,
      });

      if (res.ok) {
        const data = await res.json();
        if (data.globalSummary) setGlobalSummary(data.globalSummary);
        if (data.pagination) {
          setTotalPages(Math.max(1, data.pagination.totalPages || 1));
          setTotalCount(data.pagination.totalCount || 0);
        }

        if (activeTab === "remarks") {
          setRemarkLogs(data.logs || []);
          setCheckedIds([]);
          if (data.filterOptions?.remarks) setDistinctRemarks(data.filterOptions.remarks);
          if (data.filterOptions?.admins) setDistinctAdmins(data.filterOptions.admins);
        } else if (activeTab === "orders") {
          setOrders(data.orders || []);
          if (data.summary) setOrdersSummary(data.summary);
          if (data.filterOptions?.statuses) setDistinctStatuses(data.filterOptions.statuses);
        } else if (activeTab === "products") {
          if (data.categories) setCategories(data.categories);
          if (data.subcategories) setSubcategories(data.subcategories);
        }
      }
    } catch (err) {
      console.error("Failed to fetch reports:", err);
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetch on tab, page, perPage, or sort change
  useEffect(() => {
    fetchReports(currentPage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, currentPage, perPage, sortBy, sortDir]);

  // Debounced auto-filter for PowerGrid inline column filters & search (Remarks tab)
  const inlineFilterInitRef = useRef(true);
  useEffect(() => {
    if (activeTab !== "remarks") return;
    if (inlineFilterInitRef.current) {
      inlineFilterInitRef.current = false;
      return;
    }
    const timer = setTimeout(() => {
      setCurrentPage(1);
      fetchReports(1);
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, colId, colDate, colCustomerName, colCustomerMobile, colCallerName, colContent, selectedRemark]);

  const handleSort = (field: string) => {
    if (sortBy === field) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir("asc");
    }
    setCurrentPage(1);
  };

  const renderSortIcon = (field: string) => {
    if (sortBy !== field) return <ArrowUpDown size={12} style={{ opacity: 0.4 }} />;
    return sortDir === "asc" ? (
      <ArrowUp size={12} style={{ color: "#0EA5E9" }} />
    ) : (
      <ArrowDown size={12} style={{ color: "#0EA5E9" }} />
    );
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setFromDate("");
    setToDate("");
    setSelectedAdmin("All");
    setSelectedRemark("All");
    setColId("");
    setColDate("");
    setColCustomerName("");
    setColCustomerMobile("");
    setColCallerName("");
    setColContent("");
    setSelectedOrderStatuses([]);
    setSelectedCategories(["all"]);
    setSelectedSubcategories([]);
    setProductStock("all");
    setProductStatus("All");
    setSortBy("createdAt");
    setSortDir("desc");
    setCurrentPage(1);
    setTimeout(() => fetchReports(1), 60);
  };

  // Row selection helpers for Remark Logs PowerGrid
  const getRemarkRowKey = (l: RemarkLogItem, idx: number) =>
    String(l._id || l.legacyId || l.id || idx);

  const allChecked =
    remarkLogs.length > 0 &&
    remarkLogs.every((l, i) => checkedIds.includes(getRemarkRowKey(l, i)));

  const toggleAllRows = () => {
    if (allChecked) {
      setCheckedIds([]);
    } else {
      setCheckedIds(remarkLogs.map((l, i) => getRemarkRowKey(l, i)));
    }
  };

  const toggleSingleRow = (key: string) => {
    setCheckedIds((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  // ── Export Handler (XLS & CSV matching Laravel PowerGrid, OrderReportExport & ProductExport) ──
  const handleExport = async (format: "xlsx" | "csv" = "xlsx") => {
    setExporting(true);
    try {
      // Lazy-load SheetJS (430KB+) only when exporting so /admin/reports renders instantly & reliably
      const XLSX = await import("xlsx");
      const workbook = XLSX.utils.book_new();
      const datePrefix = new Date().toISOString().split("T")[0];

      // If Remark Logs rows are checked via checkboxes, export selected rows immediately
      if (activeTab === "remarks" && checkedIds.length > 0) {
        const selectedLogs = remarkLogs.filter((l, i) =>
          checkedIds.includes(getRemarkRowKey(l, i))
        );
        const rows = selectedLogs.map((l) => ({
          Id: l.legacyId || l.id || "",
          "Created at (YYYY-MM-DD)": formatPowerGridDate(l.createdAt),
          "Customer Name": l.customerName || "",
          "Customer Mobile": l.customerMobile || "",
          "Caller Name": l.adminUserName || "",
          Remark: l.remark || "",
          Content: l.message || "",
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(workbook, ws, "Remark Logs");
        XLSX.writeFile(
          workbook,
          `remark-log-export-selected-${datePrefix}.${format}`,
          { bookType: format }
        );
        return;
      }

      const params = buildParams(1, true);
      const savedToken =
        typeof window !== "undefined" ? localStorage.getItem("rn_admin_token") : null;
      const headers: Record<string, string> = {};
      if (savedToken) headers["Authorization"] = `Bearer ${savedToken}`;

      const res = await fetch(`/api/reports?${params.toString()}`, {
        credentials: "include",
        headers,
      });
      if (!res.ok) throw new Error("Export data fetch failed");
      const data = await res.json();

      if (activeTab === "remarks") {
        const rawLogs: RemarkLogItem[] = data.logs || [];
        const rows = rawLogs.map((l) => ({
          Id: l.legacyId || l.id || "",
          "Created at (YYYY-MM-DD)": formatPowerGridDate(l.createdAt),
          "Customer Name": l.customerName || "",
          "Customer Mobile": l.customerMobile || "",
          "Caller Name": l.adminUserName || "",
          Remark: l.remark || "",
          Content: l.message || "",
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(workbook, ws, "Remark Logs");
        XLSX.writeFile(workbook, `remark-log-export-${datePrefix}.${format}`, {
          bookType: format,
        });
      } else if (activeTab === "orders") {
        const rawOrders: OrderReportItem[] = data.orders || [];
        const rows: any[] = [];
        for (const order of rawOrders) {
          const base = {
            ID: order.id,
            "Created Date": formatLaravelOrderDate(order.createdAt),
            "Delivered Date": order.deliveredAt
              ? formatLaravelOrderDate(order.deliveredAt)
              : order.status?.toLowerCase() === "delivered" && order.updatedAt
              ? formatLaravelOrderDate(order.updatedAt)
              : "",
            Name: order.customerName || "",
            Mobile: order.customerPhone || "",
            State: order.shippingAddress?.state || "",
            City: order.shippingAddress?.city || "",
            "Total Amount": order.totalAmount || 0,
            "Is Payment": order.paymentStatus === "Paid" ? "Yes" : "No",
            "Discount Code": order.discountCode || "",
            Discount: order.discountAmount || 0,
            Status: order.status || "",
            "Payment Term": order.paymentMethod || "",
            "Courier Name": order.courierPartner || order.transportDetails?.transportName || "",
            "Tracking Number": order.trackingNumber || order.transportDetails?.trackingNumber || "",
          };
          if (order.items && order.items.length > 0) {
            for (const item of order.items) {
              rows.push({
                ...base,
                "Product Name": item.name,
                "SKU Code": item.code || item.productCode || "",
                Quantity: item.quantity,
                "Product Price": item.price,
              });
            }
          } else {
            rows.push(base);
          }
        }
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(workbook, ws, "Order Report");
        XLSX.writeFile(workbook, `${datePrefix}-order-report.${format}`, {
          bookType: format,
        });
      } else if (activeTab === "products") {
        const rawProducts: any[] = data.products || [];
        if (rawProducts.length === 0) {
          alert("No products found for the selected category/filters.");
          return;
        }
        const rows = rawProducts.map((p: any) => ({
          id: p.id,
          category: p.category || "",
          subcategory: p.subcategoryName || p.subcategory || "",
          content_id: p.contentId || p.content_id || "",
          brand: p.brand || "RN Valves",
          material: p.material || "",
          color_name: p.colorName || p.color_name || "",
          name: p.name,
          article: p.article || "",
          sku_code: p.skuCode || p.sku_code || p.code || "",
          size: p.size || "",
          hsn: p.hsn || "",
          image: p.image || "",
          title: p.title || p.name || "",
          keywords: p.keywords || "",
          description: p.description || "",
          search_keywords: p.searchKeywords || p.search_keywords || "",
          is_visible_website:
            p.isVisibleWebsite !== undefined
              ? p.isVisibleWebsite
                ? 1
                : 0
              : p.is_visible_website ?? 1,
          is_visible_api:
            p.isVisibleApi !== undefined
              ? p.isVisibleApi
                ? 1
                : 0
              : p.is_visible_api ?? 1,
          new_arrival: p.newArrival ? 1 : p.new_arrival ? 1 : 0,
          is_featured: p.isFeatured ? 1 : p.is_featured ? 1 : 0,
          sale_type: p.saleType || p.sale_type || "",
          in_mrp: p.inMrp ?? p.in_mrp ?? p.price ?? 0,
          in_selling: p.inSelling ?? p.in_selling ?? p.price ?? 0,
          in_v1_mrp: p.inV1Mrp ?? p.in_v1_mrp ?? (p.inMrp ? p.inMrp * 2 : 0),
          oth_mrp: p.othMrp ?? p.oth_mrp ?? p.inMrp ?? 0,
          oth_selling: p.othSelling ?? p.oth_selling ?? p.inSelling ?? 0,
          oth_v1_mrp: p.othV1Mrp ?? p.oth_v1_mrp ?? p.inV1Mrp ?? 0,
          color_group_id: p.colorGroupId || p.color_group_id || "",
          product_combo_id: p.productComboId || p.product_combo_id || "",
          product_size_id: p.productSizeId || p.product_size_id || "",
          ctn_pcs: p.ctnPcs ?? p.ctn_pcs ?? 0,
          mid_ctn_pcs: p.midCtnPcs ?? p.mid_ctn_pcs ?? 0,
          inner_pcs: p.innerPcs ?? p.inner_pcs ?? 0,
          stock_pcs: p.stockPcs ?? p.stock_pcs ?? p.stock ?? 0,
          only_product_wt_gm: p.onlyProductWtGm ?? p.only_product_wt_gm ?? 0,
          product_length: p.productLength ?? p.product_length ?? 0,
          product_breadth: p.productBreadth ?? p.product_breadth ?? 0,
          product_height: p.productHeight ?? p.product_height ?? 0,
          product_lbh_weight_gm: p.productLbhWeightGm ?? p.product_lbh_weight_gm ?? 0,
          mid_ctn_lbh_weight_kg: p.midCtnLbhWeightKg ?? p.mid_ctn_lbh_weight_kg ?? 0,
          residential_warranty: p.residentialWarranty ?? p.residential_warranty ?? 0,
          commercial_warranty: p.commercialWarranty ?? p.commercial_warranty ?? 0,
          amazon_link: p.amazonLink || p.amazon_link || "",
          flipkart_link: p.flipkartLink || p.flipkart_link || "",
          short_description: p.shortDescription || p.short_description || p.description || "",
          video_url: p.videoUrl || p.video_url || "",
          is_full_turn: p.isFullTurn ? 1 : p.is_full_turn ? 1 : 0,
          full_turn_code: p.fullTurnCode || p.full_turn_code || "",
          master_ctn_lbh_weight_kg:
            p.masterCtnLbhWeightKg ?? p.master_ctn_lbh_weight_kg ?? 0,
          status: p.status || "In Stock",
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(workbook, ws, "products");
        XLSX.writeFile(workbook, `${datePrefix}-products.${format}`, {
          bookType: format,
        });
      }
    } catch (err) {
      console.error("Export error:", err);
      alert("Failed to export report data. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  // Subcategories filtered by selected categories (matching Laravel ajaxSubcategory)
  const filteredSubcategories = (subcategories || []).filter((s) => {
    if (!s) return false;
    if (selectedCategories.includes("all") || selectedCategories.length === 0) {
      return true;
    }
    return selectedCategories.some((catKey) => {
      if (String(s.categoryId) === String(catKey)) return true;
      const catObj = (categories || []).find(
        (c) => String(c.id) === String(catKey) || c.slug === catKey || c.name === catKey
      );
      if (catObj && (String(s.categoryId) === String(catObj.id) || s.categoryName === catObj.name)) {
        return true;
      }
      return false;
    });
  });

  const pageTitle =
    activeTab === "remarks"
      ? "Remark Log Report"
      : activeTab === "orders"
      ? "Order Report"
      : "Product Report";

  const fieldInputStyle: React.CSSProperties = {
    width: "100%",
    height: "38px",
    padding: "0 10px",
    borderRadius: "4px",
    border: `1px solid ${inputBorder}`,
    background: inputBg,
    color: textMain,
    fontSize: "13px",
    boxSizing: "border-box",
    outline: "none",
  };

  const inlineFilterInputStyle: React.CSSProperties = {
    width: "100%",
    height: "30px",
    padding: "0 8px",
    borderRadius: "4px",
    border: `1px solid ${inputBorder}`,
    background: inputBg,
    color: textMain,
    fontSize: "12px",
    boxSizing: "border-box",
    outline: "none",
  };

  const thStyle: React.CSSProperties = {
    padding: "10px 10px",
    fontSize: "12.5px",
    fontWeight: 700,
    color: textMain,
    border: `1px solid ${tableBorder}`,
    background: theadBg,
    textAlign: "left",
    whiteSpace: "nowrap",
    verticalAlign: "middle",
  };

  const tdStyle: React.CSSProperties = {
    padding: "9px 10px",
    fontSize: "12.5px",
    color: textMain,
    border: `1px solid ${tableBorder}`,
    verticalAlign: "middle",
  };

  return (
    <div style={{ flex: 1, display: "flex", flexDirection: "column", width: "100%" }}>
      <AdminHeader
        title={pageTitle}
        subtitle={`Reports / ${pageTitle}`}
        onRefresh={() => fetchReports(currentPage)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />

      <main
        style={{
          padding: "20px 24px",
          maxWidth: "1520px",
          margin: "0 auto",
          width: "100%",
          boxSizing: "border-box",
        }}
      >
        {/* Clean Laravel Report Switcher Bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "16px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
            {[
              { id: "remarks", label: `Remark Log Report (${globalSummary.totalRemarks.toLocaleString()})` },
              { id: "orders", label: `Order Report (${globalSummary.totalOrders.toLocaleString()})` },
              { id: "products", label: `Product Report (${globalSummary.totalProducts.toLocaleString()})` },
            ].map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id as any)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: "5px",
                    fontSize: "13px",
                    fontWeight: isActive ? 700 : 600,
                    cursor: "pointer",
                    border: `1px solid ${isActive ? "#0EA5E9" : border}`,
                    background: isActive ? "#0EA5E9" : cardBg,
                    color: isActive ? "#FFFFFF" : textMain,
                    transition: "all 0.15s ease",
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div style={{ fontSize: "12px", color: textMuted }}>
            Home &rsaquo; Reports &rsaquo; <strong style={{ color: textMain }}>{pageTitle}</strong>
          </div>
        </div>

        {/* ═══════════════════════════════════════════════════════════════════════
            1. LARAVEL REMARK LOG REPORT (remark_log.blade.php + Livewire PowerGrid)
        ═══════════════════════════════════════════════════════════════════════ */}
        {activeTab === "remarks" && (
          <div
            style={{
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: "6px",
              padding: "20px",
              boxShadow: isDark ? "none" : "0 1px 4px rgba(0,0,0,0.05)",
            }}
          >
            {/* Card Title */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "16px",
                paddingBottom: "10px",
                borderBottom: `1px solid ${border}`,
              }}
            >
              <h5 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: textMain }}>
                Remark Log Report
              </h5>
              <button
                type="button"
                onClick={handleResetFilters}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  padding: "5px 10px",
                  borderRadius: "4px",
                  border: `1px solid ${border}`,
                  background: isDark ? "#161B22" : "#F8F9FA",
                  color: textMain,
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <RotateCcw size={12} />
                Reset
              </button>
            </div>

            {/* Laravel 4-Column Top Filter Form (user_id | from_date | end_date | Filter) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setCurrentPage(1);
                fetchReports(1);
              }}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "12px",
                marginBottom: "18px",
                alignItems: "end",
              }}
            >
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: textMuted, marginBottom: "4px" }}>
                  Employee / Caller
                </label>
                <select
                  value={selectedAdmin}
                  onChange={(e) => setSelectedAdmin(e.target.value)}
                  style={fieldInputStyle}
                >
                  <option value="All">All Employees / Callers</option>
                  {distinctAdmins.map((a) => (
                    <option key={a} value={a}>
                      {a}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: textMuted, marginBottom: "4px" }}>
                  From Date
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  placeholder="From Date"
                  style={fieldInputStyle}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: textMuted, marginBottom: "4px" }}>
                  End Date
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  placeholder="End Date"
                  style={fieldInputStyle}
                />
              </div>

              <div>
                <button
                  type="submit"
                  style={{
                    width: "100%",
                    height: "38px",
                    borderRadius: "4px",
                    border: "none",
                    background: "#0DCAF0",
                    color: "#0A1D2D",
                    fontSize: "13.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                  }}
                >
                  <Filter size={14} />
                  <span>Filter</span>
                </button>
              </div>
            </form>

            {/* Livewire PowerGrid Toolbar (Export XLS / CSV + Search Input) */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "10px",
                padding: "10px 12px",
                background: theadBg,
                border: `1px solid ${tableBorder}`,
                borderBottom: "none",
                borderRadius: "4px 4px 0 0",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleExport("xlsx")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "6px 12px",
                    borderRadius: "4px",
                    border: "1px solid #198754",
                    background: "#198754",
                    color: "#FFFFFF",
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: exporting ? "wait" : "pointer",
                  }}
                >
                  <FileSpreadsheet size={13} />
                  <span>
                    {exporting
                      ? "Exporting..."
                      : checkedIds.length > 0
                      ? `Export XLS (${checkedIds.length} Selected)`
                      : "Export XLS"}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleExport("csv")}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "6px 12px",
                    borderRadius: "4px",
                    border: `1px solid ${inputBorder}`,
                    background: inputBg,
                    color: textMain,
                    fontSize: "12px",
                    fontWeight: 700,
                    cursor: exporting ? "wait" : "pointer",
                  }}
                >
                  <FileText size={13} />
                  <span>{checkedIds.length > 0 ? `Export CSV (${checkedIds.length})` : "Export CSV"}</span>
                </button>

                {checkedIds.length > 0 && (
                  <span style={{ fontSize: "12px", fontWeight: 600, color: "#0EA5E9" }}>
                    {checkedIds.length} row(s) selected
                  </span>
                )}
              </div>

              {/* PowerGrid Right Global Search */}
              <div style={{ position: "relative", minWidth: "240px", flex: "0 1 300px" }}>
                <Search
                  size={14}
                  style={{
                    position: "absolute",
                    left: "9px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: textMuted,
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      setCurrentPage(1);
                      fetchReports(1);
                    }
                  }}
                  placeholder="Search..."
                  style={{
                    width: "100%",
                    height: "34px",
                    padding: "0 10px 0 30px",
                    borderRadius: "4px",
                    border: `1px solid ${inputBorder}`,
                    background: inputBg,
                    color: textMain,
                    fontSize: "12.5px",
                    boxSizing: "border-box",
                    outline: "none",
                  }}
                />
              </div>
            </div>

            {/* Livewire PowerGrid Striped Bordered Table with Per-Column Inline Filters */}
            <div style={{ width: "100%", overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: "980px",
                }}
              >
                <thead>
                  {/* Row 1: Column Headers with Sorting */}
                  <tr>
                    <th style={{ ...thStyle, width: "38px", textAlign: "center" }}>
                      <input
                        type="checkbox"
                        checked={allChecked}
                        onChange={toggleAllRows}
                        aria-label="Select all remark rows"
                        style={{ cursor: "pointer" }}
                      />
                    </th>
                    <th
                      onClick={() => handleSort("id")}
                      style={{ ...thStyle, width: "78px", cursor: "pointer" }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        Id {renderSortIcon("id")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("createdAt")}
                      style={{ ...thStyle, width: "185px", cursor: "pointer" }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        Created at (YYYY-MM-DD) {renderSortIcon("createdAt")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("customerName")}
                      style={{ ...thStyle, cursor: "pointer" }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        Customer Name {renderSortIcon("customerName")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("customerMobile")}
                      style={{ ...thStyle, cursor: "pointer" }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        Customer Mobile {renderSortIcon("customerMobile")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("adminUserName")}
                      style={{ ...thStyle, cursor: "pointer" }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        Caller Name {renderSortIcon("adminUserName")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("remark")}
                      style={{ ...thStyle, width: "150px", cursor: "pointer" }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        Remark {renderSortIcon("remark")}
                      </span>
                    </th>
                    <th
                      onClick={() => handleSort("message")}
                      style={{ ...thStyle, cursor: "pointer" }}
                    >
                      <span style={{ display: "inline-flex", alignItems: "center", gap: "5px" }}>
                        Content {renderSortIcon("message")}
                      </span>
                    </th>
                  </tr>

                  {/* Row 2: Livewire PowerGrid Per-Column Inline Filter Inputs */}
                  <tr style={{ background: filterRowBg }}>
                    <th style={{ padding: "6px", border: `1px solid ${tableBorder}` }} />
                    <th style={{ padding: "6px", border: `1px solid ${tableBorder}` }}>
                      <input
                        type="text"
                        value={colId}
                        onChange={(e) => setColId(e.target.value)}
                        placeholder="Id"
                        style={inlineFilterInputStyle}
                      />
                    </th>
                    <th style={{ padding: "6px", border: `1px solid ${tableBorder}` }}>
                      <input
                        type="text"
                        value={colDate}
                        onChange={(e) => setColDate(e.target.value)}
                        placeholder="YYYY-MM-DD (Created At)"
                        style={inlineFilterInputStyle}
                      />
                    </th>
                    <th style={{ padding: "6px", border: `1px solid ${tableBorder}` }}>
                      <input
                        type="text"
                        value={colCustomerName}
                        onChange={(e) => setColCustomerName(e.target.value)}
                        placeholder="Customer Name"
                        style={inlineFilterInputStyle}
                      />
                    </th>
                    <th style={{ padding: "6px", border: `1px solid ${tableBorder}` }}>
                      <input
                        type="text"
                        value={colCustomerMobile}
                        onChange={(e) => setColCustomerMobile(e.target.value)}
                        placeholder="Customer Mobile"
                        style={inlineFilterInputStyle}
                      />
                    </th>
                    <th style={{ padding: "6px", border: `1px solid ${tableBorder}` }}>
                      <input
                        type="text"
                        value={colCallerName}
                        onChange={(e) => setColCallerName(e.target.value)}
                        placeholder="Caller Name"
                        style={inlineFilterInputStyle}
                      />
                    </th>
                    <th style={{ padding: "6px", border: `1px solid ${tableBorder}` }}>
                      <select
                        value={selectedRemark}
                        onChange={(e) => setSelectedRemark(e.target.value)}
                        style={inlineFilterInputStyle}
                      >
                        <option value="All">All</option>
                        {distinctRemarks.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </th>
                    <th style={{ padding: "6px", border: `1px solid ${tableBorder}` }}>
                      <input
                        type="text"
                        value={colContent}
                        onChange={(e) => setColContent(e.target.value)}
                        placeholder="Content"
                        style={inlineFilterInputStyle}
                      />
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={8} style={{ ...tdStyle, textAlign: "center", padding: "32px" }}>
                        Loading remark logs...
                      </td>
                    </tr>
                  ) : remarkLogs.length === 0 ? (
                    <tr>
                      <td colSpan={8} style={{ ...tdStyle, textAlign: "center", padding: "32px", color: textMuted }}>
                        No records found
                      </td>
                    </tr>
                  ) : (
                    remarkLogs.map((log, idx) => {
                      const rowKey = getRemarkRowKey(log, idx);
                      const isChecked = checkedIds.includes(rowKey);
                      return (
                        <tr
                          key={rowKey}
                          style={{
                            background: isChecked
                              ? isDark
                                ? "rgba(14, 165, 233, 0.14)"
                                : "#E0F2FE"
                              : idx % 2 === 1
                              ? stripeBg
                              : cardBg,
                          }}
                        >
                          <td style={{ ...tdStyle, textAlign: "center" }}>
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => toggleSingleRow(rowKey)}
                              aria-label={`Select log ${log.legacyId || log.id || idx}`}
                              style={{ cursor: "pointer" }}
                            />
                          </td>
                          <td style={{ ...tdStyle, fontWeight: 600, fontFamily: "monospace" }}>
                            {log.legacyId || log.id || idx + 1}
                          </td>
                          <td style={{ ...tdStyle, whiteSpace: "nowrap", fontSize: "12px" }}>
                            {formatPowerGridDate(log.createdAt)}
                          </td>
                          <td style={{ ...tdStyle, fontWeight: 600 }}>
                            {log.customerName || "-"}
                          </td>
                          <td style={{ ...tdStyle, fontFamily: "monospace", whiteSpace: "nowrap" }}>
                            {log.customerMobile || "-"}
                          </td>
                          <td style={tdStyle}>{log.adminUserName || "-"}</td>
                          <td style={{ ...tdStyle, fontWeight: 600 }}>
                            {log.remark || "Pending"}
                          </td>
                          <td style={{ ...tdStyle, maxWidth: "340px", lineHeight: 1.45 }}>
                            {log.message || "-"}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* PowerGrid Footer (Per Page + Record Count + Pagination) */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
                padding: "12px 14px",
                border: `1px solid ${tableBorder}`,
                borderTop: "none",
                borderRadius: "0 0 4px 4px",
                background: theadBg,
                fontSize: "12.5px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <div style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                  <select
                    value={perPage}
                    onChange={(e) => {
                      setPerPage(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    style={{
                      height: "30px",
                      padding: "0 8px",
                      borderRadius: "4px",
                      border: `1px solid ${inputBorder}`,
                      background: inputBg,
                      color: textMain,
                      fontSize: "12.5px",
                    }}
                  >
                    {[10, 25, 50, 100].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                  <span style={{ color: textMuted }}>Per page</span>
                </div>

                <span style={{ color: textMuted }}>
                  Showing{" "}
                  <strong style={{ color: textMain }}>
                    {totalCount === 0 ? 0 : (currentPage - 1) * perPage + 1}
                  </strong>{" "}
                  to{" "}
                  <strong style={{ color: textMain }}>
                    {Math.min(currentPage * perPage, totalCount)}
                  </strong>{" "}
                  of <strong style={{ color: textMain }}>{totalCount.toLocaleString()}</strong>{" "}
                  results
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <button
                  type="button"
                  disabled={currentPage <= 1 || loading}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  style={{
                    padding: "5px 10px",
                    borderRadius: "4px",
                    border: `1px solid ${inputBorder}`,
                    background: inputBg,
                    color: textMain,
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: currentPage <= 1 ? "not-allowed" : "pointer",
                    opacity: currentPage <= 1 ? 0.5 : 1,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "3px",
                  }}
                >
                  <ChevronLeft size={13} />
                  Previous
                </button>
                <span style={{ padding: "0 8px", fontWeight: 700, color: textMain }}>
                  Page {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages || loading}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  style={{
                    padding: "5px 10px",
                    borderRadius: "4px",
                    border: `1px solid ${inputBorder}`,
                    background: inputBg,
                    color: textMain,
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: currentPage >= totalPages ? "not-allowed" : "pointer",
                    opacity: currentPage >= totalPages ? 0.5 : 1,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "3px",
                  }}
                >
                  Next
                  <ChevronRight size={13} />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════
            2. LARAVEL ORDER REPORT (order_report.blade.php)
        ═══════════════════════════════════════════════════════════════════════ */}
        {activeTab === "orders" && (
          <div
            style={{
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: "6px",
              padding: "20px",
              boxShadow: isDark ? "none" : "0 1px 4px rgba(0,0,0,0.05)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "16px",
                paddingBottom: "10px",
                borderBottom: `1px solid ${border}`,
              }}
            >
              <h5 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: textMain }}>
                Order Report
              </h5>
              <button
                type="button"
                onClick={handleResetFilters}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "5px",
                  padding: "5px 10px",
                  borderRadius: "4px",
                  border: `1px solid ${border}`,
                  background: isDark ? "#161B22" : "#F8F9FA",
                  color: textMain,
                  fontSize: "12px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                <RotateCcw size={12} />
                Reset
              </button>
            </div>

            {/* Laravel 4-Column Order Filter Row (Select Status multiple | Start Date | End Date | Filter) */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setCurrentPage(1);
                fetchReports(1);
              }}
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
                gap: "12px",
                marginBottom: "18px",
                alignItems: "end",
              }}
            >
              <div>
                <MultiSelectBox
                  label="Select Status"
                  placeholder="All Statuses..."
                  options={distinctStatuses.map((s) => ({ value: s, label: s }))}
                  selected={selectedOrderStatuses}
                  onChange={setSelectedOrderStatuses}
                  isDark={isDark}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: textMain, marginBottom: "6px" }}>
                  Start Date
                </label>
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                  style={fieldInputStyle}
                />
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12.5px", fontWeight: 600, color: textMain, marginBottom: "6px" }}>
                  End Date
                </label>
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                  style={fieldInputStyle}
                />
              </div>

              <div>
                <button
                  type="submit"
                  style={{
                    height: "38px",
                    padding: "0 22px",
                    borderRadius: "4px",
                    border: "none",
                    background: "#0DCAF0",
                    color: "#0A1D2D",
                    fontSize: "13.5px",
                    fontWeight: 700,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "6px",
                    width: "100%",
                  }}
                >
                  <Filter size={14} />
                  <span>Filter</span>
                </button>
              </div>
            </form>

            {/* Exact 13-Column Laravel Striped Bordered Order Report Table */}
            <div style={{ width: "100%", overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: "1120px",
                }}
              >
                <thead>
                  {/* Laravel Total + Export XLS Header Row inside Table */}
                  <tr style={{ background: isDark ? "#161B22" : "#EEF6FC" }}>
                    <th colSpan={7} style={{ ...thStyle, textAlign: "right", fontSize: "15px" }}>
                      Total ({ordersSummary.totalFilteredOrders.toLocaleString()} Orders)
                    </th>
                    <th colSpan={6} style={{ ...thStyle, textAlign: "right" }}>
                      <div
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: "12px",
                          fontSize: "16px",
                          fontWeight: 800,
                        }}
                      >
                        <span>₹{Math.round(ordersSummary.totalFilteredAmount).toLocaleString("en-IN")}</span>
                        <button
                          type="button"
                          disabled={exporting}
                          onClick={() => handleExport("xlsx")}
                          style={{
                            padding: "5px 12px",
                            borderRadius: "4px",
                            border: "none",
                            background: "#198754",
                            color: "#FFFFFF",
                            fontSize: "12px",
                            fontWeight: 700,
                            cursor: exporting ? "wait" : "pointer",
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "5px",
                          }}
                        >
                          <FileSpreadsheet size={13} />
                          {exporting ? "Exporting..." : "Export XLS"}
                        </button>
                      </div>
                    </th>
                  </tr>
                  <tr>
                    <th style={thStyle}>ID</th>
                    <th style={thStyle}>Created Date</th>
                    <th style={thStyle}>Delivered Date</th>
                    <th style={thStyle}>Name</th>
                    <th style={thStyle}>Mobile</th>
                    <th style={thStyle}>State</th>
                    <th style={thStyle}>City</th>
                    <th style={thStyle}>Total Amount</th>
                    <th style={thStyle}>Is Payment</th>
                    <th style={thStyle}>Discount Code</th>
                    <th style={thStyle}>Discount</th>
                    <th style={thStyle}>Status</th>
                    <th style={thStyle}>Payment Term</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={13} style={{ ...tdStyle, textAlign: "center", padding: "32px" }}>
                        Loading orders...
                      </td>
                    </tr>
                  ) : orders.length === 0 ? (
                    <tr>
                      <td colSpan={13} style={{ ...tdStyle, textAlign: "center", padding: "32px", color: textMuted }}>
                        No orders found
                      </td>
                    </tr>
                  ) : (
                    orders.map((order, idx) => (
                      <tr
                        key={order._id || order.id}
                        style={{ background: idx % 2 === 1 ? stripeBg : cardBg }}
                      >
                        <td style={{ ...tdStyle, whiteSpace: "nowrap" }}>
                          <button
                            type="button"
                            onClick={() => setSelectedOrderModal(order)}
                            style={{
                              background: "none",
                              border: "none",
                              padding: 0,
                              cursor: "pointer",
                              color: "#0077B6",
                              fontWeight: 700,
                              fontSize: "12.5px",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: "4px",
                            }}
                          >
                            <span>{order.id}</span>
                            <Eye size={12} />
                          </button>
                        </td>
                        <td style={{ ...tdStyle, whiteSpace: "nowrap", fontSize: "12px" }}>
                          {formatLaravelOrderDate(order.createdAt)}
                        </td>
                        <td style={{ ...tdStyle, whiteSpace: "nowrap", fontSize: "12px" }}>
                          {order.deliveredAt
                            ? formatLaravelOrderDate(order.deliveredAt)
                            : order.status?.toLowerCase() === "delivered" && order.updatedAt
                            ? formatLaravelOrderDate(order.updatedAt)
                            : "-"}
                        </td>
                        <td style={{ ...tdStyle, fontWeight: 600 }}>{order.customerName || "-"}</td>
                        <td style={{ ...tdStyle, fontFamily: "monospace", whiteSpace: "nowrap" }}>
                          {order.customerPhone || "-"}
                        </td>
                        <td style={tdStyle}>{order.shippingAddress?.state || "-"}</td>
                        <td style={tdStyle}>{order.shippingAddress?.city || "-"}</td>
                        <td style={{ ...tdStyle, fontWeight: 700, whiteSpace: "nowrap" }}>
                          ₹{(order.totalAmount || 0).toLocaleString("en-IN")}
                        </td>
                        <td style={{ ...tdStyle, fontWeight: 600 }}>
                          {order.paymentStatus === "Paid" ? "Yes" : "No"}
                        </td>
                        <td style={tdStyle}>{order.discountCode || "-"}</td>
                        <td style={{ ...tdStyle, whiteSpace: "nowrap" }}>
                          ₹{(order.discountAmount || 0).toLocaleString("en-IN")}
                        </td>
                        <td style={{ ...tdStyle, fontWeight: 600 }}>{order.status || "-"}</td>
                        <td style={tdStyle}>{order.paymentMethod || "-"}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "12px",
                padding: "12px 14px",
                border: `1px solid ${tableBorder}`,
                borderTop: "none",
                borderRadius: "0 0 4px 4px",
                background: theadBg,
                fontSize: "12.5px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
                <select
                  value={perPage}
                  onChange={(e) => {
                    setPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  style={{
                    height: "30px",
                    padding: "0 8px",
                    borderRadius: "4px",
                    border: `1px solid ${inputBorder}`,
                    background: inputBg,
                    color: textMain,
                    fontSize: "12.5px",
                  }}
                >
                  {[25, 50, 100].map((n) => (
                    <option key={n} value={n}>
                      {n} per page
                    </option>
                  ))}
                </select>
                <span style={{ color: textMuted }}>
                  Showing{" "}
                  <strong style={{ color: textMain }}>
                    {totalCount === 0 ? 0 : (currentPage - 1) * perPage + 1}
                  </strong>{" "}
                  to{" "}
                  <strong style={{ color: textMain }}>
                    {Math.min(currentPage * perPage, totalCount)}
                  </strong>{" "}
                  of <strong style={{ color: textMain }}>{totalCount.toLocaleString()}</strong>{" "}
                  orders
                </span>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                <button
                  type="button"
                  disabled={currentPage <= 1 || loading}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  style={{
                    padding: "5px 10px",
                    borderRadius: "4px",
                    border: `1px solid ${inputBorder}`,
                    background: inputBg,
                    color: textMain,
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: currentPage <= 1 ? "not-allowed" : "pointer",
                    opacity: currentPage <= 1 ? 0.5 : 1,
                  }}
                >
                  Previous
                </button>
                <span style={{ padding: "0 8px", fontWeight: 700, color: textMain }}>
                  Page {currentPage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={currentPage >= totalPages || loading}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  style={{
                    padding: "5px 10px",
                    borderRadius: "4px",
                    border: `1px solid ${inputBorder}`,
                    background: inputBg,
                    color: textMain,
                    fontSize: "12px",
                    fontWeight: 600,
                    cursor: currentPage >= totalPages ? "not-allowed" : "pointer",
                    opacity: currentPage >= totalPages ? 0.5 : 1,
                  }}
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ═══════════════════════════════════════════════════════════════════════
            3. LARAVEL PRODUCT REPORT (product_report.blade.php)
        ═══════════════════════════════════════════════════════════════════════ */}
        {activeTab === "products" && (
          <div
            style={{
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: "6px",
              padding: "24px",
              boxShadow: isDark ? "none" : "0 1px 4px rgba(0,0,0,0.05)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: "18px",
                paddingBottom: "10px",
                borderBottom: `1px solid ${border}`,
              }}
            >
              <h5 style={{ margin: 0, fontSize: "17px", fontWeight: 700, color: textMain }}>
                Product Data
              </h5>
              <span style={{ fontSize: "12px", fontWeight: 600, color: textMuted }}>
                Total Catalog Products: {(globalSummary?.totalProducts ?? 0).toLocaleString()}
              </span>
            </div>

            {/* Exact 3-Column Laravel Export Form (Select Category multiple | Select SubCategory multiple | Export) */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "16px",
                alignItems: "end",
                marginBottom: "20px",
              }}
            >
              <MultiSelectBox
                label="Select Category"
                placeholder="Select Category..."
                includeAllOption
                options={(categories || [])
                  .filter((c) => Boolean(c && (c.id || c.slug)))
                  .map((c) => ({ value: String(c.id || c.slug), label: String(c.name || c.slug || c.id) }))}
                selected={selectedCategories}
                onChange={(vals) => {
                  setSelectedCategories(vals);
                  setSelectedSubcategories([]);
                }}
                isDark={isDark}
              />

              <MultiSelectBox
                label="Select SubCategory"
                placeholder="Select SubCategory..."
                options={(filteredSubcategories || [])
                  .filter((s) => Boolean(s && (s.id || s.name)))
                  .map((s) => ({
                    value: String(s.id || s.name),
                    label: String(s.name || s.id),
                  }))}
                selected={selectedSubcategories}
                onChange={setSelectedSubcategories}
                isDark={isDark}
              />

              <div>
                <button
                  type="button"
                  disabled={exporting}
                  onClick={() => handleExport("xlsx")}
                  style={{
                    height: "38px",
                    padding: "0 24px",
                    borderRadius: "4px",
                    border: "none",
                    background: "#198754",
                    color: "#FFFFFF",
                    fontSize: "13.5px",
                    fontWeight: 700,
                    cursor: exporting ? "wait" : "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "7px",
                  }}
                >
                  <FileSpreadsheet size={15} />
                  <span>{exporting ? "Exporting..." : "Export"}</span>
                </button>
              </div>
            </div>

            {/* Optional Stock / Status refinement */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "16px",
                paddingTop: "16px",
                borderTop: `1px dashed ${border}`,
              }}
            >
              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: textMuted, marginBottom: "5px" }}>
                  Stock Status (Optional)
                </label>
                <select
                  value={productStock}
                  onChange={(e) => setProductStock(e.target.value)}
                  style={fieldInputStyle}
                >
                  <option value="all">All Stock Status</option>
                  <option value="in_stock">In Stock (&gt; 0)</option>
                  <option value="low_stock">Low Stock (1-10)</option>
                  <option value="out_of_stock">Out of Stock (0)</option>
                </select>
              </div>

              <div>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 600, color: textMuted, marginBottom: "5px" }}>
                  Catalog Status (Optional)
                </label>
                <select
                  value={productStatus}
                  onChange={(e) => setProductStatus(e.target.value)}
                  style={fieldInputStyle}
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Order Detail Quick Preview Modal */}
      {selectedOrderModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 9999,
            background: "rgba(0, 0, 0, 0.6)",
            backdropFilter: "blur(3px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "20px",
          }}
          onClick={() => setSelectedOrderModal(null)}
        >
          <div
            style={{
              background: cardBg,
              border: `1px solid ${border}`,
              borderRadius: "8px",
              maxWidth: "680px",
              width: "100%",
              maxHeight: "88vh",
              overflowY: "auto",
              padding: "22px",
              boxSizing: "border-box",
              color: textMain,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px", paddingBottom: "10px", borderBottom: `1px solid ${border}` }}>
              <div>
                <h4 style={{ margin: 0, fontSize: "18px", fontWeight: 800, color: "#0077B6" }}>
                  {selectedOrderModal.id}
                </h4>
                <div style={{ fontSize: "12px", color: textMuted }}>
                  {formatLaravelOrderDate(selectedOrderModal.createdAt)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderModal(null)}
                style={{
                  background: isDark ? "#21262D" : "#E9ECEF",
                  border: "none",
                  borderRadius: "4px",
                  padding: "6px 12px",
                  cursor: "pointer",
                  color: textMain,
                  fontWeight: 700,
                }}
              >
                Close
              </button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px", fontSize: "13px" }}>
              <div style={{ padding: "12px", border: `1px solid ${border}`, borderRadius: "4px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color: textMuted, textTransform: "uppercase" }}>Customer</div>
                <div style={{ fontWeight: 700, marginTop: "4px" }}>{selectedOrderModal.customerName}</div>
                <div style={{ color: textMuted }}>{selectedOrderModal.customerPhone}</div>
                {selectedOrderModal.customerEmail && <div style={{ color: textMuted }}>{selectedOrderModal.customerEmail}</div>}
              </div>
              <div style={{ padding: "12px", border: `1px solid ${border}`, borderRadius: "4px" }}>
                <div style={{ fontSize: "11px", fontWeight: 700, color: textMuted, textTransform: "uppercase" }}>Address</div>
                <div style={{ marginTop: "4px" }}>
                  {selectedOrderModal.shippingAddress?.address || "-"}
                  <br />
                  {selectedOrderModal.shippingAddress?.city}, {selectedOrderModal.shippingAddress?.state} -{" "}
                  {selectedOrderModal.shippingAddress?.pinCode}
                </div>
              </div>
            </div>

            <div style={{ marginBottom: "14px" }}>
              <div style={{ fontSize: "13px", fontWeight: 700, marginBottom: "6px" }}>Ordered Items</div>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr>
                    <th style={thStyle}>Item</th>
                    <th style={thStyle}>Qty</th>
                    <th style={thStyle}>Price</th>
                    <th style={thStyle}>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(selectedOrderModal.items || []).map((it, idx) => (
                    <tr key={idx}>
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 600 }}>{it.name}</div>
                        <div style={{ fontSize: "11px", color: textMuted }}>
                          {it.code || it.productCode || ""}
                        </div>
                      </td>
                      <td style={tdStyle}>{it.quantity}</td>
                      <td style={tdStyle}>₹{it.price}</td>
                      <td style={{ ...tdStyle, fontWeight: 700 }}>
                        ₹{(it.totalAmount || it.price * it.quantity).toLocaleString("en-IN")}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", paddingTop: "10px", borderTop: `1px solid ${border}` }}>
              <span style={{ fontSize: "13px" }}>
                Payment: <strong>{selectedOrderModal.paymentMethod}</strong> ({selectedOrderModal.paymentStatus})
              </span>
              <span style={{ fontSize: "17px", fontWeight: 800, color: "#0077B6" }}>
                Total: ₹{(selectedOrderModal.totalAmount || 0).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
