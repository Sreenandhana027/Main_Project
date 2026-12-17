import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Truck,
} from "lucide-react";
import BrandLogo from "../../../../components/BrandLogo";
import Footer from "../../../../components/Footer";
import { useCart } from "./context/CartContext";
import toast from "react-hot-toast";
import { navigateBack } from "../../../../utils/navigationHistory";
import {
  fetchAndSyncShoppingProfile,
  formatFullAddress,
  hasSavedAddress,
  readCachedShoppingProfile,
} from "../../../../utils/shoppingProfile";

export default function Checkout() {
  const navigate = useNavigate();
  const { cart, total } = useCart();
  const [profile, setProfile] = useState(() => readCachedShoppingProfile());
  const [address, setAddress] = useState(() => formatFullAddress(readCachedShoppingProfile()));

  useEffect(() => {
    let active = true;
    fetchAndSyncShoppingProfile().then((loaded) => {
      if (!active || !loaded) return;
      setProfile(loaded);
      const formatted = formatFullAddress(loaded);
      if (formatted) {
        setAddress((prev) => prev || formatted);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const handlePlaceOrder = () => {
    if (!address.trim()) {
      toast.error("Please enter a delivery address");
      return;
    }

    const orderSnapshot = {
      id: `ORD-${Date.now().toString().slice(-5)}`,
      createdAt: new Date().toISOString(),
      status: "Processing",
      deliveryType: profile.deliveryPreference || "standard",
      totalAmount: total,
      shippingTo: address.trim(),
      items: cart.map((item) => ({
        _id: item._id,
        name: item.name,
        qty: item.qty,
        price: item.price,
        image: item.image || item.img,
      })),
    };
    localStorage.setItem("pv_pending_order", JSON.stringify(orderSnapshot));
    navigate("/order-success");
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-[#1F1618] flex flex-col">
      <header className="bg-[#FFFDF9] border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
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
          <Link
            to="/shopping-profile"
            className="px-3 py-1.5 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <MapPin size={12} />
            Shopping Profile
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 flex items-center justify-center">
        <div className="w-full max-w-2xl bg-[#FFFDF9] border border-[#E4DEC9] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#7A1C24]">
                Express Checkout
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1F1618] mt-1">
                Review &amp; <span className="text-[#7A1C24]">confirm</span>
              </h1>
              <p className="text-xs sm:text-sm text-[#5C4F51] mt-1">
                Verify your auto-filled destination and bag total before placing the order.
              </p>
            </div>
            {hasSavedAddress(profile) && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[11px] font-semibold text-[#7A1C24]">
                <CheckCircle2 size={12} /> {profile.addressLabel || "Home"} Auto-Filled
              </span>
            )}
          </div>

          {cart.length > 0 && (
            <div className="bg-[#1F1618] text-[#FFFDF9] border border-[#3D2D31] rounded-2xl p-5 space-y-2.5">
              {cart.map((item) => (
                <div key={item._id} className="flex items-center justify-between text-sm">
                  <span className="text-[#FFFDF9] font-medium truncate">
                    {item.name} × {item.qty}
                  </span>
                  <span className="font-semibold text-[#E4B85A] shrink-0">
                    ₹{(item.price * item.qty).toFixed(2)}
                  </span>
                </div>
              ))}
              <div className="pt-3 border-t border-white/10 flex items-center justify-between font-bold text-base">
                <span>Order Total</span>
                <span className="text-lg text-[#E4B85A]">₹{total.toFixed(2)}</span>
              </div>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#5C4F51]">
                Delivery Address
              </label>
              <Link
                to="/shopping-profile"
                className="text-xs font-semibold text-[#7A1C24] hover:underline"
              >
                Edit Shopping Profile
              </Link>
            </div>
            <textarea
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 text-[#1F1618] bg-[#F5F2EB]/60 border border-[#E4DEC9] rounded-xl text-sm outline-none focus:border-[#7A1C24] focus:bg-[#FFFDF9] focus:ring-2 focus:ring-[#7A1C24]/15 transition-all"
              placeholder="House/Flat No., Street, City, State, PIN code"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-[#5C4F51]">
            <span className="inline-flex items-center gap-1.5">
              <Truck size={14} className="text-[#7A1C24]" /> Free shipping eligible
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-[#7A1C24]" /> Verified order protection
            </span>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={handlePlaceOrder}
              className="flex-1 inline-flex items-center justify-center gap-2 bg-[#7A1C24] hover:bg-[#5E1319] text-[#FFFDF9] border border-[#4A1116] shadow-[0_2px_0_#4A1116] py-3 rounded-xl text-sm font-bold transition-colors"
            >
              <CheckCircle2 size={16} />
              Place Order
            </button>
            <Link
              to="/shipping"
              className="inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-[#F5F2EB] border border-[#E4DEC9] hover:bg-[#EFE9DC] text-sm font-semibold text-[#1F1618] transition-colors"
            >
              <span>Full Shipping Form</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
