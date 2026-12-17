import { useCart } from "./context/CartContext";
import { Trash2, ShieldCheck, Truck, RotateCcw, ArrowRight, ArrowLeft, Tag } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import BrandLogo from "../../../../components/BrandLogo";
import ConfirmDialog from "../../../../components/ConfirmDialog";
import Footer from "../../../../components/Footer";
import toast from "react-hot-toast";
import { navigateBack } from "../../../../utils/navigationHistory";

export default function Cart() {
  const navigate = useNavigate();
  const { cart, removeFromCart, updateQty, clearCart, total } = useCart();
  const [promo, setPromo] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const freeShippingThreshold = 999;
  const remainingForFreeShipping = Math.max(0, freeShippingThreshold - total);
  const freeShippingProgress = Math.min(100, Math.round((total / freeShippingThreshold) * 100));

  const discountAmount = appliedPromo === "PREP10" ? Math.round(total * 0.1) : 0;
  const shipping = total >= freeShippingThreshold || total === 0 ? 0 : 79;
  const taxable = Math.max(0, total - discountAmount);
  const estimatedTax = Math.round(taxable * 0.05);
  const orderTotal = Math.max(0, taxable + shipping + estimatedTax).toFixed(2);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promo.trim().toUpperCase();
    if (!code) return;
    if (code === "PREP10") {
      setAppliedPromo("PREP10");
      toast.success("Promo code PREP10 applied (10% off)");
    } else {
      toast.error("Try code PREP10 for 10% off");
    }
  };

  const TopNavbar = () => (
    <header className="bg-[#FFFDF9] border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
      <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigateBack(navigate, "/shopping")}
            aria-label="Go back"
            className="p-2 rounded-xl border border-[#E4DEC9] text-gray-700 hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <Link to="/shopping" className="focus:outline-none">
            <BrandLogo
              size={34}
              textClassName="text-xl sm:text-2xl font-bold tracking-tight text-gray-900"
              accentClassName="text-[#7A1C24]"
            />
          </Link>
        </div>

        {/* 3-Step Checkout Progress */}
        <div className="flex items-center gap-2 text-xs font-medium shrink-0">
          <span className="flex items-center gap-1 text-gray-900 font-semibold">
            <span className="w-5 h-5 rounded-full bg-[#7A1C24] text-white flex items-center justify-center text-[10px]">
              1
            </span>
            <span>Cart</span>
          </span>
          <span className="w-4 sm:w-6 h-px bg-gray-300" />
          <span className="flex items-center gap-1 text-gray-400">
            <span className="w-5 h-5 rounded-full border border-gray-300 flex items-center justify-center text-[10px]">
              2
            </span>
            <span className="hidden sm:inline">Shipping</span>
          </span>
          <span className="w-4 sm:w-6 h-px bg-gray-300" />
          <span className="flex items-center gap-1 text-gray-400">
            <span className="w-5 h-5 rounded-full border border-gray-300 flex items-center justify-center text-[10px]">
              3
            </span>
            <span className="hidden sm:inline">Payment</span>
          </span>
        </div>
      </div>
    </header>
  );

  if (cart.length === 0) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F5F2EB] text-gray-900 overflow-x-hidden">
        <TopNavbar />

        <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-16">
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-8 sm:p-12 text-center max-w-md w-full shadow-2xs">
            <span className="inline-flex px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold mb-4">
              Your Bag
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3">
              Your cart is empty
            </h1>
            <p className="text-gray-500 text-sm mb-8 leading-relaxed">
              Formal wear, interview essentials, and finishing accessories are waiting. Start building a look that makes the right first impression.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => navigateBack(navigate, "/shopping")}
                className="px-7 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-sm font-semibold transition-colors"
              >
                Continue Shopping
              </button>
              <Link
                to="/orders"
                className="px-6 py-3 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-colors"
              >
                View My Orders
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-[#EFE9DC] text-center">
              <div className="flex flex-col items-center gap-1.5">
                <ShieldCheck size={17} className="text-[#7A1C24]" />
                <p className="text-[11px] text-gray-500">Secure Pay</p>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <Truck size={17} className="text-[#7A1C24]" />
                <p className="text-[11px] text-gray-500">Free Over ₹999</p>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <RotateCcw size={17} className="text-[#7A1C24]" />
                <p className="text-[11px] text-gray-500">30-Day Returns</p>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col overflow-x-hidden">
      <TopNavbar />

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
        <div className="mb-6 pb-5 border-b border-[#E4DEC9] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
              Shopping <span className="text-[#7A1C24]">cart</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Review your items and proceed to shipping.
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold">
              {cart.length} {cart.length === 1 ? "item" : "items"}
            </span>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="text-xs font-semibold text-rose-600 hover:text-rose-700"
            >
              Clear bag
            </button>
          </div>
        </div>

        {/* Free Shipping Progress Strip */}
        <div className="mb-6 bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-4 shadow-2xs">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm mb-2">
            <span className="inline-flex items-center gap-2 font-medium text-gray-700">
              <Truck size={15} className="text-[#7A1C24] shrink-0" />
              {remainingForFreeShipping === 0
                ? "You unlocked complimentary Express Shipping!"
                : `Add ₹${remainingForFreeShipping} more for complimentary shipping`}
            </span>
            <span className="text-xs font-semibold text-[#7A1C24]">{freeShippingProgress}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#7A1C24] rounded-full transition-all duration-300"
              style={{ width: `${freeShippingProgress}%` }}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* CART ITEMS */}
          <div className="lg:col-span-2 min-w-0 bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-4 sm:p-6 shadow-2xs">
            <div className="divide-y divide-gray-100">
              {cart.map((item) => (
                <div
                  key={item._id}
                  className="flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 py-5 first:pt-0 last:pb-0"
                >
                  <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
                    <Link to={`/product/${item._id}`} state={{ from: "/cart" }} className="shrink-0">
                      <div className="overflow-hidden w-20 h-24 sm:w-24 sm:h-28 rounded-lg border border-[#E4DEC9] bg-gray-100">
                        <img
                          src={item.image || item.img}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                          alt={item.name}
                        />
                      </div>
                    </Link>

                    <div className="flex-1 min-w-0">
                      {item.category && (
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7A1C24]">
                          {item.category}
                        </span>
                      )}
                      <p className="font-semibold text-sm sm:text-base text-gray-900 leading-snug line-clamp-2 sm:truncate">
                        {item.name}
                      </p>
                      {(item.selectedSize || item.selectedColor) && (
                        <p className="text-xs text-gray-500 mt-0.5">
                          {[item.selectedSize && `Size ${item.selectedSize}`, item.selectedColor]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                      <p className="text-[#7A1C24] font-semibold text-sm mt-1 mb-2">₹{item.price}</p>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item._id)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-700 transition-colors"
                      >
                        <Trash2 size={13} />
                        Remove
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 sm:gap-6 pl-24 sm:pl-0 shrink-0">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => updateQty(item._id, "dec")}
                        aria-label={`Decrease quantity of ${item.name}`}
                        className="w-8 h-8 border border-[#E4DEC9] rounded-lg flex items-center justify-center text-gray-700 hover:border-[#C89B3C] hover:text-[#7A1C24] transition-colors"
                      >
                        −
                      </button>

                      <span className="w-6 text-center text-sm font-semibold text-gray-900">
                        {item.qty}
                      </span>

                      <button
                        type="button"
                        onClick={() => updateQty(item._id, "inc")}
                        aria-label={`Increase quantity of ${item.name}`}
                        className="w-8 h-8 bg-[#7A1C24] text-white rounded-lg flex items-center justify-center hover:bg-[#5E1319] transition-colors"
                      >
                        +
                      </button>
                    </div>

                    <div className="sm:w-20 text-right font-bold text-gray-900 text-sm sm:text-base">
                      ₹{(item.price * item.qty).toFixed(2)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => navigateBack(navigate, "/shopping")}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C24] hover:text-[#5E1319] mt-6 pt-4 border-t border-[#EFE9DC] transition-colors"
            >
              ← Continue Shopping
            </button>
          </div>

          {/* ORDER SUMMARY */}
          <div className="lg:col-span-1 min-w-0">
            <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-5 sm:p-6 shadow-2xs lg:sticky lg:top-24">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7A1C24] mb-1">
                Summary
              </p>
              <h2 className="text-xl font-bold text-gray-900 mb-5">Order Total</h2>

              <div className="space-y-3 text-sm text-gray-700">
                <div className="flex justify-between">
                  <span className="text-gray-500">Subtotal</span>
                  <span className="font-medium">₹{total.toFixed(2)}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Promo ({appliedPromo})</span>
                    <span className="font-semibold">−₹{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-500">Shipping</span>
                  <span className="font-medium text-[#7A1C24]">
                    {shipping === 0 ? "Complimentary" : `₹${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Estimated GST (5%)</span>
                  <span className="font-medium">₹{estimatedTax.toFixed(2)}</span>
                </div>
              </div>

              {/* PROMO CODE */}
              <form onSubmit={handleApplyPromo} className="mt-5 pt-5 border-t border-[#EFE9DC]">
                <label className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2 flex items-center gap-1.5">
                  <Tag size={12} className="text-[#7A1C24]" />
                  Promo Code <span className="text-gray-400 font-normal normal-case">(try PREP10)</span>
                </label>
                <div className="flex gap-2">
                  <input
                    value={promo}
                    onChange={(e) => setPromo(e.target.value)}
                    placeholder="PREP10"
                    className="min-w-0 flex-1 border border-[#E4DEC9] rounded-lg px-3 py-2 text-sm bg-gray-50 focus:bg-[#FFFDF9] focus:border-[#7A1C24] outline-none transition-colors"
                  />
                  <button
                    type="submit"
                    className="px-3.5 py-2 rounded-lg bg-gray-100 hover:bg-[#F8ECEE] hover:text-[#7A1C24] text-xs font-semibold text-gray-800 transition-colors shrink-0"
                  >
                    Apply
                  </button>
                </div>
              </form>

              <div className="flex justify-between items-baseline mt-5 pt-5 border-t border-[#EFE9DC]">
                <span className="text-sm font-medium text-gray-600">Total</span>
                <span className="text-2xl font-bold text-[#7A1C24]">₹{orderTotal}</span>
              </div>

              <button
                type="button"
                onClick={() => navigate("/shipping")}
                className="w-full mt-6 bg-[#7A1C24] hover:bg-[#5E1319] text-white py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                Continue to Shipping
                <ArrowRight size={15} />
              </button>

              <div className="grid grid-cols-3 gap-2 mt-6 pt-5 border-t border-[#EFE9DC] text-center">
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck size={16} className="text-[#7A1C24]" />
                  <p className="text-[10px] text-gray-500 leading-tight">Secure Pay</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <Truck size={16} className="text-[#7A1C24]" />
                  <p className="text-[10px] text-gray-500 leading-tight">Free Over ₹999</p>
                </div>
                <div className="flex flex-col items-center gap-1">
                  <RotateCcw size={16} className="text-[#7A1C24]" />
                  <p className="text-[10px] text-gray-500 leading-tight">30-Day Returns</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <ConfirmDialog
        open={confirmClear}
        variant="light"
        tone="danger"
        icon="trash"
        title="Clear your shopping cart?"
        message="This removes all items currently in your bag."
        confirmText="Yes, Clear"
        onCancel={() => setConfirmClear(false)}
        onConfirm={() => {
          setConfirmClear(false);
          clearCart();
        }}
      />

      <Footer />
    </div>
  );
}
