"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  addToCart,
  getCartItems,
  removeFromCart,
  updateCartQuantity,
} from "@/utils/cart";

interface WebMCPToolDefinition {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: {
    readOnlyHint?: boolean;
  };
  execute: (args: Record<string, any>) => Promise<unknown> | unknown;
}

interface ModelContextAPI {
  registerTool?: (tool: WebMCPToolDefinition) => void;
  unregisterTool?: (name: string) => void;
}

function summarizeCart() {
  const items = getCartItems();
  const totalQuantity = items.reduce((sum, i) => sum + (Number(i.quantity) || 1), 0);
  const subtotalINR = items.reduce(
    (sum, i) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 1),
    0
  );
  return {
    itemCount: items.length,
    totalQuantity,
    subtotalINR,
    currency: "INR",
    items,
    cartUrl: "https://rnvalves.com/cart",
    checkoutUrl: "https://rnvalves.com/checkout",
  };
}

export default function WebMCPProvider() {
  const router = useRouter();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const nav = navigator as Navigator & { modelContext?: ModelContextAPI };
    const mc = nav.modelContext;
    if (!mc || typeof mc.registerTool !== "function") return;

    const registeredNames: string[] = [];

    const register = (tool: WebMCPToolDefinition) => {
      try {
        mc.registerTool?.(tool);
        registeredNames.push(tool.name);
      } catch {
        // Ignore duplicate registration or browser-specific rejections
      }
    };

    register({
      name: "search_products",
      description:
        "Search RN Valves & Faucets products (PTMT & CP faucets, showers, valves, bath accessories) by natural-language query, category, collection, color, or INR price range.",
      annotations: { readOnlyHint: true },
      inputSchema: {
        type: "object",
        properties: {
          q: {
            type: "string",
            description: "Search keywords or natural-language query (e.g. 'pillar cock below 2000', 'G20 wall mixer', 'RNG2039C01')",
          },
          category: {
            type: "string",
            description: "Category name or slug (e.g. 'ptmt-taps-or-faucets', 'cp-faucets', 'showers')",
          },
          collection: {
            type: "string",
            description: "Collection / subcategory name (e.g. 'G20 Collection', 'Amara', 'Alpha Pro')",
          },
          color: {
            type: "string",
            description: "Finish or color filter (e.g. 'Graphite Black Dual', 'Chrome', 'Rose Gold', 'Matte Black')",
          },
          minPrice: { type: "number", description: "Minimum price in INR" },
          maxPrice: { type: "number", description: "Maximum price in INR" },
          limit: { type: "number", description: "Max products to return (1-50, default 15)" },
        },
      },
      execute: async (args = {}) => {
        const params = new URLSearchParams();
        if (args.q) params.set("q", String(args.q));
        if (args.category) params.set("category", String(args.category));
        if (args.collection) params.set("collection", String(args.collection));
        if (args.color) params.set("color", String(args.color));
        if (args.minPrice !== undefined && args.minPrice !== null) params.set("minPrice", String(args.minPrice));
        if (args.maxPrice !== undefined && args.maxPrice !== null) params.set("maxPrice", String(args.maxPrice));
        params.set("limit", String(args.limit || 15));

        const res = await fetch(`/api/ai/catalog?${params.toString()}`);
        return res.json();
      },
    });

    register({
      name: "get_product_details",
      description:
        "Fetch full specifications, INR price, MRP, stock status, warranty, dimensions, images, and sibling color/size variants for a product by SKU or code.",
      annotations: { readOnlyHint: true },
      inputSchema: {
        type: "object",
        required: ["sku"],
        properties: {
          sku: {
            type: "string",
            description: "Product SKU / Article code (e.g. 'RNG2039C01')",
          },
        },
      },
      execute: async (args = {}) => {
        const sku = String(args.sku || "").trim();
        if (!sku) return { error: "sku is required" };
        const res = await fetch(`/api/ai/catalog?sku=${encodeURIComponent(sku)}`);
        return res.json();
      },
    });

    register({
      name: "list_categories",
      description:
        "List all RN Valves & Faucets product categories and collections with product counts and URLs.",
      annotations: { readOnlyHint: true },
      inputSchema: {
        type: "object",
        properties: {},
      },
      execute: async () => {
        const res = await fetch("/api/ai/catalog");
        return res.json();
      },
    });

    register({
      name: "add_to_cart",
      description:
        "Add a product by SKU to the user's shopping cart on rnvalves.com and return the updated cart summary.",
      inputSchema: {
        type: "object",
        required: ["sku"],
        properties: {
          sku: {
            type: "string",
            description: "Product SKU / Article code to add (e.g. 'RNG2039C01')",
          },
          quantity: {
            type: "number",
            description: "Quantity to add (default 1)",
          },
        },
      },
      execute: async (args = {}) => {
        const sku = String(args.sku || "").trim();
        const qty = Math.max(1, Math.floor(Number(args.quantity) || 1));
        if (!sku) return { success: false, error: "sku is required" };

        const res = await fetch(`/api/ai/catalog?sku=${encodeURIComponent(sku)}`);
        const data = await res.json();
        if (!data?.found || !data.product) {
          return { success: false, error: `Product '${sku}' not found` };
        }
        const p = data.product;
        if (!p.inStock) {
          return { success: false, error: `Product '${sku}' is currently out of stock`, product: p };
        }

        addToCart({
          id: String(p.id || p.sku),
          name: String(p.name || p.sku),
          code: String(p.sku),
          price: Number(p.price) || 0,
          image: String(p.image || ""),
          color: String(p.color || "Standard"),
          size: p.size ? String(p.size) : undefined,
          quantity: qty,
        });

        return {
          success: true,
          added: { sku: p.sku, name: p.name, color: p.color, price: p.price, quantity: qty },
          cart: summarizeCart(),
        };
      },
    });

    register({
      name: "get_cart",
      description: "Get the current items, quantities, and INR subtotal in the shopping cart.",
      annotations: { readOnlyHint: true },
      inputSchema: {
        type: "object",
        properties: {},
      },
      execute: () => summarizeCart(),
    });

    register({
      name: "update_cart_item",
      description:
        "Update the quantity of an item in the shopping cart, or set quantity to 0 to remove it.",
      inputSchema: {
        type: "object",
        required: ["sku", "quantity"],
        properties: {
          sku: { type: "string", description: "Product SKU or cart item ID" },
          color: { type: "string", description: "Optional color variant name" },
          quantity: { type: "number", description: "New quantity (0 removes item)" },
        },
      },
      execute: (args = {}) => {
        const target = String(args.sku || "").trim().toLowerCase();
        const color = args.color ? String(args.color).trim().toLowerCase() : "";
        const qty = Math.floor(Number(args.quantity));
        const items = getCartItems();
        const match = items.find(
          (i) =>
            (String(i.code || "").toLowerCase() === target ||
              String(i.id || "").toLowerCase() === target) &&
            (!color || String(i.color || "").toLowerCase() === color)
        );
        if (!match) {
          return { success: false, error: `Item '${args.sku}' not found in cart`, cart: summarizeCart() };
        }
        if (isNaN(qty) || qty <= 0) {
          removeFromCart(match.id, match.color);
        } else {
          updateCartQuantity(match.id, match.color, qty);
        }
        return { success: true, cart: summarizeCart() };
      },
    });

    register({
      name: "navigate_to_page",
      description:
        "Navigate the browser directly to an RN Valves & Faucets page (search results, category/collection, product detail, cart, checkout, R&D, catalogues, contact, or dealer registration).",
      inputSchema: {
        type: "object",
        required: ["page"],
        properties: {
          page: {
            type: "string",
            enum: [
              "home",
              "search",
              "category",
              "product",
              "cart",
              "checkout",
              "r-and-d",
              "catalogues",
              "contact",
              "dealer",
            ],
          },
          query: { type: "string", description: "Search query (when page='search')" },
          slug: { type: "string", description: "Category or collection slug (when page='category' or 'product')" },
          sku: { type: "string", description: "Product SKU (when page='product')" },
        },
      },
      execute: (args = {}) => {
        const page = String(args.page || "home");
        let target = "/";
        switch (page) {
          case "search":
            target = args.query
              ? `/faucets/all?search=${encodeURIComponent(String(args.query))}`
              : "/faucets/all";
            break;
          case "category":
            target = `/faucets/${encodeURIComponent(String(args.slug || "all"))}`;
            break;
          case "product":
            target = `/faucets/${encodeURIComponent(String(args.slug || "all"))}/${encodeURIComponent(String(args.sku || ""))}`;
            break;
          case "cart":
            target = "/cart";
            break;
          case "checkout":
            target = "/checkout";
            break;
          case "r-and-d":
            target = "/r-and-d";
            break;
          case "catalogues":
            target = "/catalogues";
            break;
          case "contact":
            target = "/contact-us";
            break;
          case "dealer":
            target = "/business-user-registration";
            break;
          default:
            target = "/";
        }
        router.push(target);
        return { navigated: true, path: target, url: `https://rnvalves.com${target}` };
      },
    });

    return () => {
      if (typeof mc.unregisterTool === "function") {
        for (const name of registeredNames) {
          try {
            mc.unregisterTool(name);
          } catch {
            // Ignore cleanup errors
          }
        }
      }
    };
  }, [router]);

  return null;
}
