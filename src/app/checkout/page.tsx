"use client";

import { useEffect, useState } from "react";
import Header from "@/components/Header";
import FooterSection from "@/components/FooterSection";
import { getCartItems, saveCartItems, type CartItem } from "@/utils/cart";
import { getCustomerSession, getUserAddressesStorageKey } from "@/utils/customerAuth";
import {
  calculateShippingFee,
  COD_DELIVERY_CHARGE,
  COD_FREE_SHIPPING_THRESHOLD,
  getFreeShippingThreshold,
  ONLINE_FREE_SHIPPING_THRESHOLD,
} from "@/lib/shippingFee";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Pencil,
  Plus,
  Check,
  Truck,
  MapPin,
  Phone,
  Download,
  Headset,
  Tag,
  ShieldCheck,
  CreditCard,
  Banknote,
  ChevronRight,
  Loader2,
  Building2,
  Mail,
  X,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

interface Address {
  id: string;
  name: string;
  label: string;
  phone: string;
  addressLine: string;
  city: string;
  state: string;
  pinCode: string;
}

const LEGACY_SAVED_ADDRESSES_KEY = "rn_saved_addresses";

function generateOrderId(): string {
  return `RNOD${Math.floor(100000 + Math.random() * 900000)}`;
}

function isDefaultOrInvalidCustomerName(name?: string): boolean {
  const trimmed = String(name || "").trim();
  if (trimmed.length < 2) return true;
  return /^(customer(\s*\d+)?|user(\s*\d+)?|guest(\s*\d+)?|valued\s+customer|default(\s+user)?|test(\s+user)?|unknown|n\/a|na|-)$/i.test(
    trimmed
  );
}

