export interface PermissionDef {
  name: string;
  label: string;
  module: string;
  action: "list" | "create" | "edit" | "delete" | "excel" | "special";
}

export interface RoleSeedDef {
  name: string;
  department: string;
  description: string;
  isSystem: boolean;
  permissions: string[];
}

export const ADMIN_DEPARTMENTS = [
  "Management",
  "Catalogue & Product",
  "Orders & Dispatch",
  "Sales & Dealer Network",
  "Customer Support",
  "Accounts & Billing",
  "Digital Marketing & Content",
  "IT & Administration",
] as const;

/**
 * Complete 130 Laravel Spatie permissions migrated from RN Valves PHP codebase,
 * organized cleanly into 10 operational modules.
 */
export const LARAVEL_PERMISSIONS: PermissionDef[] = [
  // 1. Users & Staff
  { name: "user-list", label: "View Admin Staff Users", module: "Users & Staff", action: "list" },
  { name: "user-create", label: "Create Admin Staff User", module: "Users & Staff", action: "create" },
  { name: "user-edit", label: "Edit Admin Staff User", module: "Users & Staff", action: "edit" },
  { name: "user-delete", label: "Delete Admin Staff User", module: "Users & Staff", action: "delete" },
  { name: "user-log-remark-index", label: "View User Remark Logs", module: "Users & Staff", action: "list" },
  { name: "user-address-list", label: "View User Addresses", module: "Users & Staff", action: "list" },
  { name: "user-address-create", label: "Create User Address", module: "Users & Staff", action: "create" },
  { name: "user-address-edit", label: "Edit User Address", module: "Users & Staff", action: "edit" },
  { name: "user-address-delete", label: "Delete User Address", module: "Users & Staff", action: "delete" },

  // 2. Roles & Permissions
  { name: "role-list", label: "View Roles / Designations", module: "Roles & Permissions", action: "list" },
  { name: "role-create", label: "Create Role / Designation", module: "Roles & Permissions", action: "create" },
  { name: "role-edit", label: "Edit Role & Sync Permissions", module: "Roles & Permissions", action: "edit" },
  { name: "role-delete", label: "Delete Role / Designation", module: "Roles & Permissions", action: "delete" },
  { name: "permissions-list", label: "View Permissions Matrix", module: "Roles & Permissions", action: "list" },
  { name: "permissions-create", label: "Create Permission", module: "Roles & Permissions", action: "create" },
  { name: "permissions-edit", label: "Edit Permission", module: "Roles & Permissions", action: "edit" },
  { name: "permissions-delete", label: "Delete Permission", module: "Roles & Permissions", action: "delete" },

  // 3. Customers & Dealer Network
  { name: "customer-index", label: "Access Customer Network", module: "Customers & Network", action: "list" },
  { name: "customer-list", label: "View Customer Directory", module: "Customers & Network", action: "list" },
  { name: "customer-create", label: "Create Customer Account", module: "Customers & Network", action: "create" },
  { name: "customer-edit", label: "Edit & Approve Customers", module: "Customers & Network", action: "edit" },
  { name: "customer-delete", label: "Delete Customer Account", module: "Customers & Network", action: "delete" },
  { name: "customer-excel-upload", label: "Bulk Upload Customers (Excel)", module: "Customers & Network", action: "excel" },

  // 4. Products & Catalogue
  { name: "product-list", label: "View Products List", module: "Products & Catalogue", action: "list" },
  { name: "product-create", label: "Create Product", module: "Products & Catalogue", action: "create" },
  { name: "product-edit", label: "Edit Product Details & Pricing", module: "Products & Catalogue", action: "edit" },
  { name: "product-delete", label: "Delete Product", module: "Products & Catalogue", action: "delete" },
  { name: "product-excel-upload", label: "Bulk Import/Export Products (Excel)", module: "Products & Catalogue", action: "excel" },
  { name: "change-product-status", label: "Toggle Product Active Status", module: "Products & Catalogue", action: "special" },
  { name: "create-new-product-color", label: "Create Product Color Variant", module: "Products & Catalogue", action: "create" },
  { name: "create-new-product-size", label: "Create Product Size Variant", module: "Products & Catalogue", action: "create" },
  { name: "delete-uploaded-excel-file", label: "Delete Uploaded Excel Files", module: "Products & Catalogue", action: "delete" },

  // 5. Product Media & Bullet Points
  { name: "productImage-list", label: "View Product Images", module: "Product Media & Bullets", action: "list" },
  { name: "productImage-create", label: "Upload Product Images", module: "Product Media & Bullets", action: "create" },
  { name: "productImage-edit", label: "Edit Product Images", module: "Product Media & Bullets", action: "edit" },
  { name: "productImage-delete", label: "Delete Product Images", module: "Product Media & Bullets", action: "delete" },
  { name: "productImage-excel-upload", label: "Bulk Upload Product Images (Excel)", module: "Product Media & Bullets", action: "excel" },
  { name: "bullet-point-list", label: "View Category Bullet Points", module: "Product Media & Bullets", action: "list" },
  { name: "bullet-point-create", label: "Create Category Bullet Point", module: "Product Media & Bullets", action: "create" },
  { name: "bullet-point-edit", label: "Edit Category Bullet Point", module: "Product Media & Bullets", action: "edit" },
  { name: "bullet-point-delete", label: "Delete Category Bullet Point", module: "Product Media & Bullets", action: "delete" },
  { name: "product-bullet-point-list", label: "View Product Bullet Points", module: "Product Media & Bullets", action: "list" },
  { name: "product-bullet-point-create", label: "Create Product Bullet Point", module: "Product Media & Bullets", action: "create" },
  { name: "product-bullet-point-edit", label: "Edit Product Bullet Point", module: "Product Media & Bullets", action: "edit" },
  { name: "product-bullet-point-delete", label: "Delete Product Bullet Point", module: "Product Media & Bullets", action: "delete" },
  { name: "product-bullet-point-excel", label: "Bulk Upload Product Bullets (Excel)", module: "Product Media & Bullets", action: "excel" },

  // 6. Categories & Attributes
  { name: "category-list", label: "View Categories", module: "Categories & Attributes", action: "list" },
  { name: "category-create", label: "Create Category", module: "Categories & Attributes", action: "create" },
  { name: "category-edit", label: "Edit Category", module: "Categories & Attributes", action: "edit" },
  { name: "category-delete", label: "Delete Category", module: "Categories & Attributes", action: "delete" },
  { name: "subcategory-list", label: "View Subcategories / Collections", module: "Categories & Attributes", action: "list" },
  { name: "subcategory-create", label: "Create Subcategory", module: "Categories & Attributes", action: "create" },
  { name: "subcategory-edit", label: "Edit Subcategory", module: "Categories & Attributes", action: "edit" },
  { name: "subcategory-delete", label: "Delete Subcategory", module: "Categories & Attributes", action: "delete" },
  { name: "brand-list", label: "View Brands Master", module: "Categories & Attributes", action: "list" },
  { name: "color-list", label: "View Colors Master", module: "Categories & Attributes", action: "list" },
  { name: "color-create", label: "Create Color", module: "Categories & Attributes", action: "create" },
  { name: "color-edit", label: "Edit Color", module: "Categories & Attributes", action: "edit" },
  { name: "color-delete", label: "Delete Color", module: "Categories & Attributes", action: "delete" },
  { name: "size-list", label: "View Sizes Master", module: "Categories & Attributes", action: "list" },
  { name: "size-create", label: "Create Size", module: "Categories & Attributes", action: "create" },
  { name: "size-edit", label: "Edit Size", module: "Categories & Attributes", action: "edit" },
  { name: "size-delete", label: "Delete Size", module: "Categories & Attributes", action: "delete" },
  { name: "material-list", label: "View Materials Master", module: "Categories & Attributes", action: "list" },
  { name: "material-create", label: "Create Material", module: "Categories & Attributes", action: "create" },
  { name: "material-edit", label: "Edit Material", module: "Categories & Attributes", action: "edit" },
  { name: "material-delete", label: "Delete Material", module: "Categories & Attributes", action: "delete" },

  // 7. Orders & Dispatch
  { name: "order-list", label: "View Orders & Invoices", module: "Orders & Dispatch", action: "list" },
  { name: "order-create", label: "Create Manual Order", module: "Orders & Dispatch", action: "create" },
  { name: "order-edit", label: "Update Order Status & Details", module: "Orders & Dispatch", action: "edit" },
  { name: "order-delete", label: "Delete Order", module: "Orders & Dispatch", action: "delete" },
  { name: "order-cancel-log-list", label: "View Cancelled Order Logs", module: "Orders & Dispatch", action: "list" },
  { name: "orderTransport-list", label: "View Transport / Courier Details", module: "Orders & Dispatch", action: "list" },
  { name: "orderTransport-create", label: "Assign Courier & Tracking", module: "Orders & Dispatch", action: "create" },
  { name: "orderTransport-edit", label: "Edit Transport / Tracking Info", module: "Orders & Dispatch", action: "edit" },
  { name: "orderTransport-delete", label: "Delete Transport Record", module: "Orders & Dispatch", action: "delete" },

  // 8. Payments & Shipping
  { name: "payment-list", label: "View Payment Transactions", module: "Payments & Shipping", action: "list" },
  { name: "payment-create", label: "Record / Create Payment", module: "Payments & Shipping", action: "create" },
  { name: "payment-edit", label: "Update Payment Status", module: "Payments & Shipping", action: "edit" },
  { name: "payment-delete", label: "Delete Payment Record", module: "Payments & Shipping", action: "delete" },
  { name: "shipping_charge-list", label: "View Shipping Rules", module: "Payments & Shipping", action: "list" },
  { name: "shipping_charge-create", label: "Create Shipping Rule", module: "Payments & Shipping", action: "create" },
  { name: "shipping_charge-edit", label: "Edit Shipping Rule", module: "Payments & Shipping", action: "edit" },
  { name: "shipping_charge-delete", label: "Delete Shipping Rule", module: "Payments & Shipping", action: "delete" },

  // 9. Discounts, Enquiries & Remarks
  { name: "discount-list", label: "View Discount Coupons", module: "Discounts, Enquiries & Remarks", action: "list" },
  { name: "discount-create", label: "Create Discount Coupon", module: "Discounts, Enquiries & Remarks", action: "create" },
  { name: "discount-edit", label: "Edit Discount Coupon", module: "Discounts, Enquiries & Remarks", action: "edit" },
  { name: "discount-delete", label: "Delete Discount Coupon", module: "Discounts, Enquiries & Remarks", action: "delete" },
  { name: "enquiry-list", label: "View Enquiries & Leads", module: "Discounts, Enquiries & Remarks", action: "list" },
  { name: "enquiry-create", label: "Create Enquiry", module: "Discounts, Enquiries & Remarks", action: "create" },
  { name: "enquiry-edit", label: "Edit / Follow-up Enquiry", module: "Discounts, Enquiries & Remarks", action: "edit" },
  { name: "enquiry-delete", label: "Delete Enquiry", module: "Discounts, Enquiries & Remarks", action: "delete" },
  { name: "enquiry-excel-upload", label: "Bulk Upload Enquiries (Excel)", module: "Discounts, Enquiries & Remarks", action: "excel" },
  { name: "remark-list", label: "View Remark Templates", module: "Discounts, Enquiries & Remarks", action: "list" },
  { name: "remark-create", label: "Create Remark Template", module: "Discounts, Enquiries & Remarks", action: "create" },
  { name: "remark-edit", label: "Edit Remark Template", module: "Discounts, Enquiries & Remarks", action: "edit" },
  { name: "remark-delete", label: "Delete Remark Template", module: "Discounts, Enquiries & Remarks", action: "delete" },
  { name: "remark-log-list", label: "View Remark Log Reports", module: "Discounts, Enquiries & Remarks", action: "list" },

  // 10. Content, Website & Locations
  { name: "frontPage-edit", label: "Edit Homepage & Storefront Settings", module: "Content, Website & Locations", action: "edit" },
  { name: "slider-list", label: "View Hero Sliders & Banners", module: "Content, Website & Locations", action: "list" },
  { name: "slider-create", label: "Create Hero Slider / Banner", module: "Content, Website & Locations", action: "create" },
  { name: "slider-edit", label: "Edit Hero Slider / Banner", module: "Content, Website & Locations", action: "edit" },
  { name: "slider-delete", label: "Delete Hero Slider / Banner", module: "Content, Website & Locations", action: "delete" },
  { name: "blog-list", label: "View Blogs", module: "Content, Website & Locations", action: "list" },
  { name: "blog-create", label: "Create Blog Post", module: "Content, Website & Locations", action: "create" },
  { name: "blog-edit", label: "Edit Blog Post", module: "Content, Website & Locations", action: "edit" },
  { name: "blog-delete", label: "Delete Blog Post", module: "Content, Website & Locations", action: "delete" },
  { name: "career-list", label: "View Careers / Jobs", module: "Content, Website & Locations", action: "list" },
  { name: "career-create", label: "Create Job Opening", module: "Content, Website & Locations", action: "create" },
  { name: "career-edit", label: "Edit Job Opening", module: "Content, Website & Locations", action: "edit" },
  { name: "career-delete", label: "Delete Job Opening", module: "Content, Website & Locations", action: "delete" },
  { name: "content-list", label: "View CMS Pages & Policies", module: "Content, Website & Locations", action: "list" },
  { name: "content-create", label: "Create CMS Page", module: "Content, Website & Locations", action: "create" },
  { name: "content-edit", label: "Edit CMS Page", module: "Content, Website & Locations", action: "edit" },
  { name: "content-delete", label: "Delete CMS Page", module: "Content, Website & Locations", action: "delete" },
  { name: "country-list", label: "View Countries Master", module: "Content, Website & Locations", action: "list" },
  { name: "country-create", label: "Create Country", module: "Content, Website & Locations", action: "create" },
  { name: "country-edit", label: "Edit Country", module: "Content, Website & Locations", action: "edit" },
  { name: "state-list", label: "View States Master", module: "Content, Website & Locations", action: "list" },
  { name: "state-create", label: "Create State", module: "Content, Website & Locations", action: "create" },
  { name: "state-edit", label: "Edit State", module: "Content, Website & Locations", action: "edit" },
  { name: "city-list", label: "View Cities Master", module: "Content, Website & Locations", action: "list" },
  { name: "city-create", label: "Create City", module: "Content, Website & Locations", action: "create" },
  { name: "city-edit", label: "Edit City", module: "Content, Website & Locations", action: "edit" },
  { name: "city-excel-upload", label: "Bulk Upload Cities (Excel)", module: "Content, Website & Locations", action: "excel" },
  { name: "pincode-list", label: "View Pincodes Master", module: "Content, Website & Locations", action: "list" },
  { name: "pincode-create", label: "Create Pincode", module: "Content, Website & Locations", action: "create" },
  { name: "pincode-edit", label: "Edit Pincode", module: "Content, Website & Locations", action: "edit" },
  { name: "pincode-delete", label: "Delete Pincode", module: "Content, Website & Locations", action: "delete" },
  { name: "pincode-excel-upload", label: "Bulk Upload Pincodes (Excel)", module: "Content, Website & Locations", action: "excel" },
];

