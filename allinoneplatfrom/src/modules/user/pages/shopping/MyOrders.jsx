import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, MapPin, Package, ShoppingBag } from "lucide-react";
import BrandLogo from "../../../../components/BrandLogo";
import Footer from "../../../../components/Footer";
import { MobileListToggle, useMobileVisibleItems } from "../../../../components/ExpandableContent";
import { navigateBack } from "../../../../utils/navigationHistory";

const SAMPLE_ORDERS = [
  {
    id: "ORD-12345",
    createdAt: "2026-12-10T10:30:00.000Z",
    status: "Delivered",
    deliveryType: "standard",
    totalAmount: 2499,
    shippingTo: "Kochi, Kerala",
    items: [
      {
        _id: "sample-1",
        name: "Tailored Executive Blazer",
        qty: 1,
        price: 2499,
        image:
          "https://i.pinimg.com/1200x/ec/e4/5e/ece45e9f25f857e4ceacad8257bd92ea.jpg",
      },
    ],
  },
];

function loadSavedOrders() {
  try {
    const raw = localStorage.getItem("pv_orders");
    const parsed = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
  } catch {
    // ignore invalid json
  }
  return SAMPLE_ORDERS;
}

export default function MyOrders() {
  const navigate = useNavigate();
  const [orders] = useState(loadSavedOrders);
  const [activeTab, setActiveTab] = useState("all");

  const processingList = useMemo(
    () => orders.filter((o) => (o.status || "").toLowerCase() !== "delivered"),
    [orders]
  );
  const deliveredList = useMemo(
    () => orders.filter((o) => (o.status || "").toLowerCase() === "delivered"),
    [orders]
  );

  const visibleOrders = useMemo(() => {
    if (activeTab === "processing") return processingList;
    if (activeTab === "delivered") return deliveredList;
    return orders;
  }, [activeTab, orders, processingList, deliveredList]);

  const {
    visibleItems: displayedOrders,
    hasMore,
    isExpandedAll,
    remainingCount,
    showMore,
    showLess,
  } = useMobileVisibleItems(visibleOrders, 4, 4);

  const stages = ["Placed", "Packed", "Shipped", "Delivered"];

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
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

          <Link
            to="/shopping"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#D4B16A] hover:text-[#7A1C24] text-xs font-semibold text-gray-700 transition-colors shrink-0"
          >
            <ShoppingBag size={14} className="text-[#7A1C24]" />
            Continue Shopping
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
              My <span className="text-[#7A1C24]">orders</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Track your PrepVault Store purchases and delivery stages.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold w-fit">
            {orders.length} Order{orders.length !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl px-5 py-4 shadow-2xs">
            <p className="text-2xl font-bold text-gray-900">{orders.length}</p>
            <p className="text-xs text-gray-500 mt-1">Total orders</p>
          </div>
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl px-5 py-4 shadow-2xs">
            <p className="text-2xl font-bold text-[#7A1C24]">{processingList.length}</p>
            <p className="text-xs text-gray-500 mt-1">In progress</p>
          </div>
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl px-5 py-4 shadow-2xs">
            <p className="text-2xl font-bold text-emerald-700">{deliveredList.length}</p>
            <p className="text-xs text-gray-500 mt-1">Delivered</p>
          </div>
        </div>

        {/* Filter Underline Tabs */}
        <div className="flex flex-wrap items-center gap-6 border-b border-[#E4DEC9] mb-6 text-xs sm:text-sm">
          {[
            { key: "all", label: `All orders (${orders.length})` },
            { key: "processing", label: `Processing (${processingList.length})` },
            { key: "delivered", label: `Delivered (${deliveredList.length})` },
          ].map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`pb-3 -mb-px font-medium transition-colors border-b-2 ${
                  isActive
                    ? "border-[#7A1C24] text-gray-900 font-semibold"
                    : "border-transparent text-gray-500 hover:text-gray-800"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {displayedOrders.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-10 text-center text-sm text-gray-500">
            No orders in this status tab.
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {displayedOrders.map((order) => {
                const isDelivered = (order.status || "").toLowerCase() === "delivered";
                const bars = isDelivered
                  ? ["bg-[#7A1C24]", "bg-[#7A1C24]", "bg-[#7A1C24]", "bg-emerald-600"]
                  : ["bg-[#7A1C24]", "bg-amber-500", "bg-gray-200", "bg-gray-200"];

                return (
                  <div
                    key={order.id}
                    className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-5 sm:p-6 shadow-2xs space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="w-10 h-10 rounded-xl bg-[#F8ECEE] border border-[#EFE1E3] text-[#7A1C24] flex items-center justify-center shrink-0">
                          <Package size={18} />
                        </span>
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h2 className="font-semibold text-gray-900 text-base">
                              Order #{order.id}
                            </h2>
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                                isDelivered
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : "bg-amber-50 text-amber-800 border-amber-200"
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isDelivered ? "bg-emerald-500" : "bg-amber-500"
                                }`}
                              />
                              {order.status || "Processing"}
                            </span>
                          </div>
                          <p className="text-xs text-gray-500 mt-0.5 inline-flex items-center gap-1">
                            <MapPin size={12} className="text-[#7A1C24]" />
                            {order.shippingTo || "Standard Delivery"} ·{" "}
                            {order.createdAt
                              ? new Date(order.createdAt).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                  year: "numeric",
                                })
                              : "Recent"}
                          </p>
                        </div>
                      </div>

                      <div className="sm:text-right shrink-0">
                        <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold">
                          Total
                        </p>
                        <p className="text-lg font-bold text-[#7A1C24]">
                          ₹{Number(order.totalAmount || 0).toFixed(2)}
                        </p>
                      </div>
                    </div>

                    {/* 4-Stage Delivery Bar */}
                    <div className="grid grid-cols-4 gap-2.5">
                      {stages.map((stage, idx) => (
                        <div key={stage}>
                          <div className={`h-1.5 rounded-full ${bars[idx]}`} />
                          <p
                            className={`mt-1.5 text-[11px] font-medium ${
                              bars[idx] !== "bg-gray-200"
                                ? "text-gray-800 font-semibold"
                                : "text-gray-400"
                            }`}
                          >
                            {stage}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Order Items Preview */}
                    {Array.isArray(order.items) && order.items.length > 0 && (
                      <div className="pt-3 border-t border-[#EFE9DC] flex flex-wrap gap-3">
                        {order.items.map((item, idx) => (
                          <div
                            key={item._id || idx}
                            className="flex items-center gap-2.5 bg-gray-50 border border-[#E4DEC9] rounded-lg px-3 py-2"
                          >
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-9 h-9 rounded object-cover border border-[#E4DEC9] shrink-0"
                              />
                            )}
                            <div>
                              <p className="text-xs font-semibold text-gray-900 line-clamp-1">
                                {item.name}
                              </p>
                              <p className="text-[11px] text-gray-500">
                                Qty {item.qty} · ₹{item.price}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <MobileListToggle
              hasMore={hasMore}
              isExpandedAll={isExpandedAll}
              remainingCount={remainingCount}
              onShowMore={showMore}
              onShowLess={showLess}
              moreLabel="Show more orders"
              lessLabel="Show fewer orders"
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