function isDefaultOrInvalidCustomerEmail(email?: string): boolean {
  const trimmed = String(email || "").trim().toLowerCase();
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed)) return true;
  return (
    trimmed === "customer@rnvalves.com" ||
    trimmed === "user@rnvalves.com" ||
    trimmed === "guest@rnvalves.com" ||
    trimmed.startsWith("noreply@") ||
    trimmed.startsWith("no-reply@") ||
    trimmed.startsWith("default@") ||
    trimmed.endsWith("@example.com")
  );
}

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isMounted, setIsMounted] = useState(false);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState("");
  const [orderNote, setOrderNote] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [isCouponApplied, setIsCouponApplied] = useState(false);
  const [discountPercent, setDiscountPercent] = useState(0);
  const [discountFixedAmount, setDiscountFixedAmount] = useState(0);
  const [appliedCouponName, setAppliedCouponName] = useState("");
  const [isCheckingCoupon, setIsCheckingCoupon] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("online"); // online or cod

  // Address creation / edit form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAddrId, setEditingAddrId] = useState<string | null>(null);
  const [newAddr, setNewAddr] = useState({
    name: "",
    label: "HOME",
    phone: "",
    addressLine: "",
    city: "",
    state: "",
    pinCode: "",
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});

  const [isAuthChecking, setIsAuthChecking] = useState(true);

  // Email and GST Invoice Details
  const [checkoutEmail, setCheckoutEmail] = useState("");
  const [emailError, setEmailError] = useState("");
  const [checkoutGstNumber, setCheckoutGstNumber] = useState("");
  const [checkoutBusinessName, setCheckoutBusinessName] = useState("");
  const [isGstApplied, setIsGstApplied] = useState(false);

  const [availableDiscounts, setAvailableDiscounts] = useState<any[]>([]);
  const [couponFeedback, setCouponFeedback] = useState<{ type: "success" | "error"; message: string } | null>(null);
  const [userManuallyRemovedCoupon, setUserManuallyRemovedCoupon] = useState(false);
  const [isManualCouponApplied, setIsManualCouponApplied] = useState(false);
  const [appliedCouponPrepaidOnly, setAppliedCouponPrepaidOnly] = useState(false);
  const [appliedCouponFreeShipping, setAppliedCouponFreeShipping] = useState(false);

  // Dynamic delivery date states
  const [minDeliveryDate, setMinDeliveryDate] = useState("");
  const [maxDeliveryDate, setMaxDeliveryDate] = useState("");

  useEffect(() => {
    setIsMounted(true);
    const session = getCustomerSession();
    if (!session) {
      router.replace("/login-user?redirect=/checkout");
      return;
    }
    setIsAuthChecking(false);

    if (session) {
      if (session.email && !isDefaultOrInvalidCustomerEmail(session.email)) {
        setCheckoutEmail(session.email);
      }
      if (session.gstNumber) {
        setCheckoutGstNumber(session.gstNumber);
        setIsGstApplied(true);
      }
      if (session.businessName) setCheckoutBusinessName(session.businessName);
    }

    // Fetch active discounts list for slab calculations
    fetch("/api/discounts?activeOnly=true")
      .then((res) => res.json())
      .then((data) => {
        if (data.discounts && Array.isArray(data.discounts)) {
          setAvailableDiscounts(data.discounts);
        }
      })
      .catch(() => {});

    // Try fetching fresh profile in background
    fetch("/api/user/profile")
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          if (data.user.email && !isDefaultOrInvalidCustomerEmail(data.user.email)) {
            setCheckoutEmail(data.user.email);
          }
          if (data.user.gstNumber) {
            setCheckoutGstNumber(data.user.gstNumber);
            setIsGstApplied(true);
          }
          if (data.user.businessName) setCheckoutBusinessName(data.user.businessName);
        }
      })
      .catch(() => {});

    const items = getCartItems();
    if (items.length === 0) {
      router.push("/cart");
      return;
    }
    setCartItems(items);

    const options: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" };
    const today = new Date();

    const minDate = new Date(today);
    minDate.setDate(today.getDate() + 4);

    const maxDate = new Date(today);
    maxDate.setDate(today.getDate() + 8);

    setMinDeliveryDate(minDate.toLocaleDateString("en-GB", options));
    setMaxDeliveryDate(maxDate.toLocaleDateString("en-GB", options));

    // Load user-scoped saved addresses (never load unscoped global addresses from previous users!)
    localStorage.removeItem(LEGACY_SAVED_ADDRESSES_KEY);
    let loadedAddresses: Address[] = [];
    const userAddressKey = getUserAddressesStorageKey(session);
    const stored = userAddressKey ? localStorage.getItem(userAddressKey) : null;
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          loadedAddresses = parsed;
        }
      } catch (err) {
        console.error("Failed to parse saved addresses:", err);
      }
    }

    if (loadedAddresses.length > 0) {
      const sanitizedAddresses = loadedAddresses.map((addr) => ({
        ...addr,
        name: isDefaultOrInvalidCustomerName(addr.name) ? "" : addr.name,
      }));
      setAddresses(sanitizedAddresses);
      setSelectedAddressId(sanitizedAddresses[0].id);
      if (isDefaultOrInvalidCustomerName(sanitizedAddresses[0].name)) {
        setEditingAddrId(sanitizedAddresses[0].id);
        setNewAddr({
          name: "",
          label: sanitizedAddresses[0].label || "HOME",
          phone: sanitizedAddresses[0].phone || session?.mobile || "",
          addressLine: sanitizedAddresses[0].addressLine || "",
          city: sanitizedAddresses[0].city || "",
          state: sanitizedAddresses[0].state || "",
          pinCode: sanitizedAddresses[0].pinCode || "",
        });
        setShowAddForm(true);
      }
    } else {
      setAddresses([]);
      setShowAddForm(true);
      if (session) {
        setNewAddr((prev) => ({
          ...prev,
          name: session.name && !isDefaultOrInvalidCustomerName(session.name) ? session.name : "",
          phone: session.mobile || "",
        }));
      }
    }
  }, [router]);

  const handleApplyCoupon = async (specificCode?: string) => {
    if (isCouponApplied && !specificCode) {
      setUserManuallyRemovedCoupon(true);
      setIsManualCouponApplied(false);
      setAppliedCouponPrepaidOnly(false);
      setAppliedCouponFreeShipping(false);
      setIsCouponApplied(false);
      setCouponCode("");
      setDiscountPercent(0);
      setDiscountFixedAmount(0);
      setAppliedCouponName("");
      setCouponFeedback(null);
      return;
    }

    setUserManuallyRemovedCoupon(false);
    const code = (specificCode || couponCode).trim().toUpperCase();
    if (!code) {
      setCouponFeedback({ type: "error", message: "Please enter a valid coupon code." });
      return;
    }

    setIsCheckingCoupon(true);
    setCouponFeedback(null);
    try {
      const activePayLabel = paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment";
      const res = await fetch("/api/discounts/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code, cartTotal: totalMRP, paymentMethod: activePayLabel }),
      });

      const data = await res.json();
      if (res.ok && data.valid) {
        setIsCouponApplied(true);
        setIsManualCouponApplied(true);
        setAppliedCouponPrepaidOnly(Boolean(data.prepaidOnly));
        setAppliedCouponFreeShipping(Boolean(data.freeShipping));
        setAppliedCouponName(data.code);
        setCouponCode(data.code);
        if (data.type === "Amount" || data.type === "Flat" || data.type === "Fixed") {
          setDiscountFixedAmount(Number(data.discountAmount));
          setDiscountPercent(0);
        } else {
          setDiscountPercent(Number(data.value));
          setDiscountFixedAmount(0);
        }
        setCouponFeedback({ type: "success", message: data.message });
      } else {
        setIsCouponApplied(false);
        setIsManualCouponApplied(false);
        setAppliedCouponPrepaidOnly(false);
        setAppliedCouponFreeShipping(false);
        setAppliedCouponName("");
        setDiscountFixedAmount(0);
        setDiscountPercent(0);
        setCouponFeedback({ type: "error", message: data.message || "Invalid coupon code." });
      }
    } catch (err: any) {
      console.error("Coupon verification error:", err);
      setCouponFeedback({ type: "error", message: "Unable to verify coupon code. Please try again." });
    } finally {
      setIsCheckingCoupon(false);
    }
  };

  const handleEditAddress = (addr: Address) => {
    setEditingAddrId(addr.id);
    setNewAddr({
      name: addr.name,
      label: addr.label,
      phone: addr.phone,
      addressLine: addr.addressLine,
      city: addr.city,
      state: addr.state,
      pinCode: addr.pinCode,
    });
    setShowAddForm(true);
  };

  const handleAddressFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errors: Record<string, string> = {};
    if (isDefaultOrInvalidCustomerName(newAddr.name)) {
      errors.name = "Please enter your real full name (default name like 'Customer' is not allowed)";
    }
    if (isDefaultOrInvalidCustomerEmail(checkoutEmail)) {
      errors.email = "A valid personal or business email address is required";
      setEmailError("A valid personal or business email address is required");
    } else {
      setEmailError("");
    }
    if (!newAddr.phone.trim() || newAddr.phone.replace(/[^\d]/g, "").length < 10) {
      errors.phone = "Valid 10-digit phone is required";
    }
    if (!newAddr.addressLine.trim()) errors.addressLine = "Address is required";
    if (!newAddr.city.trim()) errors.city = "City is required";
    if (!newAddr.state.trim()) errors.state = "State is required";
    if (!newAddr.pinCode.trim() || !/^\d{6}$/.test(newAddr.pinCode.trim())) {
      errors.pinCode = "6-digit PIN code is required";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    let updatedList: Address[];
    if (editingAddrId) {
      // Update existing address
      updatedList = addresses.map((a) => (a.id === editingAddrId ? { ...a, ...newAddr, name: newAddr.name.trim() } : a));
      setEditingAddrId(null);
    } else {
      // Create new address
      const created: Address = {
        id: `addr-${Date.now()}`,
        ...newAddr,
        name: newAddr.name.trim(),
      };
      updatedList = [...addresses, created];
      setSelectedAddressId(created.id);
    }

    setAddresses(updatedList);
    if (typeof window !== "undefined") {
      const userAddressKey = getUserAddressesStorageKey();
      if (userAddressKey) {
        localStorage.setItem(userAddressKey, JSON.stringify(updatedList));
      }
      localStorage.removeItem(LEGACY_SAVED_ADDRESSES_KEY);
    }

    setShowAddForm(false);
    const session = getCustomerSession();
    setNewAddr({
      name: session?.name && !isDefaultOrInvalidCustomerName(session.name) ? session.name : "",
      label: "HOME",
      phone: session?.mobile || "",
      addressLine: "",
      city: "",
      state: "",
      pinCode: "",
    });
    setFormErrors({});
  };

  const [isProcessing, setIsProcessing] = useState(false);

  const loadRazorpayScript = (): Promise<boolean> => {
    return new Promise((resolve) => {
      if (typeof window === "undefined") return resolve(false);
      if ((window as any).Razorpay) return resolve(true);
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const handlePlaceOrder = async () => {
    if (isProcessing) return;

    const session = getCustomerSession();
    if (!session) {
      alert("Please log in with your mobile number to place your order.");
      router.push("/login-user?redirect=/checkout");
      return;
    }

    const selectedAddress = addresses.find((a) => a.id === selectedAddressId);
    if (!selectedAddress) {
      setShowAddForm(true);
      alert("Please fill in and save your delivery address (including your full name and email) to place the order.");
      return;
    }

    const candidateName = (selectedAddress.name || "").trim();
    if (isDefaultOrInvalidCustomerName(candidateName)) {
      handleEditAddress({ ...selectedAddress, name: "" });
      setFormErrors((prev) => ({
        ...prev,
        name: "Your real full name is compulsory (default user name is not allowed).",
      }));
      alert("Please enter your real Full Name in the Delivery Address form before placing the order.");
      return;
    }

    const candidateEmail = checkoutEmail.trim();
    if (isDefaultOrInvalidCustomerEmail(candidateEmail)) {
      setEmailError("Your real email address is compulsory to place an order (default email is not allowed).");
      setFormErrors((prev) => ({
        ...prev,
        email: "Your real email address is compulsory to place an order.",
      }));
      alert("Please enter a valid Email Address before placing your order.");
      return;
    }
    setEmailError("");

    const finalEmail = candidateEmail;
    const customerPhone = (selectedAddress.phone || session?.mobile || "").trim();
    if (!customerPhone || customerPhone.replace(/\D/g, "").length < 10) {
      handleEditAddress(selectedAddress);
      setFormErrors((prev) => ({
        ...prev,
        phone: "A valid 10-digit mobile number is required.",
      }));
      alert("Please enter a valid 10-digit phone number.");
      return;
    }
    const customerName = candidateName;
    const finalGst = isGstApplied ? checkoutGstNumber.trim().toUpperCase() : "";
    const finalBusinessName = isGstApplied ? checkoutBusinessName.trim() : "";

    // Sync profile in background with real name & email
    fetch("/api/user/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: customerName,
        email: finalEmail,
        gstNumber: finalGst,
        businessName: finalBusinessName,
      }),
    }).catch(() => {});

    const generatedOrderId = generateOrderId();

    const orderPayload = {
      id: generatedOrderId,
      customerName,
      customerPhone,
      customerEmail: finalEmail,
      gstNumber: finalGst,
      businessName: finalBusinessName,
      discountCode: isCouponApplied ? appliedCouponName : undefined,
      discountAmount: isCouponApplied ? discountAmount : 0,
      shippingAmount: shippingFee,
      deliveryCharge: 0,
      items: cartItems.map((item) => ({
        id: item.id,
        name: item.name,
        code: item.code || item.id,
        color: item.color || "Standard",
        size: item.size,
        price: item.price,
        quantity: item.quantity,
        image: item.image || "",
      })),
      totalAmount: finalTotal,
      paymentMethod: paymentMethod === "online" ? "Online Payment" : "Cash on Delivery",
      paymentStatus: "Pending",
      status: "Pending",
      shippingAddress: {
        firstName: selectedAddress.name,
        lastName: `(${selectedAddress.label})`,
        phone: selectedAddress.phone,
        email: finalEmail,
        address: selectedAddress.addressLine,
        city: selectedAddress.city,
        state: selectedAddress.state,
        pinCode: selectedAddress.pinCode,
      },
      transportNotes: orderNote || "",
      orderDate: new Date().toLocaleString("en-IN", {
        dateStyle: "short",
        timeStyle: "short",
      }),
      deliveryEstimate: `${minDeliveryDate} - ${maxDeliveryDate}`,
    };

    if (paymentMethod === "online") {
      setIsProcessing(true);
      try {
        // Create Order + Original Razorpay Payment Link (plink_... / https://rzp.io/rzp/...)
        const orderRes = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(orderPayload),
        });
        const createdOrder = await orderRes.json();
        if (!orderRes.ok) {
          throw new Error(createdOrder?.error || "Failed to initialize order. Please try again.");
        }
        const authoritativeOrderId = createdOrder?.id || generatedOrderId;
        const authoritativeTotal = Number(createdOrder?.totalAmount) || finalTotal;

        if (createdOrder?.pay_link_url) {
          localStorage.setItem(
            "last_placed_order",
            JSON.stringify({
              items: cartItems,
              total: authoritativeTotal,
              paymentMethod: "Online Payment",
              paymentStatus: "Pending",
              orderId: authoritativeOrderId,
              paymentId: createdOrder.pay_link_id || "",
              orderNote,
              shipping: orderPayload.shippingAddress,
              shippingAmount: Number(createdOrder?.shippingAmount ?? shippingFee),
            })
          );
          window.location.href = createdOrder.pay_link_url;
          return;
        }

        const loaded = await loadRazorpayScript();
        if (!loaded) {
          alert("Unable to load Razorpay payment gateway. Please check your internet connection.");
          setIsProcessing(false);
          return;
        }

        const res = await fetch("/api/payment/razorpay/create-order", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            amount: authoritativeTotal,
            receipt: authoritativeOrderId,
            notes: {
              customer_name: customerName,
              customer_phone: customerPhone,
              order_id: authoritativeOrderId,
            },
          }),
        });

        const orderData = await res.json();
        if (!res.ok) {
          throw new Error(orderData.error || "Failed to initialize Razorpay payment");
        }

        const options = {
          key: orderData.keyId || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "rzp_live_suYcAnCphr9CQ8",
          amount: orderData.amount,
          currency: orderData.currency || "INR",
          name: "RN Valves & Faucets",
          description: `Order ${authoritativeOrderId} - ${cartItems.length} item(s)`,
          image: "/images/logo.png",
          order_id: orderData.orderId,
          handler: async function (response: any) {
            try {
              const verifyRes = await fetch("/api/payment/razorpay/verify", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  orderData: {
                    ...orderPayload,
                    id: authoritativeOrderId,
                    uuid: createdOrder?.uuid,
                    legacyId: createdOrder?.legacyId,
                    totalAmount: authoritativeTotal,
                  },
                }),
              });

              const verifyResult = await verifyRes.json();
              if (verifyRes.ok && verifyResult.success) {
                localStorage.setItem(
                  "last_placed_order",
                  JSON.stringify({
                    items: cartItems,
                    total: authoritativeTotal,
                    paymentMethod: "Online Payment",
                    paymentStatus: "Paid",
                    orderId: verifyResult.order?.id || authoritativeOrderId,
                    paymentId: response.razorpay_payment_id,
                    orderNote,
                    shipping: orderPayload.shippingAddress,
                  })
                );
                saveCartItems([]);
                router.push("/order-success");
              } else {
                alert(verifyResult.error || "Payment verification failed. Please contact support.");
              }
            } catch (err: any) {
              console.error("Payment verification error:", err);
              alert("Payment verification error: " + (err.message || "Please contact support"));
            } finally {
              setIsProcessing(false);
            }
          },
          prefill: {
            name: customerName,
            contact: customerPhone,
            email: finalEmail,
          },
          notes: {
            address: `${selectedAddress.addressLine}, ${selectedAddress.city}, ${selectedAddress.state} - ${selectedAddress.pinCode}`,
            account_bank: "IDFC FIRST Bank",
          },
          theme: {
            color: "#dc2626",
          },
          modal: {
            ondismiss: function () {
              setIsProcessing(false);
            },
          },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on("payment.failed", function (response: any) {
          alert(`Payment failed: ${response.error?.description || "Transaction declined"}`);
          setIsProcessing(false);
        });
        rzp.open();
      } catch (error: any) {
        console.error("Online payment error:", error);
        alert(error.message || "Failed to start payment. Please try again or choose Cash on Delivery.");
        setIsProcessing(false);
      }
    } else {
      // Cash on Delivery Flow
      setIsProcessing(true);
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(orderPayload),
        });

        const createdOrder = await res.json();
        if (!res.ok) {
          throw new Error(createdOrder.error || "Failed to place COD order");
        }

        localStorage.setItem(
          "last_placed_order",
          JSON.stringify({
            items: cartItems,
            total: Number(createdOrder?.totalAmount ?? finalTotal),
            paymentMethod: "Cash on Delivery",
            paymentStatus: "Pending",
            orderId: createdOrder.id || generatedOrderId,
            orderNote,
            shipping: orderPayload.shippingAddress,
            shippingAmount: Number(createdOrder?.shippingAmount ?? shippingFee),
          })
        );

        saveCartItems([]);
        router.push("/order-success");
      } catch (err: any) {
        console.error("COD order error:", err);
        alert(err.message || "Failed to place order. Please try again.");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-IN", {
      maximumFractionDigits: 0,
    }).format(price);
  };

  // Pricing calculations
  const totalMRP = cartItems.reduce((acc, item) => acc + item.price * item.quantity, 0);
  const calculatedDiscount =
    discountFixedAmount > 0
      ? discountFixedAmount
      : discountPercent > 0
      ? Math.round(totalMRP * (discountPercent / 100))
      : 0;
  const discountAmount = isCouponApplied ? calculatedDiscount : 0;
  const activePaymentLabel = paymentMethod === "cod" ? "Cash on Delivery" : "Online Payment";
  const activeFreeThreshold = getFreeShippingThreshold(activePaymentLabel);
  const shippingFee =
    isCouponApplied && appliedCouponFreeShipping && paymentMethod === "online"
      ? 0
      : calculateShippingFee(totalMRP, activePaymentLabel);
  const amountNeededForFreeShipping = Math.max(0, activeFreeThreshold - totalMRP);
  const finalTotal = Math.max(0, totalMRP - discountAmount) + shippingFee;
  const progressToDiscount = Math.max(0, 1500 - totalMRP);

  // If user switches to COD while a prepaid-only coupon (e.g. CHRISTMAS10) is applied, clear it with a clear message
  useEffect(() => {
    if (isCouponApplied && appliedCouponPrepaidOnly && paymentMethod === "cod") {
      const removedCode = appliedCouponName || "CHRISTMAS10";
      setIsCouponApplied(false);
      setIsManualCouponApplied(false);
      setAppliedCouponPrepaidOnly(false);
      setAppliedCouponFreeShipping(false);
      setAppliedCouponName("");
      setDiscountPercent(0);
      setDiscountFixedAmount(0);
      setCouponFeedback({
        type: "error",
        message: `${removedCode} is valid only on Prepaid (Online Payment) orders. Switch to Online Payment to apply your Christmas discount!`,
      });
    }
  }, [paymentMethod, isCouponApplied, appliedCouponPrepaidOnly, appliedCouponName]);

  // Auto-Apply matching eligible slab discount (never overrides manual/prepaid-only promo codes like CHRISTMAS10)
  useEffect(() => {
    if (availableDiscounts.length === 0 || totalMRP <= 0 || userManuallyRemovedCoupon || isManualCouponApplied) {
      return;
    }

    const autoSlabDiscounts = availableDiscounts.filter(
      (d) => !d.manualOnly && !d.prepaidOnly
    );

    const eligibleSlab = autoSlabDiscounts.find((d) => {
      const start = Number(d.startValue || 0);
      const end = d.endValue ? Number(d.endValue) : 999999999;
      return totalMRP >= start && totalMRP <= end;
    });

    if (eligibleSlab) {
      if (!isCouponApplied || (appliedCouponName !== eligibleSlab.name && autoSlabDiscounts.some((d) => d.name === appliedCouponName))) {
        setIsCouponApplied(true);
        setAppliedCouponPrepaidOnly(false);
        setAppliedCouponFreeShipping(false);
        setAppliedCouponName(eligibleSlab.name);
        setCouponCode(eligibleSlab.name);
        if (eligibleSlab.type === "Amount" || eligibleSlab.type === "Flat" || eligibleSlab.type === "Fixed") {
          setDiscountFixedAmount(Number(eligibleSlab.value));
          setDiscountPercent(0);
        } else {
          setDiscountPercent(Number(eligibleSlab.value));
          setDiscountFixedAmount(0);
        }
        setCouponFeedback({
          type: "success",
          message: `Auto-applied ${eligibleSlab.name} - ${eligibleSlab.type === "Amount" ? `₹${eligibleSlab.value}` : `${eligibleSlab.value}%`} OFF!`,
        });
      }
    } else {
      // If current applied coupon was an auto-applied slab and cart total is no longer eligible
      const wasAutoSlab = autoSlabDiscounts.some((d) => d.name === appliedCouponName);
      if (wasAutoSlab && isCouponApplied) {
        setIsCouponApplied(false);
        setAppliedCouponPrepaidOnly(false);
        setAppliedCouponFreeShipping(false);
        setAppliedCouponName("");
        setCouponCode("");
        setDiscountPercent(0);
        setDiscountFixedAmount(0);
        setCouponFeedback(null);
      }
    }
  }, [availableDiscounts, totalMRP, userManuallyRemovedCoupon, isManualCouponApplied, isCouponApplied, appliedCouponName]);

  if (!isMounted || isAuthChecking) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "10px", color: "#64748b", fontSize: "14px", fontFamily: "sans-serif" }}>
          <Loader2 className="animate-spin" size={20} />
          Verifying account & loading checkout...
        </div>
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        width: "100%",
        background: "#FFFFFF",
        overflowX: "hidden",
      }}
    >
      <Header />

      {/* Global & Responsive Checkout Styles */}
      <style jsx global>{`
        .checkout-page-section {
          width: 100%;
          padding: 130px clamp(16px, 5vw, 80px) 70px;
          box-sizing: border-box;
          font-family: 'Manrope', system-ui, -apple-system, sans-serif;
          background-color: #ffffff;
        }
        @media (max-width: 768px) {
          .checkout-page-section {
            padding: 100px 16px 50px;
          }
        }

        .checkout-main-grid {
          display: grid;
          grid-template-columns: 1.65fr 1fr;
          gap: 40px;
          align-items: start;
        }
        @media (max-width: 1024px) {
          .checkout-main-grid {
            grid-template-columns: 1fr;
            gap: 32px;
          }
        }

        .checkout-card {
          background: #ffffff;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.03);
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .checkout-card-header {
          padding: 16px 22px;
          font-size: 13px;
          font-weight: 800;
          color: #0f172a;
          letter-spacing: 0.05em;
          text-transform: uppercase;
          border-bottom: 1px solid #f1f5f9;
          display: flex;
          justify-content: space-between;
          align-items: center;
          background-color: #fafafa;
        }

        .address-item-card {
          padding: 20px 22px;
          border-bottom: 1px solid #f1f5f9;
          display: flex;
          gap: 16px;
          align-items: flex-start;
          cursor: pointer;
          transition: background-color 0.15s ease;
        }
        .address-item-card:hover {
          background-color: #f8fafc;
        }
        .address-item-card.selected {
          background-color: #f8fafc;
        }

        .custom-radio-circle {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          border: 2px solid #cbd5e1;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 2px;
          flex-shrink: 0;
          transition: all 0.2s ease;
        }
        .custom-radio-circle.active {
          border-color: #111111;
          background-color: #111111;
        }
        .custom-radio-dot {
          width: 8px;
          height: 8px;
          border-radius: 50%;
          background-color: #ffffff;
        }

        .checkout-input-field {
          width: 100%;
          padding: 10px 14px;
          border-radius: 8px;
          border: 1px solid #d1d5db;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 13.5px;
          outline: none;
          background-color: #ffffff;
          color: #111111;
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
          box-sizing: border-box;
        }
        .checkout-input-field:focus {
          border-color: #111111;
          box-shadow: 0 0 0 1px #111111;
        }
        .checkout-input-field.error {
          border-color: #ef4444;
        }

        .checkout-btn-primary {
          background-color: #111111;
          color: #ffffff;
          border: none;
          padding: 14px 28px;
          font-family: 'Manrope', system-ui, sans-serif;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 0.02em;
          border-radius: 8px;
          cursor: pointer;
          transition: background-color 0.2s ease, transform 0.1s ease;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
        }
        .checkout-btn-primary:hover {
          background-color: #262626;
        }
        .checkout-btn-primary:active {
          transform: scale(0.99);
        }

        .payment-method-card {
          border: 1.5px solid #e2e8f0;
          border-radius: 10px;
          padding: 14px 16px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          cursor: pointer;
          transition: all 0.2s ease;
          background-color: #ffffff;
        }
        .payment-method-card:hover {
          border-color: #94a3b8;
        }
        .payment-method-card.active {
          border-color: #111111;
          background-color: #f8fafc;
        }
      `}</style>

      <section data-header-theme="light" className="checkout-page-section">
        <div style={{ maxWidth: "1320px", margin: "0 auto", width: "100%" }}>
          {/* Breadcrumbs */}
          <nav
            style={{
              display: "flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "13px",
              color: "#888888",
              marginBottom: "32px",
            }}
          >
            <Link href="/" style={{ color: "#888888", textDecoration: "none" }}>
              Home
            </Link>
            <span>&gt;</span>
            <Link href="/cart" style={{ color: "#888888", textDecoration: "none" }}>
              Your Cart
            </Link>
            <span>&gt;</span>
            <span style={{ color: "#111111", fontWeight: 600 }}>Checkout</span>
          </nav>

          {/* Page Title */}
          <div style={{ marginBottom: "36px" }}>
            <h1
              style={{
                fontSize: "clamp(26px, 3.2vw, 36px)",
                fontWeight: 600,
                color: "#111111",
                margin: "0 0 6px 0",
                letterSpacing: "-0.02em",
              }}
            >
              Secure Checkout
            </h1>
            <p style={{ margin: 0, fontSize: "14px", color: "#64748b" }}>
              Review your delivery details and choose a payment method to complete your order.
            </p>
          </div>

          <div className="checkout-main-grid">
            {/* ════════ LEFT COLUMN: Addresses & Order Items ════════ */}
            <div style={{ display: "flex", flexDirection: "column", gap: "28px" }}>
              {/* ── 1. Delivery Address Card ── */}
              <div className="checkout-card">
                <div className="checkout-card-header">
                  <span>Delivery Address</span>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingAddrId(null);
                      setNewAddr({
                        name: "",
                        label: "HOME",
                        phone: "",
                        addressLine: "",
                        city: "",
                        state: "",
                        pinCode: "",
                      });
                      setShowAddForm(!showAddForm);
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#111111",
                      fontSize: "12.5px",
                      fontWeight: 700,
                      cursor: "pointer",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      textTransform: "none",
                      letterSpacing: "normal",
                    }}
                  >
                    <Plus size={15} />
                    <span>{showAddForm ? "Close Form" : "Add Address"}</span>
                  </button>
                </div>

                {/* Add / Edit Address Form */}
                {showAddForm && (
                  <form
                    onSubmit={handleAddressFormSubmit}
                    style={{
                      padding: "24px",
                      backgroundColor: "#fafafa",
                      borderBottom: "1px solid #e5e7eb",
                      display: "flex",
                      flexDirection: "column",
                      gap: "16px",
                    }}
                  >
                    <h4 style={{ margin: 0, fontSize: "14px", fontWeight: 700, color: "#111111" }}>
                      {editingAddrId ? "Edit Delivery Address" : "Add New Delivery Address"}
                    </h4>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "14px" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "4px" }}>
                          Full Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={newAddr.name}
                          onChange={(e) => {
                            setNewAddr((prev) => ({ ...prev, name: e.target.value }));
                            if (formErrors.name) setFormErrors((prev) => ({ ...prev, name: "" }));
                          }}
                          className={`checkout-input-field ${formErrors.name ? "error" : ""}`}
                          placeholder="Enter your full name"
                        />
                        {formErrors.name && <span style={{ color: "#ef4444", fontSize: "11px", marginTop: "2px", display: "block" }}>{formErrors.name}</span>}
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "4px" }}>
                          Email Address *
                        </label>
                        <input
                          type="email"
                          required
                          value={checkoutEmail}
                          onChange={(e) => {
                            setCheckoutEmail(e.target.value);
                            if (emailError) setEmailError("");
                            if (formErrors.email) setFormErrors((prev) => ({ ...prev, email: "" }));
                          }}
                          className={`checkout-input-field ${formErrors.email || emailError ? "error" : ""}`}
                          placeholder="Enter your email address"
                        />
                        {(formErrors.email || emailError) && (
                          <span style={{ color: "#ef4444", fontSize: "11px", marginTop: "2px", display: "block" }}>
                            {formErrors.email || emailError}
                          </span>
                        )}
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "4px" }}>
                          Phone Number *
                        </label>
                        <input
                          type="tel"
                          required
                          value={newAddr.phone}
                          onChange={(e) => setNewAddr((prev) => ({ ...prev, phone: e.target.value }))}
                          className={`checkout-input-field ${formErrors.phone ? "error" : ""}`}
                          placeholder="10-digit mobile"
                        />
                        {formErrors.phone && <span style={{ color: "#ef4444", fontSize: "11px", marginTop: "2px", display: "block" }}>{formErrors.phone}</span>}
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "4px" }}>
                        Street Address / Flat / Building *
                      </label>
                      <input
                        type="text"
                        value={newAddr.addressLine}
                        onChange={(e) => setNewAddr((prev) => ({ ...prev, addressLine: e.target.value }))}
                        className={`checkout-input-field ${formErrors.addressLine ? "error" : ""}`}
                        placeholder="House / Flat no, Street, Landmark"
                      />
                      {formErrors.addressLine && <span style={{ color: "#ef4444", fontSize: "11px", marginTop: "2px", display: "block" }}>{formErrors.addressLine}</span>}
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: "14px" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "4px" }}>
                          City *
                        </label>
                        <input
                          type="text"
                          value={newAddr.city}
                          onChange={(e) => setNewAddr((prev) => ({ ...prev, city: e.target.value }))}
                          className={`checkout-input-field ${formErrors.city ? "error" : ""}`}
                          placeholder="City"
                        />
                        {formErrors.city && <span style={{ color: "#ef4444", fontSize: "11px", marginTop: "2px", display: "block" }}>{formErrors.city}</span>}
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "4px" }}>
                          State *
                        </label>
                        <input
                          type="text"
                          value={newAddr.state}
                          onChange={(e) => setNewAddr((prev) => ({ ...prev, state: e.target.value }))}
                          className={`checkout-input-field ${formErrors.state ? "error" : ""}`}
                          placeholder="State"
                        />
                        {formErrors.state && <span style={{ color: "#ef4444", fontSize: "11px", marginTop: "2px", display: "block" }}>{formErrors.state}</span>}
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "4px" }}>
                          PIN Code *
                        </label>
                        <input
                          type="text"
                          maxLength={6}
                          value={newAddr.pinCode}
                          onChange={(e) => setNewAddr((prev) => ({ ...prev, pinCode: e.target.value }))}
                          className={`checkout-input-field ${formErrors.pinCode ? "error" : ""}`}
                          placeholder="6-digit PIN"
                        />
                        {formErrors.pinCode && <span style={{ color: "#ef4444", fontSize: "11px", marginTop: "2px", display: "block" }}>{formErrors.pinCode}</span>}
                      </div>
                    </div>

                    <div style={{ display: "flex", gap: "12px", marginTop: "6px" }}>
                      <button
                        type="submit"
                        style={{
                          backgroundColor: "#111111",
                          color: "#ffffff",
                          border: "none",
                          padding: "10px 22px",
                          borderRadius: "6px",
                          fontSize: "13px",
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        {editingAddrId ? "Save Changes" : "Save Address"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowAddForm(false);
                          setEditingAddrId(null);
                          setFormErrors({});
                        }}
                        style={{
                          backgroundColor: "transparent",
                          color: "#475569",
                          border: "1px solid #d1d5db",
                          padding: "10px 18px",
                          borderRadius: "6px",
                          fontSize: "13px",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                {/* Addresses List */}
                <div>
                  {addresses.length === 0 && !showAddForm && (
                    <div style={{ textAlign: "center", padding: "28px 16px", color: "#64748b" }}>
                      <MapPin size={28} style={{ margin: "0 auto 8px", color: "#94a3b8" }} />
                      <p style={{ margin: "0 0 6px", fontSize: "13.5px", fontWeight: 700, color: "#1e293b" }}>
                        No delivery address saved yet
                      </p>
                      <p style={{ margin: "0 0 14px", fontSize: "12.5px" }}>
                        Please add a delivery address to complete your order.
                      </p>
                      <button
                        type="button"
                        onClick={() => setShowAddForm(true)}
                        className="checkout-btn-secondary"
                        style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                      >
                        <Plus size={14} />
                        <span>Add New Address</span>
                      </button>
                    </div>
                  )}

                  {addresses.map((addr) => {
                    const isSelected = selectedAddressId === addr.id;
                    return (
                      <div
                        key={addr.id}
                        onClick={() => setSelectedAddressId(addr.id)}
                        className={`address-item-card ${isSelected ? "selected" : ""}`}
                      >
                        <div className={`custom-radio-circle ${isSelected ? "active" : ""}`}>
                          {isSelected && <div className="custom-radio-dot" />}
                        </div>

                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", marginBottom: "4px" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                              <span style={{ fontSize: "14px", fontWeight: 700, color: "#111111" }}>
                                {addr.name}
                              </span>
                              <span
                                style={{
                                  backgroundColor: "#1e293b",
                                  color: "#ffffff",
                                  fontSize: "10.5px",
                                  fontWeight: 700,
                                  padding: "2px 7px",
                                  borderRadius: "4px",
                                  letterSpacing: "0.03em",
                                }}
                              >
                                {addr.label}
                              </span>
                              <span style={{ fontSize: "13px", fontWeight: 500, color: "#64748b" }}>
                                {addr.phone}
                              </span>
                            </div>

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleEditAddress(addr);
                              }}
                              style={{
                                background: "none",
                                border: "none",
                                color: "#0284c7",
                                fontSize: "12px",
                                fontWeight: 600,
                                cursor: "pointer",
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "4px",
                                padding: 0,
                              }}
                            >
                              <Pencil size={12} />
                              <span>Edit</span>
                            </button>
                          </div>

                          <p style={{ margin: 0, fontSize: "13px", color: "#475569", lineHeight: 1.5 }}>
                            {addr.addressLine}, {addr.city}, {addr.state} —{" "}
                            <strong style={{ color: "#111111", fontWeight: 600 }}>{addr.pinCode}</strong>
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* ── 2. Contact Email & GSTIN Tax Invoice Card ── */}
              <div className="checkout-card">
                <div className="checkout-card-header">
                  <span>Contact Email &amp; Tax Invoice (GST)</span>
                </div>
                <div style={{ padding: "20px 22px", display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "6px" }}>
                      Email Address (For Tax Invoices &amp; Tracking) <span style={{ color: "#dc2626" }}>*</span>
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        type="email"
                        required
                        placeholder="Enter your email address"
                        value={checkoutEmail}
                        onChange={(e) => {
                          setCheckoutEmail(e.target.value);
                          if (emailError) setEmailError("");
                          if (formErrors.email) setFormErrors((prev) => ({ ...prev, email: "" }));
                        }}
                        className={`checkout-input-field ${emailError ? "error" : ""}`}
                        style={{ paddingLeft: "36px" }}
                      />
                      <Mail size={16} style={{ position: "absolute", left: "12px", top: "50%", transform: "translateY(-50%)", color: "#94a3b8" }} />
                    </div>
                    {emailError && (
                      <span style={{ fontSize: "11.5px", color: "#dc2626", fontWeight: 600, marginTop: "4px", display: "block" }}>
                        {emailError}
                      </span>
                    )}
                    <span style={{ fontSize: "11px", color: "#64748b", marginTop: "4px", display: "block" }}>
                      Compulsory: Order confirmation, dispatch details, and tax invoice will be sent here.
                    </span>
                  </div>

                  {/* GST Invoice Toggle */}
                  <div style={{ paddingTop: "12px", borderTop: "1px solid #f1f5f9" }}>
                    <label style={{ display: "flex", alignItems: "center", gap: "10px", cursor: "pointer", fontSize: "13px", fontWeight: 700, color: "#0f172a" }}>
                      <input
                        type="checkbox"
                        checked={isGstApplied}
                        onChange={(e) => setIsGstApplied(e.target.checked)}
                        style={{ width: "16px", height: "16px", accentColor: "#dc2626", cursor: "pointer" }}
                      />
                      <span>Need GST Tax Invoice for Business Purchase?</span>
                    </label>

                    {isGstApplied && (
                      <div style={{ marginTop: "14px", display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "12px", backgroundColor: "#f8fafc", padding: "14px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                        <div>
                          <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
                            GST Number (GSTIN) *
                          </label>
                          <input
                            type="text"
                            maxLength={15}
                            placeholder="e.g. 07AAAAA0000A1Z5"
                            value={checkoutGstNumber}
                            onChange={(e) => setCheckoutGstNumber(e.target.value.toUpperCase())}
                            className="checkout-input-field"
                            style={{ textTransform: "uppercase", fontFamily: "monospace", fontWeight: 700 }}
                          />
                        </div>

                        <div>
                          <label style={{ display: "block", fontSize: "11.5px", fontWeight: 700, color: "#334155", marginBottom: "4px" }}>
                            Company / Business Name *
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. Enterprise / Hardware Store"
                            value={checkoutBusinessName}
                            onChange={(e) => setCheckoutBusinessName(e.target.value)}
                            className="checkout-input-field"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ── 3. Estimated Delivery & Order Items Preview ── */}
              <div className="checkout-card">
                <div className="checkout-card-header">
                  <span>Estimated Delivery</span>
                </div>

                {/* Delivery Estimate Bar */}
                <div
                  style={{
                    padding: "14px 22px",
                    backgroundColor: "#f8fafc",
                    borderBottom: "1px solid #e5e7eb",
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "13px",
                    color: "#334155",
                    fontWeight: 500,
                  }}
                >
                  <Truck size={16} style={{ color: "#059669" }} />
                  <span>
                    Expected Delivery: By{" "}
                    <strong style={{ color: "#059669", fontWeight: 700 }}>{minDeliveryDate}</strong> –{" "}
                    <strong style={{ color: "#059669", fontWeight: 700 }}>{maxDeliveryDate}</strong>
                  </span>
                </div>

                {/* Products List in Cart */}
                <div style={{ display: "flex", flexDirection: "column" }}>
                  {cartItems.map((item, idx) => (
                    <div
                      key={`${item.id}-${item.color}-${idx}`}
                      style={{
                        padding: "18px 22px",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: "16px",
                        borderBottom: idx === cartItems.length - 1 ? "none" : "1px solid #f1f5f9",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: "16px", minWidth: 0 }}>
                        <div
                          style={{
                            width: "68px",
                            height: "68px",
                            borderRadius: "8px",
                            backgroundColor: "#f8fafc",
                            border: "1px solid #e2e8f0",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            overflow: "hidden",
                            flexShrink: 0,
                            padding: "4px",
                          }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={item.image || "/api/media/website/catalogue/products/default/image.webp"}
                            alt={item.name}
                            style={{ width: "100%", height: "100%", objectFit: "contain" }}
                          />
                        </div>

                        <div style={{ minWidth: 0 }}>
                          <h4
                            style={{
                              margin: "0 0 4px 0",
                              fontSize: "14px",
                              fontWeight: 600,
                              color: "#111111",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {item.name}
                          </h4>

                          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", fontSize: "11.5px", color: "#64748b" }}>
                            {item.size && <span>Size: <strong style={{ color: "#334155" }}>{item.size}</strong></span>}
                            {item.color && item.color !== "Standard" && (
                              <span>Color: <strong style={{ color: "#334155" }}>{item.color}</strong></span>
                            )}
                            <span>Qty: <strong style={{ color: "#334155" }}>{item.quantity}</strong></span>
                          </div>
                        </div>
                      </div>

                      <div style={{ fontSize: "16px", fontWeight: 700, color: "#111111", flexShrink: 0 }}>
                        ₹{formatPrice(item.price * item.quantity)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ════════ RIGHT COLUMN: Coupon, Notes, Summary & Payment ════════ */}
            <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
              {/* Order Note */}
              <div className="checkout-card" style={{ padding: "16px" }}>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "6px" }}>
                  Order Notes (Optional)
                </label>
                <textarea
                  placeholder="Any special instructions for packaging or delivery..."
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  style={{
                    width: "100%",
                    height: "64px",
                    border: "1px solid #d1d5db",
                    borderRadius: "6px",
                    padding: "10px",
                    fontSize: "13px",
                    fontFamily: "'Manrope', system-ui, sans-serif",
                    color: "#111111",
                    outline: "none",
                    resize: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              {/* Dynamic Slab Gamification & Progress Banner */}
              {(() => {
                const eligibleActiveSlab = availableDiscounts.find(
                  (d) => totalMRP >= Number(d.startValue || 0) && (!d.endValue || totalMRP <= Number(d.endValue))
                );
                const nextSlab = availableDiscounts
                  .filter((d) => Number(d.startValue || 0) > totalMRP)
                  .sort((a, b) => Number(a.startValue) - Number(b.startValue))[0];
                const amountNeeded = nextSlab ? Math.max(0, Number(nextSlab.startValue) - totalMRP) : 0;

                return (
                  <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                    {eligibleActiveSlab && (
                      <div
                        style={{
                          backgroundColor: "#ecfdf5",
                          border: "1px solid #a7f3d0",
                          borderRadius: "8px",
                          padding: "12px 16px",
                          fontSize: "13px",
                          fontWeight: 600,
                          color: "#065f46",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: "8px",
                          flexWrap: "wrap",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <CheckCircle2 size={18} color="#059669" style={{ flexShrink: 0 }} />
                          <span>
                            {isCouponApplied && appliedCouponName === eligibleActiveSlab.name ? (
                              <>
                                <strong>Auto-Applied {eligibleActiveSlab.name}</strong>: Enjoying{" "}
                                <span style={{ color: "#047857", fontWeight: 800 }}>
                                  {eligibleActiveSlab.type === "Amount" ? `₹${eligibleActiveSlab.value}` : `${eligibleActiveSlab.value}%`} OFF
                                </span>!
                              </>
                            ) : (
                              <>
                                You are eligible for{" "}
                                <strong>
                                  {eligibleActiveSlab.type === "Amount" ? `₹${eligibleActiveSlab.value}` : `${eligibleActiveSlab.value}%`} OFF
                                </strong>{" "}
                                with code <strong style={{ fontFamily: "monospace" }}>{eligibleActiveSlab.name}</strong>!
                              </>
                            )}
                          </span>
                        </div>
                        {!isCouponApplied && (
                          <button
                            type="button"
                            onClick={() => handleApplyCoupon(eligibleActiveSlab.name)}
                            style={{
                              background: "#059669",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "4px",
                              padding: "4px 12px",
                              fontSize: "12px",
                              fontWeight: 700,
                              cursor: "pointer",
                            }}
                          >
                            Apply
                          </button>
                        )}
                      </div>
                    )}

                    {nextSlab && amountNeeded > 0 && (
                      <div
                        style={{
                          backgroundColor: "#fffbeb",
                          border: "1px solid #fde68a",
                          borderRadius: "8px",
                          padding: "12px 16px",
                          fontSize: "12.5px",
                          fontWeight: 600,
                          color: "#92400e",
                          display: "flex",
                          alignItems: "center",
                          gap: "8px",
                        }}
                      >
                        <Tag size={16} color="#d97706" style={{ flexShrink: 0 }} />
                        <span>
                          Add products worth <strong>₹{formatPrice(amountNeeded)}</strong> more to unlock{" "}
                          <strong>{nextSlab.type === "Amount" ? `₹${nextSlab.value}` : `${nextSlab.value}%`} OFF</strong> (Code:{" "}
                          <strong style={{ fontFamily: "monospace" }}>{nextSlab.name}</strong>)!
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Coupon Code Input Box */}
              <div className="checkout-card" style={{ padding: "16px" }}>
                <label style={{ display: "block", fontSize: "12px", fontWeight: 700, color: "#374151", marginBottom: "6px" }}>
                  Have a Coupon Code?
                </label>
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type="text"
                    placeholder="e.g. CHRISTMAS10"
                    value={couponCode}
                    onChange={(e) => {
                      setCouponCode(e.target.value);
                      if (couponFeedback) setCouponFeedback(null);
                    }}
                    disabled={isCouponApplied || isCheckingCoupon}
                    style={{
                      flex: 1,
                      padding: "10px 12px",
                      borderRadius: "6px",
                      border: isCouponApplied ? "1px solid #10b981" : "1px solid #d1d5db",
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      fontSize: "13.5px",
                      textTransform: "uppercase",
                      letterSpacing: "0.05em",
                      fontWeight: 700,
                      color: isCouponApplied ? "#065f46" : "#0f172a",
                      outline: "none",
                      backgroundColor: isCouponApplied ? "#ecfdf5" : "#ffffff",
                      opacity: 1,
                      WebkitTextFillColor: isCouponApplied ? "#065f46" : "#0f172a",
                      cursor: isCouponApplied ? "default" : "text",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleApplyCoupon()}
                    disabled={isCheckingCoupon}
                    style={{
                      backgroundColor: isCouponApplied ? "#ef4444" : "#111111",
                      color: "#ffffff",
                      border: "none",
                      padding: "10px 18px",
                      borderRadius: "6px",
                      fontFamily: "'Manrope', system-ui, sans-serif",
                      fontSize: "12.5px",
                      fontWeight: 700,
                      cursor: isCheckingCoupon ? "not-allowed" : "pointer",
                      opacity: isCheckingCoupon ? 0.7 : 1,
                      transition: "background-color 0.2s ease",
                    }}
                  >
                    {isCheckingCoupon ? "CHECKING..." : isCouponApplied ? "REMOVE" : "APPLY"}
                  </button>
                </div>

                {/* Festive Christmas Offer Quick-Apply Chips (CHRISTMAS10 on ₹999+ & CHRISTMAS20 on ₹10,000+) */}
                {(() => {
                  const isChristmasLive = Date.now() >= new Date(`${new Date().getFullYear()}-12-23T00:00:00+05:30`).getTime();
                  const offers = [
                    {
                      code: "CHRISTMAS20",
                      label: "20% OFF + Free Shipping on Prepaid orders ₹10,000+",
                      highlight: totalMRP >= 10000,
                    },
                    {
                      code: "CHRISTMAS10",
                      label: "Extra 10% OFF + Free Shipping on Prepaid orders ₹999+",
                      highlight: totalMRP >= 999 && totalMRP < 10000,
                    },
                  ].filter((o) => appliedCouponName !== o.code);

                  if (offers.length === 0) return null;

                  return (
                    <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "8px" }}>
                      {offers.map((offer) => (
                        <div
                          key={offer.code}
                          style={{
                            padding: "8px 10px",
                            borderRadius: "6px",
                            background: offer.highlight
                              ? "linear-gradient(90deg, #fef2f2 0%, #fff7ed 100%)"
                              : "#fafafa",
                            border: offer.highlight ? "1px dashed #dc2626" : "1px dashed #d1d5db",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "8px",
                          }}
                        >
                          <div style={{ fontSize: "11.5px", color: "#7f1d1d", lineHeight: 1.35 }}>
                            <strong style={{ color: "#b91c1c" }}>{offer.code}</strong> — {offer.label}
                            {isChristmasLive ? "" : " (Live from 23 Dec)"}
                          </div>
                          {isChristmasLive ? (
                            <button
                              type="button"
                              onClick={() => handleApplyCoupon(offer.code)}
                              disabled={isCheckingCoupon}
                              style={{
                                backgroundColor: "#b91c1c",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "5px",
                                padding: "5px 10px",
                                fontSize: "11px",
                                fontWeight: 700,
                                cursor: isCheckingCoupon ? "not-allowed" : "pointer",
                                whiteSpace: "nowrap",
                                flexShrink: 0,
                              }}
                            >
                              APPLY
                            </button>
                          ) : (
                            <span
                              style={{
                                backgroundColor: "#fee2e2",
                                color: "#991b1b",
                                border: "1px solid #fecaca",
                                borderRadius: "5px",
                                padding: "4px 8px",
                                fontSize: "10.5px",
                                fontWeight: 700,
                                whiteSpace: "nowrap",
                                flexShrink: 0,
                              }}
                            >
                              LIVE 23 DEC
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  );
                })()}

                {/* Feedback Message */}
                {couponFeedback && (
                  <div
                    style={{
                      marginTop: "10px",
                      fontSize: "12px",
                      fontWeight: 600,
                      color: couponFeedback.type === "success" ? "#059669" : "#dc2626",
                      display: "flex",
                      alignItems: "center",
                      gap: "6px",
                    }}
                  >
                    {couponFeedback.type === "success" ? <Check size={14} /> : <X size={14} />}
                    <span>{couponFeedback.message}</span>
                  </div>
                )}
              </div>

              {/* Price Summary & Payment Selection */}
              <div className="checkout-card" style={{ padding: "20px" }}>
                <h3
                  style={{
                    margin: "0 0 16px 0",
                    fontSize: "13px",
                    fontWeight: 800,
                    letterSpacing: "0.04em",
                    color: "#0f172a",
                    textTransform: "uppercase",
                    borderBottom: "1px solid #f1f5f9",
                    paddingBottom: "12px",
                  }}
                >
                  Price Summary
                </h3>

                <div style={{ display: "flex", flexDirection: "column", gap: "10px", fontSize: "13.5px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", color: "#475569" }}>
                    <span>Total MRP (Inc. of Taxes)</span>
                    <span style={{ fontWeight: 600, color: "#111111" }}>₹{formatPrice(totalMRP)}.00</span>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", color: "#475569" }}>
                    <span>{paymentMethod === "cod" ? "COD Delivery Charge" : "Shipping Fee"}</span>
                    {shippingFee > 0 ? (
                      <span style={{ fontWeight: 700, color: "#111111" }}>₹{shippingFee}.00</span>
                    ) : (
                      <span style={{ fontWeight: 700, color: "#059669" }}>FREE</span>
                    )}
                  </div>

                  {shippingFee > 0 && (
                    <div
                      style={{
                        backgroundColor: "#fff7ed",
                        border: "1px solid #fed7aa",
                        borderRadius: "6px",
                        padding: "8px 10px",
                        fontSize: "12px",
                        color: "#9a3412",
                        fontWeight: 600,
                        display: "flex",
                        alignItems: "center",
                        gap: "6px",
                      }}
                    >
                      <Truck size={14} color="#ea580c" style={{ flexShrink: 0 }} />
                      <span>
                        {paymentMethod === "cod"
                          ? `₹${COD_DELIVERY_CHARGE} COD delivery charge applied below ₹${COD_FREE_SHIPPING_THRESHOLD}. Add ₹${formatPrice(amountNeededForFreeShipping)} more${
                              totalMRP >= ONLINE_FREE_SHIPPING_THRESHOLD
                                ? " or pay Online for FREE delivery."
                                : " for FREE COD delivery."
                            }`
                          : `₹${COD_DELIVERY_CHARGE} delivery charge applied on prepaid orders below ₹${ONLINE_FREE_SHIPPING_THRESHOLD}. Add ₹${formatPrice(amountNeededForFreeShipping)} more for FREE delivery.`}
                      </span>
                    </div>
                  )}

                  {discountAmount > 0 && (
                    <div style={{ display: "flex", justifyContent: "space-between", color: "#059669" }}>
                      <span>Cart Discount ({appliedCouponName})</span>
                      <span style={{ fontWeight: 700 }}>- ₹{formatPrice(discountAmount)}.00</span>
                    </div>
                  )}

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      borderTop: "1px solid #e2e8f0",
                      paddingTop: "12px",
                      marginTop: "6px",
                      fontSize: "16px",
                      fontWeight: 800,
                      color: "#111111",
                    }}
                  >
                    <span>Total Payable</span>
                    <span>₹{formatPrice(finalTotal)}.00</span>
                  </div>
                </div>

                {discountAmount > 0 && (
                  <div
                    style={{
                      backgroundColor: "#ecfdf5",
                      border: "1px dashed #059669",
                      borderRadius: "6px",
                      padding: "10px",
                      textAlign: "center",
                      fontSize: "12.5px",
                      fontWeight: 700,
                      color: "#065f46",
                      marginTop: "14px",
                    }}
                  >
                    🎉 You are saving ₹{formatPrice(discountAmount)} on this order
                  </div>
                )}

                {/* Payment Methods */}
                <div style={{ marginTop: "20px", display: "flex", flexDirection: "column", gap: "10px" }}>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "#374151" }}>
                    Select Payment Method
                  </span>

                  <div
                    onClick={() => setPaymentMethod("online")}
                    className={`payment-method-card ${paymentMethod === "online" ? "active" : ""}`}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div className={`custom-radio-circle ${paymentMethod === "online" ? "active" : ""}`}>
                        {paymentMethod === "online" && <div className="custom-radio-dot" />}
                      </div>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "13.5px", fontWeight: 700, color: "#111111" }}>
                            Online Payment
                          </span>
                          {totalMRP > 0 && totalMRP < ONLINE_FREE_SHIPPING_THRESHOLD ? (
                            <span
                              style={{
                                fontSize: "10.5px",
                                fontWeight: 700,
                                color: "#b45309",
                                backgroundColor: "#fffbeb",
                                padding: "2px 7px",
                                borderRadius: "999px",
                              }}
                            >
                              +₹{COD_DELIVERY_CHARGE} below ₹{ONLINE_FREE_SHIPPING_THRESHOLD}
                            </span>
                          ) : (
                            <span
                              style={{
                                fontSize: "10.5px",
                                fontWeight: 700,
                                color: "#059669",
                                backgroundColor: "#ecfdf5",
                                padding: "2px 7px",
                                borderRadius: "999px",
                              }}
                            >
                              FREE Delivery
                            </span>
                          )}
                        </div>
                        <p style={{ margin: "2px 0 0 0", fontSize: "11px", color: "#64748b" }}>
                          {totalMRP > 0 && totalMRP < ONLINE_FREE_SHIPPING_THRESHOLD
                            ? `UPI, Credit/Debit Cards, NetBanking (₹${COD_DELIVERY_CHARGE} delivery fee below ₹${ONLINE_FREE_SHIPPING_THRESHOLD})`
                            : "UPI, Credit/Debit Cards, NetBanking"}
                        </p>
                      </div>
                    </div>
                    <CreditCard size={18} style={{ color: "#64748b" }} />
                  </div>

                  <div
                    onClick={() => setPaymentMethod("cod")}
                    className={`payment-method-card ${paymentMethod === "cod" ? "active" : ""}`}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <div className={`custom-radio-circle ${paymentMethod === "cod" ? "active" : ""}`}>
                        {paymentMethod === "cod" && <div className="custom-radio-dot" />}
                      </div>
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <span style={{ fontSize: "13.5px", fontWeight: 700, color: "#111111" }}>
                            Cash on Delivery
                          </span>
                          {totalMRP > 0 && totalMRP < COD_FREE_SHIPPING_THRESHOLD && (
                            <span
                              style={{
                                fontSize: "10.5px",
                                fontWeight: 700,
                                color: "#b45309",
                                backgroundColor: "#fffbeb",
                                padding: "2px 7px",
                                borderRadius: "999px",
                              }}
                            >
                              +₹{COD_DELIVERY_CHARGE} below ₹{COD_FREE_SHIPPING_THRESHOLD}
                            </span>
                          )}
                        </div>
                        <p style={{ margin: "2px 0 0 0", fontSize: "11px", color: "#64748b" }}>
                          {totalMRP > 0 && totalMRP < COD_FREE_SHIPPING_THRESHOLD
                            ? `Pay via cash or UPI upon delivery (₹${COD_DELIVERY_CHARGE} delivery fee applies)`
                            : "Pay via cash or UPI upon delivery"}
                        </p>
                      </div>
                    </div>
                    <Banknote size={18} style={{ color: "#64748b" }} />
                  </div>
                </div>

                {/* Place Order CTA Button */}
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={handlePlaceOrder}
                  className="checkout-btn-primary"
                  style={{
                    marginTop: "24px",
                    opacity: isProcessing ? 0.75 : 1,
                    cursor: isProcessing ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "10px",
                  }}
                >
                  {isProcessing ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      <span>PROCESSING {paymentMethod === "online" ? "PAYMENT" : "ORDER"}...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={18} />
                      <span>
                        {paymentMethod === "online" ? "PROCEED TO PAY" : "PLACE ORDER"} (₹{formatPrice(finalTotal)})
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <FooterSection />
    </main>
  );
}
