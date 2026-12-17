import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, CheckCircle2, Package, ShoppingBag } from "lucide-react";
import BrandLogo from "../../../../components/BrandLogo";
import Footer from "../../../../components/Footer";
import { useCart } from "./context/CartContext";
import { navigateBack } from "../../../../utils/navigationHistory";

function commitPendingOrder() {
  try {
    const rawPending = localStorage.getItem("pv_pending_order");
    if (!rawPending) return null;
    const pending = JSON.parse(rawPending);
    const existing = JSON.parse(localStorage.getItem("pv_orders") || "[]");
    const list = Array.isArray(existing) ? existing : [];
    if (!list.some((o) => o.id === pending.id)) {
      localStorage.setItem("pv_orders", JSON.stringify([pending, ...list]));
    }
    localStorage.removeItem("pv_pending_order");
    return pending;
  } catch {
    return null;
  }
}

export default function OrderSuccess() {
  const navigate = useNavigate();
  const { clearCart } = useCart();
  const [orderInfo, setOrderInfo] = useState(null);

  useEffect(() => {
    const committed = commitPendingOrder();
    if (committed) setOrderInfo(committed);
    clearCart();
  }, [clearCart]);

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      <header className="bg-[#FFFDF9] border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigateBack(navigate, "/shopping")}
              aria-label="Go back"
              className="p-2 rounded-xl border border-[#E4DEC9] text-gray-700 hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors"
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

          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-[#7A1C24]">
            <span className="inline-flex items-center gap-1">
              <Check size={13} /> Cart
            </span>
            <span className="w-4 h-px bg-[#C89B3C]" />
            <span className="inline-flex items-center gap-1">
              <Check size={13} /> Shipping
            </span>
            <span className="w-4 h-px bg-[#C89B3C]" />
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#F8ECEE] border border-[#E8C9CE]">
              <Check size={13} /> Confirmed
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
        <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-7 sm:p-10 text-center max-w-lg w-full shadow-sm">
          <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#7A1C24] flex items-center justify-center">
            <CheckCircle2 size={32} />
          </div>

          <span className="inline-flex px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold mb-3">
            {orderInfo?.id ? `Order ${orderInfo.id}` : "Order Confirmed"}
          </span>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            Order <span className="text-[#7A1C24]">Successful</span>
          </h1>
          <p className="text-sm text-gray-500 mb-6 leading-relaxed">
            Thank you for shopping with PrepVault Store. Your career essentials are being prepared for dispatch.
          </p>

          {/* 4-Stage Fulfillment Progress */}
          <div className="grid grid-cols-4 gap-2 mb-7 text-left">
            {["Confirmed", "Packed", "Shipped", "Delivered"].map((stage, idx) => (
              <div key={stage}>
                <div
                  className={`h-1.5 rounded-full ${
                    idx === 0 ? "bg-[#7A1C24]" : "bg-gray-200"
                  }`}
                />
                <p
                  className={`mt-1.5 text-[11px] font-medium ${
                    idx === 0 ? "text-[#5E1319] font-semibold" : "text-gray-400"
                  }`}
                >
                  {stage}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to="/orders"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-sm font-semibold transition-colors"
            >
              <Package size={16} />
              View My Orders
            </Link>
            <Link
              to="/shopping"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-colors"
            >
              <ShoppingBag size={16} />
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
