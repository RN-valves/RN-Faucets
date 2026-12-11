"use client";

import React from "react";
import { formatOrderDateIST } from "@/utils/dateTime";

export interface InvoiceOrderItem {
  id?: string | number;
  name: string;
  code?: string;
  color?: string;
  price: number;
  quantity: number;
  hsn?: string;
}

export interface InvoiceOrderLike {
  id: string;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  businessName?: string;
  gstNumber?: string;
  customer?: {
    businessName?: string;
    gstNumber?: string;
    email?: string;
  };
  items?: InvoiceOrderItem[];
  totalAmount?: number;
  discountAmount?: number;
  shippingAmount?: number;
  deliveryCharge?: number;
  paymentMethod?: string;
  paymentStatus?: string;
  orderDate?: string;
  createdAt?: string;
  shippingAddress?: {
    firstName?: string;
    lastName?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    state?: string;
    pinCode?: string;
  };
}

export function getInvoiceOrderNumber(orderId?: string): string {
  if (!orderId) return "";
  return orderId.replace(/-/g, "").replace(/^RNORD|^RNOD|^ORD|^OD|^#/i, "") || orderId.replace(/\D/g, "") || orderId;
}

export function getInvoiceFilename(orderId?: string): string {
  const num = getInvoiceOrderNumber(orderId);
  const cleanId = orderId
    ? orderId.replace(/-/g, "").replace(/ORD/i, "OD")
    : `RNOD${num}`;
  const finalId = /^RNOD/i.test(cleanId) ? cleanId : `RNOD${num}`;
  return `${finalId}_Invoice.pdf`;
}

/**
 * Generates and downloads an exact A4 PDF from the rendered OrderInvoiceDocument element
 * using html2canvas + jsPDF (identical to Admin "Download Order PDF").
 */
export async function downloadOrderInvoicePdf(
  order: InvoiceOrderLike,
  elementId: string
): Promise<void> {
  const filename = getInvoiceFilename(order.id);

  try {
    if (!(window as any).html2canvas) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js";
        script.onload = resolve;
        script.onerror = reject;
        document.body.appendChild(script);
      });
    }
    if (!(window as any).jspdf) {
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js";
        script.onload = resolve;
        script.onerror = reject;
        document.body.appendChild(script);
      });
    }

    const element = document.getElementById(elementId);
    if (!element) throw new Error("Invoice template element not found");

    const images = Array.from(element.querySelectorAll("img"));
    await Promise.all(
      images.map((img) => {
        if (img.complete) return Promise.resolve();
        return new Promise((res) => {
          img.onload = res;
          img.onerror = res;
        });
      })
    );

    const prevLeft = element.style.left;
    const prevTop = element.style.top;
    const prevVisibility = element.style.visibility;
    const prevOpacity = element.style.opacity;
    const wasOffscreen = prevLeft === "-99999px";

    if (wasOffscreen) {
      element.style.left = "0px";
      element.style.top = "0px";
      element.style.visibility = "visible";
      element.style.opacity = "1";
      await new Promise((r) => setTimeout(r, 60));
    }

    const html2canvas = (window as any).html2canvas;
    const jspdfModule = (window as any).jspdf || window;
    const jsPDF = jspdfModule.jsPDF || (window as any).jsPDF;

    const canvas = await html2canvas(element, {
      scale: 2.5,
      useCORS: true,
      logging: false,
      backgroundColor: "#FFFFFF",
      width: element.offsetWidth || 800,
      height: element.offsetHeight,
    });

    if (wasOffscreen) {
      element.style.left = prevLeft;
      element.style.top = prevTop;
      element.style.visibility = prevVisibility;
      element.style.opacity = prevOpacity;
    }

    const imgData = canvas.toDataURL("image/jpeg", 0.98);
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pdfW = pdf.internal.pageSize.getWidth ? pdf.internal.pageSize.getWidth() : 210;
    const pdfH = pdf.internal.pageSize.getHeight ? pdf.internal.pageSize.getHeight() : 297;
    const imgH = (canvas.height * (pdfW - 10)) / canvas.width;

    pdf.addImage(imgData, "JPEG", 5, 5, pdfW - 10, Math.min(imgH, pdfH - 10));
    pdf.save(filename);
  } catch (e) {
    console.error("Direct PDF download failed, falling back to print:", e);
    const oldTitle = document.title;
    document.title = filename.replace(/\.pdf$/, "");
    window.print();
    document.title = oldTitle;
  }
}

