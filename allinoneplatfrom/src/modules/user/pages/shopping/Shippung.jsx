import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  User,
  Zap,
} from "lucide-react";
import { motion, MotionConfig } from "framer-motion";
import { paymentAPI } from "../../../../services/AllAPI";
import { useCart } from "./context/CartContext";
import BrandLogo from "../../../../components/BrandLogo";
import Footer from "../../../../components/Footer";
import toast from "react-hot-toast";
import { navigateBack } from "../../../../utils/navigationHistory";
import {
  fetchAndSyncShoppingProfile,
  hasSavedAddress,
  readCachedShoppingProfile,
  saveShoppingProfile,
} from "../../../../utils/shoppingProfile";

export default function Shipping() {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [delivery, setDelivery] = useState(() => {
    const cached = readCachedShoppingProfile();
    return cached.deliveryPreference === "express" ? "express" : "standard";
  });
  const [saveProfileOnSubmit, setSaveProfileOnSubmit] = useState(true);
  const [hasProfilePrefill, setHasProfilePrefill] = useState(() =>
    hasSavedAddress(readCachedShoppingProfile())
  );
  const [submitting, setSubmitting] = useState(false);
  const { cart } = useCart();

  const [form, setForm] = useState(() => {
    const cached = readCachedShoppingProfile();
    return {
      name: cached.name || "",
      address: cached.address || "",
      landmark: cached.landmark || "",
      city: cached.city || "",
      state: cached.state || "",
      zip: cached.zip || "",
      email: cached.email || "",
      phone: cached.phone || "",
      addressLabel: cached.addressLabel || "Home",
      deliveryNotes: cached.deliveryNotes || "",
    };
  });

  useEffect(() => {
    const savedToken = localStorage.getItem("userToken");
    if (savedToken) setToken(savedToken);

    let active = true;
    fetchAndSyncShoppingProfile().then((profile) => {
      if (!active || !profile) return;
      setHasProfilePrefill(hasSavedAddress(profile));
      setForm((prev) => ({
        name: prev.name || profile.name || "",
        email: prev.email || profile.email || "",
        phone: prev.phone || profile.phone || "",
        address: prev.address || profile.address || "",
        landmark: prev.landmark || profile.landmark || "",
        city: prev.city || profile.city || "",
        state: prev.state || profile.state || "",
        zip: prev.zip || profile.zip || "",
        addressLabel: profile.addressLabel || prev.addressLabel || "Home",
        deliveryNotes: prev.deliveryNotes || profile.deliveryNotes || "",
      }));
      if (profile.deliveryPreference === "express" || profile.deliveryPreference === "standard") {
        setDelivery(profile.deliveryPreference);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleApplySavedProfile = async () => {
    const latest = await fetchAndSyncShoppingProfile();
    setForm({
      name: latest.name || "",
      email: latest.email || "",
      phone: latest.phone || "",
      address: latest.address || "",
      landmark: latest.landmark || "",
      city: latest.city || "",
      state: latest.state || "",
      zip: latest.zip || "",
      addressLabel: latest.addressLabel || "Home",
      deliveryNotes: latest.deliveryNotes || "",
    });
    if (latest.deliveryPreference === "express" || latest.deliveryPreference === "standard") {
      setDelivery(latest.deliveryPreference);
    }
    setHasProfilePrefill(hasSavedAddress(latest));
    toast.success("Shopping profile loaded into checkout form", { id: "prefill-shipping" });
  };

  const deliveryCharge = delivery === "express" ? 99 : 0;
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const totalPrice = subtotal + deliveryCharge;

  const makePayment = async () => {
    if (!token) {
      toast.error("Please login first");
      return;
    }

    if (cart.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      toast.error("Please enter a valid email");
      return;
    }

    if (!form.name || !form.address || !form.city || !form.state || !form.zip) {
      toast.error("Please fill all shipping fields");
      return;
    }

    setSubmitting(true);
    try {
      if (saveProfileOnSubmit) {
        await saveShoppingProfile({
          ...form,
          deliveryPreference: delivery,
        });
      }

      const snapshot = {
        id: `ORD-${Date.now().toString().slice(-5)}`,
        createdAt: new Date().toISOString(),
        status: "Processing",
        deliveryType: delivery,
        totalAmount: totalPrice,
        shippingTo: `${form.name}, ${form.address}${
          form.landmark ? `, Near ${form.landmark}` : ""
        }, ${form.city}, ${form.state} ${form.zip}`,
        items: cart.map((item) => ({
          _id: item._id,
          name: item.name,
          qty: item.qty,
          price: item.price,
          image: item.image || item.img,
        })),
      };
      localStorage.setItem("pv_pending_order", JSON.stringify(snapshot));

      const reqHeader = { Authorization: `Bearer ${token}` };
      const reqBody = {
        FormDetails: form,
        totalAmount: totalPrice,
        deliveryType: delivery,
      };

      const response = await paymentAPI(reqBody, reqHeader);

      if (!response.data.success) {
        toast.error(response.data.message || "Payment failed");
        return;
      }

      const checkoutUrl = response.data.checkoutUrl;
      if (checkoutUrl) {
        window.location.href = checkoutUrl;
      } else {
        toast.error("No checkout URL received");
      }
    } catch (err) {
      console.error("Payment error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const iconInputClass =
    "w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E4DEC9] bg-[#F5F2EB]/60 text-[#1F1618] text-sm placeholder:text-[#8C7B7E] focus:outline-none focus:border-[#7A1C24] focus:bg-[#FFFDF9] focus:ring-2 focus:ring-[#7A1C24]/15 transition-all";
  const plainInputClass =
    "w-full px-3.5 py-2.5 rounded-xl border border-[#E4DEC9] bg-[#F5F2EB]/60 text-[#1F1618] text-sm placeholder:text-[#8C7B7E] focus:outline-none focus:border-[#7A1C24] focus:bg-[#FFFDF9] focus:ring-2 focus:ring-[#7A1C24]/15 transition-all";
  const labelClass =
    "block text-[11px] font-bold uppercase tracking-wider text-[#5C4F51] mb-1.5";

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F5F2EB] text-[#1F1618] flex flex-col">
        {/* Top Navbar */}
        <header className="bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
          <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => navigateBack(navigate, "/cart")}
                aria-label="Go back"
                className="p-2 rounded-xl border border-[#E4DEC9] text-[#1F1618] hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <Link to="/shopping" className="focus:outline-none">
                <BrandLogo
                  size={34}
                  textClassName="text-xl sm:text-2xl font-bold tracking-tight text-[#1F1618]"
                  accentClassName="text-[#7A1C24]"
                />
              </Link>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium shrink-0">
              <span className="flex items-center gap-1 text-[#7A1C24] font-semibold">
                <span className="w-5 h-5 rounded-full bg-[#7A1C24] text-[#FFFDF9] flex items-center justify-center text-[10px]">
                  <Check className="w-3 h-3" />
                </span>
                <span className="hidden sm:inline">Cart</span>
              </span>
              <span className="w-5 h-px bg-[#C89B3C]" />
              <span className="flex items-center gap-1 text-[#1F1618] font-bold">
                <span className="w-5 h-5 rounded-full bg-[#7A1C24] text-[#FFFDF9] flex items-center justify-center text-[10px]">
                  2
                </span>
                <span>Shipping</span>
              </span>
              <span className="w-5 h-px bg-[#E4DEC9]" />
              <span className="flex items-center gap-1 text-[#8C7B7E]">
                <span className="w-5 h-5 rounded-full border border-[#D8CEB8] flex items-center justify-center text-[10px]">
                  3
                </span>
                <span className="hidden sm:inline">Payment</span>
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
          <div className="max-w-6xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#7A1C24]">
                  PrepVault Atelier Checkout
                </span>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1F1618] mt-1">
                  Shipping &amp; <span className="text-[#7A1C24]">Delivery Form</span>
                </h1>
                <p className="text-xs sm:text-sm text-[#5C4F51] mt-1">
                  Review your auto-filled profile details and choose courier dispatch speed.
                </p>
              </div>

              <Link
                to="/shopping-profile"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] text-xs font-bold text-[#1F1618] transition-colors self-start md:self-auto"
              >
                <MapPin size={14} className="text-[#7A1C24]" />
                Manage Shopping Profile
              </Link>
            </div>

            {/* Auto-fill Banner */}
            <div
              className={`mb-6 rounded-2xl border px-4 py-3.5 flex flex-wrap items-center justify-between gap-3 ${
                hasProfilePrefill
                  ? "bg-[#F8ECEE]/80 border-[#E8C9CE]"
                  : "bg-[#FBF4E2] border-[#E9D7AA]"
              }`}
            >
              <div className="flex items-center gap-2.5 text-xs sm:text-sm min-w-0">
                <CheckCircle2
                  size={17}
                  className={hasProfilePrefill ? "text-[#7A1C24] shrink-0" : "text-[#8A6518] shrink-0"}
                />
                {hasProfilePrefill ? (
                  <p className="text-[#1F1618] truncate">
                    <span className="font-bold text-[#7A1C24]">Auto-filled</span> from your saved{" "}
                    <span className="font-semibold">{form.addressLabel}</span> Shopping Profile.
                  </p>
                ) : (
                  <p className="text-[#5C4F51]">
                    No saved address found yet — fill once below and check{" "}
                    <span className="font-semibold text-[#1F1618]">Save to Shopping Profile</span>.
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2">
                {hasProfilePrefill && (
                  <button
                    type="button"
                    onClick={handleApplySavedProfile}
                    className="px-3 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#7A1C24] text-xs font-semibold text-[#7A1C24] transition-colors"
                  >
                    Re-apply Saved
                  </button>
                )}
                <Link
                  to="/shopping-profile"
                  className="px-3 py-1.5 rounded-lg bg-[#1F1618] text-[#E4B85A] text-xs font-semibold inline-flex items-center gap-1"
                >
                  Edit Profile <ArrowRight size={12} />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
              {/* LEFT — REDESIGNED STEPPED FORM (7 Cols) */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="lg:col-span-7 bg-[#FFFDF9] rounded-3xl border border-[#E4DEC9] p-5 sm:p-8 shadow-xs space-y-8"
              >
                {/* Step 01: Contact */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#EFE9DC]">
                    <span className="w-6 h-6 rounded-lg bg-[#7A1C24] text-[#FFFDF9] text-xs font-bold flex items-center justify-center">
                      01
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-[#1F1618]">
                      Contact Information
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Email Address</label>
                      <div className="relative">
                        <Mail
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7B7E]"
                        />
                        <input
                          type="email"
                          name="email"
                          placeholder="you@example.com"
                          value={form.email}
                          onChange={handleChange}
                          className={iconInputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Phone Number</label>
                      <div className="relative">
                        <Phone
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7B7E]"
                        />
                        <input
                          type="tel"
                          name="phone"
                          placeholder="+91 98765 43210"
                          value={form.phone}
                          onChange={handleChange}
                          className={iconInputClass}
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* Step 02: Shipping Destination */}
                <section className="space-y-4">
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EFE9DC]">
                    <div className="flex items-center gap-2.5">
                      <span className="w-6 h-6 rounded-lg bg-[#7A1C24] text-[#FFFDF9] text-xs font-bold flex items-center justify-center">
                        02
                      </span>
                      <h2 className="text-base sm:text-lg font-bold text-[#1F1618]">
                        Shipping Destination
                      </h2>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {["Home", "Office", "Campus"].map((lbl) => (
                        <button
                          key={lbl}
                          type="button"
                          onClick={() => setForm((prev) => ({ ...prev, addressLabel: lbl }))}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors ${
                            form.addressLabel === lbl
                              ? "bg-[#1F1618] border-[#1F1618] text-[#E4B85A]"
                              : "bg-[#F5F2EB] border-[#E4DEC9] text-[#5C4F51]"
                          }`}
                        >
                          {lbl}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className={labelClass}>Recipient Full Name</label>
                      <div className="relative">
                        <User
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7B7E]"
                        />
                        <input
                          name="name"
                          placeholder="Recipient full name"
                          value={form.name}
                          onChange={handleChange}
                          className={iconInputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Street Address</label>
                      <div className="relative">
                        <MapPin
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7B7E]"
                        />
                        <input
                          name="address"
                          placeholder="House / Flat No., Building, Street"
                          value={form.address}
                          onChange={handleChange}
                          className={iconInputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Landmark (Optional)</label>
                      <div className="relative">
                        <Compass
                          size={15}
                          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7B7E]"
                        />
                        <input
                          name="landmark"
                          placeholder="Near Metro Station, Tech Park, etc."
                          value={form.landmark}
                          onChange={handleChange}
                          className={iconInputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className={labelClass}>City</label>
                        <input
                          name="city"
                          placeholder="City"
                          value={form.city}
                          onChange={handleChange}
                          className={plainInputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>State</label>
                        <input
                          name="state"
                          placeholder="State"
                          value={form.state}
                          onChange={handleChange}
                          className={plainInputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>PIN Code</label>
                        <input
                          name="zip"
                          placeholder="682001"
                          value={form.zip}
                          onChange={handleChange}
                          className={plainInputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Delivery Notes (Optional)</label>
                      <div className="relative">
                        <FileText
                          size={15}
                          className="absolute left-3.5 top-3 text-[#8C7B7E]"
                        />
                        <input
                          name="deliveryNotes"
                          placeholder="Gate code, reception drop-off, etc."
                          value={form.deliveryNotes}
                          onChange={handleChange}
                          className={iconInputClass}
                        />
                      </div>
                    </div>
                  </div>
                </section>

                {/* Step 03: Courier Method */}
                <section className="space-y-4">
                  <div className="flex items-center gap-2.5 pb-3 border-b border-[#EFE9DC]">
                    <span className="w-6 h-6 rounded-lg bg-[#7A1C24] text-[#FFFDF9] text-xs font-bold flex items-center justify-center">
                      03
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-[#1F1618]">
                      Delivery Method
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                        delivery === "standard"
                          ? "border-[#7A1C24] bg-[#F8ECEE]/70 ring-2 ring-[#7A1C24]/15"
                          : "border-[#E4DEC9] bg-[#F5F2EB]/50 hover:border-[#C89B3C]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="delivery"
                        checked={delivery === "standard"}
                        onChange={() => setDelivery("standard")}
                        className="mt-1 accent-[#7A1C24]"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-[#1F1618] flex items-center gap-1.5">
                            <Truck className="w-4 h-4 text-[#7A1C24]" /> Standard
                          </span>
                          <span className="text-xs font-bold text-[#7A1C24]">Free</span>
                        </div>
                        <p className="text-xs text-[#5C4F51] mt-1">Delivered in 4–5 business days</p>
                      </div>
                    </label>

                    <label
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                        delivery === "express"
                          ? "border-[#7A1C24] bg-[#F8ECEE]/70 ring-2 ring-[#7A1C24]/15"
                          : "border-[#E4DEC9] bg-[#F5F2EB]/50 hover:border-[#C89B3C]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="delivery"
                        checked={delivery === "express"}
                        onChange={() => setDelivery("express")}
                        className="mt-1 accent-[#7A1C24]"
                      />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-sm text-[#1F1618] flex items-center gap-1.5">
                            <Zap className="w-4 h-4 text-[#C89B3C]" /> Express
                          </span>
                          <span className="text-xs font-bold text-[#1F1618]">₹99</span>
                        </div>
                        <p className="text-xs text-[#5C4F51] mt-1">Priority dispatch in 1–2 days</p>
                      </div>
                    </label>
                  </div>

                  {/* Save Profile Toggle */}
                  <label className="flex items-center gap-2.5 pt-2 cursor-pointer select-none text-xs sm:text-sm text-[#1F1618]">
                    <input
                      type="checkbox"
                      checked={saveProfileOnSubmit}
                      onChange={(e) => setSaveProfileOnSubmit(e.target.checked)}
                      className="w-4 h-4 rounded accent-[#7A1C24]"
                    />
                    <span>
                      Save this contact &amp; address to my{" "}
                      <span className="font-bold text-[#7A1C24]">Shopping Profile</span> for next time
                    </span>
                  </label>
                </section>
              </motion.div>

              {/* RIGHT — DEEP ESPRESSO ORDER SUMMARY CARD (5 Cols) */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                className="lg:col-span-5 lg:sticky lg:top-24"
              >
                <div className="bg-[#1F1618] text-[#FFFDF9] rounded-3xl border border-[#3D2D31] p-6 sm:p-7 shadow-xl relative overflow-hidden">
                  <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#C89B3C]/12 blur-2xl" />

                  <div className="relative z-10">
                    <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                      <h2 className="text-lg font-bold">Order Summary</h2>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-[#E4B85A]">
                        {cart.length} {cart.length === 1 ? "Item" : "Items"}
                      </span>
                    </div>

                    {cart.length === 0 ? (
                      <p className="text-sm text-[#D4C8BA] py-6 text-center">
                        Your bag is currently empty.
                      </p>
                    ) : (
                      <div className="space-y-3.5 my-5 max-h-64 overflow-y-auto pr-1">
                        {cart.map((item) => (
                          <div key={item._id} className="flex items-center gap-3.5 text-sm">
                            <img
                              src={item.image || item.img}
                              alt={item.name}
                              className="w-14 h-16 rounded-xl border border-white/15 object-cover bg-[#2C2023] shrink-0"
                            />
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-[#FFFDF9] truncate">{item.name}</p>
                              <p className="text-xs text-[#D4C8BA]">Qty: {item.qty}</p>
                            </div>
                            <span className="font-bold text-[#E4B85A] shrink-0">
                              ₹{(item.price * item.qty).toFixed(2)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="space-y-2.5 pt-4 border-t border-white/10 text-sm">
                      <div className="flex justify-between text-[#D4C8BA]">
                        <span>Subtotal</span>
                        <span>₹{subtotal.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-[#D4C8BA]">
                        <span>Courier ({delivery === "express" ? "Express" : "Standard"})</span>
                        <span className="text-[#E4B85A] font-semibold">
                          {deliveryCharge === 0 ? "Free" : `₹${deliveryCharge.toFixed(2)}`}
                        </span>
                      </div>
                      <div className="flex justify-between items-baseline pt-3 border-t border-white/10">
                        <span className="font-semibold text-[#FFFDF9]">Total Payable</span>
                        <span className="text-2xl font-extrabold text-[#E4B85A]">
                          ₹{totalPrice.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <motion.button
                      type="button"
                      disabled={submitting}
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={makePayment}
                      className="w-full mt-6 bg-[#7A1C24] hover:bg-[#94242E] disabled:opacity-60 text-[#FFFDF9] border border-[#C89B3C]/35 py-3.5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-lg"
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} className="animate-spin" /> Redirecting to Stripe...
                        </>
                      ) : (
                        <>
                          <span>Continue to Payment</span>
                          <ArrowRight size={16} />
                        </>
                      )}
                    </motion.button>

                    <p className="flex items-center justify-center gap-1.5 text-xs text-[#D4C8BA] mt-4">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#E4B85A]" />
                      Secure 256-bit SSL encrypted checkout
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