export const DEFAULT_ADMIN_ROLES: RoleSeedDef[] = [
  {
    name: "Super Admin",
    department: "Management",
    description: "Unrestricted access across all system modules, staff accounts, roles, reports, and storefront settings.",
    isSystem: true,
    permissions: ["all"],
  },
  {
    name: "Admin",
    department: "Management",
    description: "Full operational admin access across catalogue, orders, customers, discounts, and reports.",
    isSystem: true,
    permissions: LARAVEL_PERMISSIONS.filter(
      (p) => p.module !== "Roles & Permissions" && p.name !== "user-delete"
    ).map((p) => p.name),
  },
  {
    name: "Catalogue Manager",
    department: "Catalogue & Product",
    description: "Manage products, variants, categories, subcategories, images, bullet points, attributes, and Excel imports.",
    isSystem: true,
    permissions: LARAVEL_PERMISSIONS.filter(
      (p) =>
        p.module === "Products & Catalogue" ||
        p.module === "Product Media & Bullets" ||
        p.module === "Categories & Attributes"
    ).map((p) => p.name),
  },
  {
    name: "Order Dispatcher",
    department: "Orders & Dispatch",
    description: "Process orders, generate invoices, assign courier partners, update tracking numbers, and manage shipping rules.",
    isSystem: true,
    permissions: [
      "order-list",
      "order-edit",
      "order-cancel-log-list",
      "orderTransport-list",
      "orderTransport-create",
      "orderTransport-edit",
      "shipping_charge-list",
      "customer-list",
      "pincode-list",
    ],
  },
  {
    name: "Sales Executive",
    department: "Sales & Dealer Network",
    description: "Manage dealer & B2B customer accounts, follow up enquiries, log call remarks, and track orders.",
    isSystem: true,
    permissions: [
      "customer-index",
      "customer-list",
      "customer-create",
      "customer-edit",
      "enquiry-list",
      "enquiry-create",
      "enquiry-edit",
      "order-list",
      "order-create",
      "remark-list",
      "remark-log-list",
      "user-log-remark-index",
      "product-list",
    ],
  },
  {
    name: "Customer Support Manager",
    department: "Customer Support",
    description: "Approve B2B registrations, resolve enquiries, manage customer addresses, and log remark history.",
    isSystem: true,
    permissions: [
      "customer-index",
      "customer-list",
      "customer-edit",
      "user-address-list",
      "user-address-create",
      "user-address-edit",
      "enquiry-list",
      "enquiry-edit",
      "order-list",
      "order-cancel-log-list",
      "remark-list",
      "remark-create",
      "remark-log-list",
      "user-log-remark-index",
    ],
  },
  {
    name: "Accounts",
    department: "Accounts & Billing",
    description: "Review payment transactions, reconcile Razorpay/COD orders, manage shipping charges and discount audits.",
    isSystem: true,
    permissions: [
      "order-list",
      "order-cancel-log-list",
      "payment-list",
      "payment-create",
      "payment-edit",
      "discount-list",
      "shipping_charge-list",
      "customer-list",
    ],
  },
  {
    name: "Digital Marketing",
    department: "Digital Marketing & Content",
    description: "Manage homepage banners, sliders, blogs, CMS content, discount coupons, and product SEO metadata.",
    isSystem: true,
    permissions: [
      "frontPage-edit",
      "slider-list",
      "slider-create",
      "slider-edit",
      "slider-delete",
      "blog-list",
      "blog-create",
      "blog-edit",
      "blog-delete",
      "content-list",
      "content-create",
      "content-edit",
      "discount-list",
      "discount-create",
      "discount-edit",
      "product-list",
      "product-edit",
      "productImage-list",
      "productImage-create",
    ],
  },
  {
    name: "Employee",
    department: "Sales & Dealer Network",
    description: "Standard internal staff role with read access to products, orders, customers, and enquiries.",
    isSystem: false,
    permissions: [
      "product-list",
      "order-list",
      "customer-index",
      "customer-list",
      "enquiry-list",
      "remark-log-list",
    ],
  },
];
