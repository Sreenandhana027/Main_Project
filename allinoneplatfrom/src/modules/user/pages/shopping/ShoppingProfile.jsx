import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, MotionConfig } from "framer-motion";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Compass,
  FileText,
  Home,
  Loader2,
  Mail,
  MapPin,
  Package,
  Phone,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  Zap,
} from "lucide-react";
import toast from "react-hot-toast";
import ShoppingHeader from "./ShoppingHeader";
import Footer from "../../../../components/Footer";
import {
  fetchAndSyncShoppingProfile,
  formatFullAddress,
  getUserBaseDefaults,
  hasSavedAddress,
  readCachedShoppingProfile,
  saveShoppingProfile,
} from "../../../../utils/shoppingProfile";

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

const ADDRESS_LABELS = [
  { key: "Home", icon: Home, desc: "Residential" },
  { key: "Office", icon: Building2, desc: "Workplace" },
  { key: "Campus", icon: Compass, desc: "Hostel / College" },
];

export default function ShoppingProfile() {
  const navigate = useNavigate();
  const [form, setForm] = useState(() => readCachedShoppingProfile());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetchAndSyncShoppingProfile()
      .then((profile) => {
        if (active && profile) setForm(profile);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSyncAccount = () => {
    const base = getUserBaseDefaults();
    setForm((prev) => ({
      ...prev,
      name: base.name || prev.name,
      email: base.email || prev.email,
      phone: base.phone || prev.phone,
    }));
    toast.success("Synced name, email, and phone from your account", {
      id: "sync-account-profile",
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!form.name.trim()) {
      toast.error("Please enter recipient full name");
      return;
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error("Please enter a valid email address");
      return;
    }
    if (!form.address.trim() || !form.city.trim() || !form.state.trim() || !form.zip.trim()) {
      toast.error("Please complete street address, city, state, and PIN code");
      return;
    }

    setSaving(true);
    try {
      const { profile } = await saveShoppingProfile(form);
      setForm(profile);
      toast.success("Shopping profile saved for future checkouts", {
        id: "save-shopping-profile",
      });
    } finally {
      setSaving(false);
    }
  };

  const addressComplete = hasSavedAddress(form);
  const fullFormattedAddress = formatFullAddress(form);

  const inputBase =
    "w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E4DEC9] bg-[#F5F2EB]/60 text-[#1F1618] text-sm placeholder:text-[#8C7B7E] focus:outline-none focus:border-[#7A1C24] focus:bg-[#FFFDF9] focus:ring-2 focus:ring-[#7A1C24]/15 transition-all";
  const labelBase =
    "block text-[11px] font-bold uppercase tracking-wider text-[#5C4F51] mb-1.5";

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F5F2EB] text-[#1F1618] flex flex-col">
        <ShoppingHeader />

        <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
          <div className="max-w-6xl mx-auto space-y-6">
            {/* Page Heading */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#7A1C24] text-[11px] font-bold uppercase tracking-widest mb-2.5">
                  <Sparkles size={12} />
                  Checkout Auto-Fill Profile
                </div>
                <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#1F1618]">
                  Shopping <span className="text-[#7A1C24]">Profile &amp; Address</span>
                </h1>
                <p className="text-xs sm:text-sm text-[#5C4F51] mt-1 max-w-2xl">
                  Save your delivery contact, street address, and preferred courier tier once—every
                  checkout form will pre-fill automatically.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Link
                  to="/orders"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] text-xs font-semibold text-[#1F1618] transition-colors"
                >
                  <Package size={14} className="text-[#7A1C24]" />
                  My Orders
                </Link>
                <Link
                  to="/Usersettings"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] text-xs font-semibold text-[#1F1618] transition-colors"
                >
                  <User size={14} className="text-[#7A1C24]" />
                  Account Settings
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* LEFT COLUMN: LIVE BESPOKE DELIVERY PASS PREVIEW */}
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                className="lg:col-span-5 space-y-4 lg:sticky lg:top-24"
              >
                <div className="bg-[#1F1618] text-[#FFFDF9] rounded-3xl p-6 sm:p-7 border border-[#3D2D31] shadow-xl relative overflow-hidden">
                  <div className="pointer-events-none absolute -top-16 -right-16 w-48 h-48 rounded-full bg-[#C89B3C]/15 blur-2xl" />
                  <div className="pointer-events-none absolute -bottom-16 -left-16 w-48 h-48 rounded-full bg-[#7A1C24]/30 blur-2xl" />

                  <div className="relative z-10 space-y-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-[#C89B3C]/45 text-[11px] font-bold uppercase tracking-wider text-[#E4B85A]">
                        <MapPin size={11} />
                        {form.addressLabel || "Home"} Pass
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                          addressComplete
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-400/30"
                            : "bg-amber-500/15 text-amber-300 border border-amber-400/30"
                        }`}
                      >
                        <CheckCircle2 size={11} />
                        {addressComplete ? "Auto-Fill Ready" : "Incomplete"}
                      </span>
                    </div>

                    <div>
                      <p className="text-[11px] uppercase tracking-widest text-[#D4C8BA]">
                        Recipient
                      </p>
                      <h2 className="text-xl font-bold text-[#FFFDF9] mt-0.5 truncate">
                        {form.name || "Your Full Name"}
                      </h2>
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#D4C8BA] mt-1.5">
                        <span className="truncate">{form.email || "email@example.com"}</span>
                        {form.phone && <span>{form.phone}</span>}
                      </div>
                    </div>

                    <div className="bg-white/5 border border-white/10 rounded-2xl p-4 space-y-1.5">
                      <p className="text-[10px] font-bold uppercase tracking-widest text-[#E4B85A]">
                        Saved Delivery Destination
                      </p>
                      <p className="text-xs sm:text-sm text-[#FFFDF9] leading-relaxed">
                        {fullFormattedAddress ||
                          "Add your street address, city, state, and PIN code to enable instant checkout pre-fill."}
                      </p>
                      {form.deliveryNotes && (
                        <p className="text-[11px] text-[#D4C8BA] italic pt-1">
                          Note: “{form.deliveryNotes}”
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-white/10 text-xs">
                      <span className="text-[#D4C8BA]">Preferred Dispatch</span>
                      <span className="font-bold text-[#E4B85A] inline-flex items-center gap-1.5">
                        {form.deliveryPreference === "express" ? (
                          <>
                            <Zap size={13} /> Express (1–2 Days)
                          </>
                        ) : (
                          <>
                            <Truck size={13} /> Standard (Free)
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick Store Navigation Card */}
                <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-5 space-y-3 shadow-2xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#5C4F51]">
                    Continue Your Shopping
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => navigate("/shopping")}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F5F2EB] hover:bg-[#EFE9DC] border border-[#E4DEC9] text-xs font-semibold text-[#1F1618] transition-colors"
                    >
                      <ShoppingBag size={14} className="text-[#7A1C24]" />
                      Browse Store
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate("/shipping")}
                      className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-[#F8ECEE] hover:bg-[#7A1C24] border border-[#E8C9CE] text-xs font-semibold text-[#7A1C24] hover:text-[#FFFDF9] transition-colors"
                    >
                      <span>Checkout Form</span>
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              </motion.div>

              {/* RIGHT COLUMN: REDESIGNED DELIVERY PROFILE FORM */}
              <motion.form
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.08, ease: EASE_OUT_EXPO }}
                onSubmit={handleSave}
                className="lg:col-span-7 bg-[#FFFDF9] border border-[#E4DEC9] rounded-3xl p-5 sm:p-8 shadow-xs space-y-7"
              >
                {loading ? (
                  <div className="py-16 flex flex-col items-center justify-center gap-3 text-sm text-[#5C4F51]">
                    <Loader2 size={24} className="animate-spin text-[#7A1C24]" />
                    Loading your saved shopping profile...
                  </div>
                ) : (
                  <>
                    {/* Section 1: Contact */}
                    <section className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EFE9DC]">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-lg bg-[#7A1C24] text-[#FFFDF9] text-xs font-bold flex items-center justify-center">
                            01
                          </span>
                          <h2 className="text-base sm:text-lg font-bold text-[#1F1618]">
                            Recipient Contact
                          </h2>
                        </div>
                        <button
                          type="button"
                          onClick={handleSyncAccount}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C24] hover:underline"
                        >
                          <RotateCcw size={12} />
                          Sync Account Info
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                          <label className={labelBase}>Recipient Full Name</label>
                          <div className="relative">
                            <User
                              size={15}
                              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7B7E]"
                            />
                            <input
                              type="text"
                              name="name"
                              value={form.name}
                              onChange={handleChange}
                              placeholder="Full name for delivery"
                              className={inputBase}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelBase}>Email Address</label>
                          <div className="relative">
                            <Mail
                              size={15}
                              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7B7E]"
                            />
                            <input
                              type="email"
                              name="email"
                              value={form.email}
                              onChange={handleChange}
                              placeholder="you@example.com"
                              className={inputBase}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelBase}>Mobile Number</label>
                          <div className="relative">
                            <Phone
                              size={15}
                              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7B7E]"
                            />
                            <input
                              type="tel"
                              name="phone"
                              value={form.phone}
                              onChange={handleChange}
                              placeholder="+91 98765 43210"
                              className={inputBase}
                            />
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Section 2: Address */}
                    <section className="space-y-4">
                      <div className="flex items-center gap-2 pb-3 border-b border-[#EFE9DC]">
                        <span className="w-6 h-6 rounded-lg bg-[#7A1C24] text-[#FFFDF9] text-xs font-bold flex items-center justify-center">
                          02
                        </span>
                        <h2 className="text-base sm:text-lg font-bold text-[#1F1618]">
                          Delivery Address
                        </h2>
                      </div>

                      {/* Address Tag Selector */}
                      <div>
                        <label className={labelBase}>Address Type</label>
                        <div className="grid grid-cols-3 gap-2.5">
                          {ADDRESS_LABELS.map((item) => {
                            const Icon = item.icon;
                            const active = form.addressLabel === item.key;
                            return (
                              <button
                                key={item.key}
                                type="button"
                                onClick={() =>
                                  setForm((prev) => ({ ...prev, addressLabel: item.key }))
                                }
                                className={`flex items-center justify-center sm:justify-start gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold transition-all ${
                                  active
                                    ? "bg-[#1F1618] border-[#1F1618] text-[#E4B85A] shadow-xs"
                                    : "bg-[#F5F2EB] border-[#E4DEC9] text-[#5C4F51] hover:border-[#C89B3C]"
                                }`}
                              >
                                <Icon size={14} />
                                <span>{item.key}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <div>
                          <label className={labelBase}>Street / House / Apartment</label>
                          <div className="relative">
                            <MapPin
                              size={15}
                              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7B7E]"
                            />
                            <input
                              type="text"
                              name="address"
                              value={form.address}
                              onChange={handleChange}
                              placeholder="House/Flat No., Building, Street"
                              className={inputBase}
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelBase}>Landmark (Optional)</label>
                          <div className="relative">
                            <Compass
                              size={15}
                              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7B7E]"
                            />
                            <input
                              type="text"
                              name="landmark"
                              value={form.landmark}
                              onChange={handleChange}
                              placeholder="Near Metro Station, Tech Park, etc."
                              className={inputBase}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div>
                            <label className={labelBase}>City</label>
                            <input
                              type="text"
                              name="city"
                              value={form.city}
                              onChange={handleChange}
                              placeholder="City"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DEC9] bg-[#F5F2EB]/60 text-[#1F1618] text-sm placeholder:text-[#8C7B7E] focus:outline-none focus:border-[#7A1C24] focus:bg-[#FFFDF9] focus:ring-2 focus:ring-[#7A1C24]/15 transition-all"
                            />
                          </div>
                          <div>
                            <label className={labelBase}>State</label>
                            <input
                              type="text"
                              name="state"
                              value={form.state}
                              onChange={handleChange}
                              placeholder="State"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DEC9] bg-[#F5F2EB]/60 text-[#1F1618] text-sm placeholder:text-[#8C7B7E] focus:outline-none focus:border-[#7A1C24] focus:bg-[#FFFDF9] focus:ring-2 focus:ring-[#7A1C24]/15 transition-all"
                            />
                          </div>
                          <div>
                            <label className={labelBase}>PIN Code</label>
                            <input
                              type="text"
                              name="zip"
                              value={form.zip}
                              onChange={handleChange}
                              placeholder="682001"
                              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E4DEC9] bg-[#F5F2EB]/60 text-[#1F1618] text-sm placeholder:text-[#8C7B7E] focus:outline-none focus:border-[#7A1C24] focus:bg-[#FFFDF9] focus:ring-2 focus:ring-[#7A1C24]/15 transition-all"
                            />
                          </div>
                        </div>

                        <div>
                          <label className={labelBase}>Delivery Instructions (Optional)</label>
                          <div className="relative">
                            <FileText
                              size={15}
                              className="absolute left-3.5 top-3 text-[#8C7B7E]"
                            />
                            <textarea
                              rows={2}
                              name="deliveryNotes"
                              value={form.deliveryNotes}
                              onChange={handleChange}
                              placeholder="Call on arrival, leave at reception, etc."
                              className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-[#E4DEC9] bg-[#F5F2EB]/60 text-[#1F1618] text-sm placeholder:text-[#8C7B7E] focus:outline-none focus:border-[#7A1C24] focus:bg-[#FFFDF9] focus:ring-2 focus:ring-[#7A1C24]/15 transition-all"
                            />
                          </div>
                        </div>
                      </div>
                    </section>

                    {/* Section 3: Default Dispatch Speed */}
                    <section className="space-y-3">
                      <div className="flex items-center gap-2 pb-3 border-b border-[#EFE9DC]">
                        <span className="w-6 h-6 rounded-lg bg-[#7A1C24] text-[#FFFDF9] text-xs font-bold flex items-center justify-center">
                          03
                        </span>
                        <h2 className="text-base sm:text-lg font-bold text-[#1F1618]">
                          Default Courier Tier
                        </h2>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({ ...prev, deliveryPreference: "standard" }))
                          }
                          className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                            form.deliveryPreference === "standard"
                              ? "border-[#7A1C24] bg-[#F8ECEE]/70 ring-2 ring-[#7A1C24]/15"
                              : "border-[#E4DEC9] bg-[#F5F2EB]/50 hover:border-[#C89B3C]"
                          }`}
                        >
                          <div className="w-9 h-9 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] text-[#7A1C24] flex items-center justify-center shrink-0">
                            <Truck size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#1F1618]">Standard · Free</p>
                            <p className="text-xs text-[#5C4F51] mt-0.5">4–5 business days</p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({ ...prev, deliveryPreference: "express" }))
                          }
                          className={`p-4 rounded-2xl border text-left transition-all flex items-start gap-3 ${
                            form.deliveryPreference === "express"
                              ? "border-[#7A1C24] bg-[#F8ECEE]/70 ring-2 ring-[#7A1C24]/15"
                              : "border-[#E4DEC9] bg-[#F5F2EB]/50 hover:border-[#C89B3C]"
                          }`}
                        >
                          <div className="w-9 h-9 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] text-[#8A6518] flex items-center justify-center shrink-0">
                            <Zap size={16} />
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#1F1618]">Express · ₹99</p>
                            <p className="text-xs text-[#5C4F51] mt-0.5">Priority 1–2 days</p>
                          </div>
                        </button>
                      </div>
                    </section>

                    <div className="pt-3 border-t border-[#EFE9DC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <span className="inline-flex items-center gap-1.5 text-xs text-[#5C4F51]">
                        <ShieldCheck size={14} className="text-[#7A1C24]" />
                        Saved securely for your future orders
                      </span>

                      <motion.button
                        type="submit"
                        disabled={saving}
                        whileHover={{ y: -1 }}
                        whileTap={{ scale: 0.98 }}
                        className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] disabled:opacity-60 text-[#FFFDF9] border border-[#4A1116] shadow-[0_2px_0_#4A1116] text-sm font-bold transition-colors"
                      >
                        {saving ? (
                          <>
                            <Loader2 size={15} className="animate-spin" />
                            Saving Profile...
                          </>
                        ) : (
                          <>
                            <CheckCircle2 size={15} />
                            Save Shopping Profile
                          </>
                        )}
                      </motion.button>
                    </div>
                  </>
                )}
              </motion.form>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </MotionConfig>
  );
}