interface OrderInvoiceDocumentProps {
  order: InvoiceOrderLike;
  id?: string;
  fallbackBusinessName?: string;
  fallbackGstNumber?: string;
  offscreen?: boolean;
}

export default function OrderInvoiceDocument({
  order,
  id,
  fallbackBusinessName,
  fallbackGstNumber,
  offscreen = false,
}: OrderInvoiceDocumentProps) {
  const items = Array.isArray(order.items) ? order.items : [];
  const subtotal = items.reduce(
    (acc, it) => acc + (Number(it.price) || 0) * (Number(it.quantity) || 1),
    0
  );
  const discountVal = Number(order.discountAmount || 0);
  const shippingVal = Number(order.shippingAmount ?? order.deliveryCharge ?? 0);
  const grandTotal = Number(order.totalAmount || subtotal - discountVal + shippingVal);

  const orderNum = getInvoiceOrderNumber(order.id);
  const businessName = order.businessName || order.customer?.businessName || fallbackBusinessName || "";
  const gstNumber = order.gstNumber || order.customer?.gstNumber || fallbackGstNumber || "";

  const rawEmail =
    (order.customerEmail && !order.customerEmail.includes("noreply") ? order.customerEmail : "") ||
    (order.shippingAddress?.email && !order.shippingAddress.email.includes("noreply")
      ? order.shippingAddress.email
      : "") ||
    order.customer?.email ||
    "";

  const paymentTerm =
    order.paymentMethod === "Cash on Delivery"
      ? "COD"
      : order.paymentStatus === "Paid"
      ? "Prepaid"
      : order.paymentMethod || "Prepaid";

  const containerStyle: React.CSSProperties = offscreen
    ? {
        position: "fixed",
        left: "-99999px",
        top: 0,
        width: "800px",
        backgroundColor: "#FFFFFF",
        color: "#111827",
        padding: "28px 32px",
        border: "1px solid #cccccc",
        borderRadius: "12px",
        fontFamily: "'Times New Roman', Times, serif",
        fontSize: "13.5px",
        lineHeight: 1.45,
        boxSizing: "border-box",
        zIndex: 999999,
        pointerEvents: "none",
      }
    : {
        width: "100%",
        maxWidth: "800px",
        backgroundColor: "#FFFFFF",
        color: "#111827",
        padding: "28px 32px",
        border: "1px solid #cccccc",
        borderRadius: "12px",
        fontFamily: "'Times New Roman', Times, serif",
        fontSize: "13.5px",
        lineHeight: 1.45,
        boxSizing: "border-box",
      };

  return (
    <div id={id} className="rn-order-invoice-doc" style={containerStyle}>
      {/* Header Section */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          paddingBottom: "12px",
          gap: "16px",
        }}
      >
        <div style={{ width: "58%" }}>
          <h4
            style={{
              margin: "0 0 8px 0",
              fontSize: "16px",
              fontWeight: 800,
              letterSpacing: "0.3px",
              color: "#000000",
            }}
          >
            RN FAUCETS PRIVATE LIMITED
          </h4>
          <p style={{ margin: "3px 0", fontSize: "13px", color: "#222222" }}>
            Address: B-68 Site-4 Industrial Area, Sahibabad Ghaziabad-201010
          </p>
          <p style={{ margin: "3px 0", fontSize: "13px", color: "#222222" }}>Phone: 1800123400400</p>
          <p style={{ margin: "3px 0", fontSize: "13px", color: "#222222" }}>Email: enquiry@rnvalves.com</p>
          <p style={{ margin: "3px 0", fontSize: "13px", color: "#222222" }}>
            website: <span style={{ color: "#0044cc", textDecoration: "underline" }}>www.rnvalves.com</span>
          </p>
          <p style={{ margin: "3px 0", fontSize: "13px", color: "#222222" }}>
            <strong>GSTIN No.: 09AAKCR3772K1ZR</strong>
          </p>
        </div>

        <div
          style={{
            width: "40%",
            textAlign: "right",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end",
          }}
        >
          <div style={{ marginBottom: "8px" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/users/images/logoc.png"
              alt="RN Valves & Faucets"
              width={100}
              style={{ width: "100px", height: "auto", display: "block", marginLeft: "auto", objectFit: "contain" }}
            />
          </div>
          <h2 style={{ margin: "4px 0 2px 0", fontSize: "22px", fontWeight: 800, color: "#000000" }}>
            RNOD #{orderNum}
          </h2>
          <p style={{ margin: "2px 0", fontSize: "13px", color: "#333333" }}>
            Date: {formatOrderDateIST(order.createdAt, order.orderDate)}
          </p>
        </div>
      </div>

      {/* Bill To */}
      <div style={{ marginTop: "24px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 800, margin: "0 0 8px 0", color: "#000000" }}>Bill To:</h2>
        <p style={{ margin: "3px 0", fontSize: "14px", fontWeight: 700, color: "#111111" }}>
          {order.shippingAddress?.firstName || order.customerName || "—"} {order.shippingAddress?.lastName || ""}
        </p>
        {businessName && (
          <p style={{ margin: "2px 0", fontSize: "13px", fontWeight: 700, color: "#222222" }}>
            Company: {businessName}
          </p>
        )}
        {gstNumber && (
          <p style={{ margin: "3px 0", fontSize: "13px", fontWeight: 800, color: "#000000" }}>
            <strong>Buyer&apos;s GSTIN: {gstNumber}</strong>
          </p>
        )}
        <p style={{ margin: "3px 0", fontSize: "13px", color: "#222222" }}>
          {order.shippingAddress?.address ? `${order.shippingAddress.address}, ` : ""}
          {order.shippingAddress?.city ? `${order.shippingAddress.city}, ` : ""}
          {order.shippingAddress?.state ? `${order.shippingAddress.state} ` : ""}
          {order.shippingAddress?.pinCode ? `${order.shippingAddress.pinCode}` : ""}
        </p>
        <p style={{ margin: "3px 0", fontSize: "13px", color: "#222222" }}>
          Phone: {order.shippingAddress?.phone || order.customerPhone || "—"}
        </p>
        {rawEmail && (
          <p style={{ margin: "3px 0", fontSize: "13px", color: "#222222" }}>Email: {rawEmail}</p>
        )}
      </div>

      {/* Order Details Table */}
      <div style={{ marginTop: "24px", overflowX: "auto" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 800, margin: "0 0 8px 0", color: "#000000" }}>Order Details:</h2>
        <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "10px" }}>
          <thead>
            <tr>
              <th
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  textAlign: "left",
                  paddingLeft: "14px",
                  backgroundColor: "#f0f0f0",
                  fontWeight: 800,
                  color: "#000000",
                  fontSize: "12.5px",
                }}
              >
                Product Description
              </th>
              <th
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  width: "120px",
                  textAlign: "center",
                  backgroundColor: "#f0f0f0",
                  fontWeight: 800,
                  color: "#000000",
                  fontSize: "12.5px",
                }}
              >
                Code
              </th>
              <th
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  width: "90px",
                  textAlign: "center",
                  backgroundColor: "#f0f0f0",
                  fontWeight: 800,
                  color: "#000000",
                  fontSize: "12.5px",
                }}
              >
                HSN
              </th>
              <th
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  width: "60px",
                  textAlign: "center",
                  backgroundColor: "#f0f0f0",
                  fontWeight: 800,
                  color: "#000000",
                  fontSize: "12.5px",
                }}
              >
                QTY
              </th>
              <th
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  width: "90px",
                  textAlign: "center",
                  backgroundColor: "#f0f0f0",
                  fontWeight: 800,
                  color: "#000000",
                  fontSize: "12.5px",
                }}
              >
                Unit Price
              </th>
              <th
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  width: "90px",
                  textAlign: "center",
                  backgroundColor: "#f0f0f0",
                  fontWeight: 800,
                  color: "#000000",
                  fontSize: "12.5px",
                }}
              >
                Total
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, idx) => (
              <tr key={idx}>
                <td
                  style={{
                    border: "1px solid #cccccc",
                    padding: "8px 10px",
                    textAlign: "left",
                    paddingLeft: "14px",
                    fontSize: "12.5px",
                    color: "#111827",
                  }}
                >
                  {item.name} {item.color ? `(${item.color})` : ""}
                </td>
                <td
                  style={{
                    border: "1px solid #cccccc",
                    padding: "8px 10px",
                    textAlign: "center",
                    fontSize: "12.5px",
                    color: "#111827",
                  }}
                >
                  {item.code || item.id || "—"}
                </td>
                <td
                  style={{
                    border: "1px solid #cccccc",
                    padding: "8px 10px",
                    textAlign: "center",
                    fontSize: "12.5px",
                    color: "#111827",
                  }}
                >
                  {item.hsn || "84818090"}
                </td>
                <td
                  style={{
                    border: "1px solid #cccccc",
                    padding: "8px 10px",
                    textAlign: "center",
                    fontSize: "12.5px",
                    color: "#111827",
                  }}
                >
                  {item.quantity}
                </td>
                <td
                  style={{
                    border: "1px solid #cccccc",
                    padding: "8px 10px",
                    textAlign: "center",
                    fontSize: "12.5px",
                    color: "#111827",
                  }}
                >
                  {item.price}
                </td>
                <td
                  style={{
                    border: "1px solid #cccccc",
                    padding: "8px 10px",
                    textAlign: "center",
                    fontSize: "12.5px",
                    color: "#111827",
                  }}
                >
                  {(item.price * item.quantity).toFixed(item.price % 1 === 0 ? 0 : 2)}
                </td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th
                colSpan={5}
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  textAlign: "right",
                  paddingRight: "16px",
                  backgroundColor: "#f0f0f0",
                  fontWeight: 800,
                  fontSize: "12.5px",
                  color: "#000000",
                }}
              >
                Subtotal:
              </th>
              <td
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  textAlign: "center",
                  fontWeight: 800,
                  fontSize: "12.5px",
                  color: "#111827",
                }}
              >
                {subtotal.toFixed(subtotal % 1 === 0 ? 0 : 2)}
              </td>
            </tr>
            {discountVal > 0 && (
              <tr>
                <th
                  colSpan={5}
                  style={{
                    border: "1px solid #cccccc",
                    padding: "8px 10px",
                    textAlign: "right",
                    paddingRight: "16px",
                    backgroundColor: "#f0f0f0",
                    fontWeight: 800,
                    fontSize: "12.5px",
                    color: "#000000",
                  }}
                >
                  Discount:
                </th>
                <td
                  style={{
                    border: "1px solid #cccccc",
                    padding: "8px 10px",
                    textAlign: "center",
                    color: "#16a34a",
                    fontWeight: "bold",
                    fontSize: "12.5px",
                  }}
                >
                  - {discountVal.toFixed(2)}
                </td>
              </tr>
            )}
            <tr>
              <th
                colSpan={5}
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  textAlign: "right",
                  paddingRight: "16px",
                  backgroundColor: "#f0f0f0",
                  fontWeight: 800,
                  fontSize: "12.5px",
                  color: "#000000",
                }}
              >
                Shipping Charges:
              </th>
              <td
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  textAlign: "center",
                  fontWeight: 800,
                  fontSize: "12.5px",
                  color: "#111827",
                }}
              >
                {shippingVal}
              </td>
            </tr>
            <tr>
              <th
                colSpan={5}
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  textAlign: "right",
                  paddingRight: "16px",
                  backgroundColor: "#f0f0f0",
                  fontWeight: 800,
                  fontSize: "12.5px",
                  color: "#000000",
                }}
              >
                Total:
              </th>
              <td
                style={{
                  border: "1px solid #cccccc",
                  padding: "8px 10px",
                  textAlign: "center",
                  fontWeight: "bold",
                  fontSize: "12.5px",
                  color: "#111827",
                }}
              >
                {grandTotal.toFixed(grandTotal % 1 === 0 ? 0 : 2)}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Payment Terms */}
      <div style={{ marginTop: "24px", paddingTop: "6px" }}>
        <h2 style={{ fontSize: "18px", fontWeight: 800, margin: "0 0 8px 0", color: "#000000" }}>
          Payment Terms:
        </h2>
        <p style={{ margin: "4px 0", fontSize: "13px", color: "#222222" }}>
          Payment Method: <strong>{paymentTerm}</strong>
        </p>
      </div>
    </div>
  );
}
