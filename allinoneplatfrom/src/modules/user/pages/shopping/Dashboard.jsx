import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Heart,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Truck,
} from "lucide-react";
import BrandLogo from "../../../../components/BrandLogo";
import Footer from "../../../../components/Footer";
import { useCart } from "./context/CartContext";
import { useWishlist } from "./context/WishlistContext";
import { navigateBack } from "../../../../utils/navigationHistory";

const FEATURED_PREVIEW = [
  {
    title: "Men's Formal",
    subtitle: "Blazers, shirts & ties",
    to: "/category/men",
    img: "https://i.pinimg.com/1200x/ec/e4/5e/ece45e9f25f857e4ceacad8257bd92ea.jpg",
  },
  {
    title: "Women's Tailoring",
    subtitle: "Structured executive styles",
    to: "/category/women",
    img: "https://ricidress.com/cdn/shop/files/41718fde91fad6f7d1921f3b41a3d182_900x.jpg?v=1728635462",
  },
  {
    title: "Accessories",
    subtitle: "Watches, belts & cufflinks",
    to: "/category/accessories",
    img: "https://i.pinimg.com/736x/2e/6c/52/2e6c526cbff9fac17abb202ac8d7bd25.jpg",
  },
  {
    title: "Executive Bags",
    subtitle: "Leather laptop briefcases",
    to: "/category/bags",
    img: "https://i.pinimg.com/1200x/03/a0/18/03a018ebc23abf2858a6797e3e61ae9d.jpg",
  },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { cart } = useCart();
  const { wishlist } = useWishlist();

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-[#FFFDF9]/95 backdrop-blur border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() =>
                navigateBack(navigate, "/main", {
                  allowAnyPrevious: true,
                  excludePrefixes: [
                    "/shopping",
                    "/cart",
                    "/wishlist",
                    "/category",
                    "/product",
                    "/products",
                    "/newarrival",
                    "/shipping",
                    "/checkout",
                    "/payment-",
                    "/orders",
                    "/order-success",
                  ],
                })
              }
              aria-label="Go back"
              className="p-2 rounded-xl border border-[#E4DEC9] text-gray-700 hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <Link to="/main" className="focus:outline-none">
              <BrandLogo
                size={34}
                textClassName="text-xl sm:text-2xl font-bold tracking-tight text-gray-900"
                accentClassName="text-[#7A1C24]"
              />
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/orders"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E4DEC9] bg-[#FFFDF9] hover:border-[#D4B16A] hover:text-[#7A1C24] text-xs font-semibold text-gray-700 transition-colors"
            >
              <Package size={14} className="text-[#7A1C24]" />
              My Orders
            </Link>
            <Link
              to="/wishlist"
              aria-label="Wishlist"
              className="relative p-2 rounded-full text-gray-600 hover:text-[#7A1C24] hover:bg-[#F8ECEE] transition-colors"
            >
              <Heart size={18} />
              {wishlist?.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-[#7A1C24] text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>
            <Link
              to="/cart"
              aria-label="Cart"
              className="relative p-2 rounded-full text-gray-600 hover:text-[#7A1C24] hover:bg-[#F8ECEE] transition-colors"
            >
              <ShoppingBag size={18} />
              {cart?.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-4.5 h-4.5 px-1 rounded-full bg-[#7A1C24] text-white text-[10px] font-bold flex items-center justify-center">
                  {cart.length}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Welcome Banner */}
      <section className="bg-gradient-to-br from-white via-[#FBF4E2]/45 to-[#EFE9DC]/65 border-b border-[#E4DEC9] w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-10 sm:py-14 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold">
              <Sparkles size={13} className="text-[#7A1C24]" />
              PrepVault Store · Career Wardrobe
            </span>

            <h1 className="text-3xl sm:text-5xl font-bold text-gray-900 tracking-tight leading-tight">
              Elevate Your <span className="text-[#7A1C24]">Interview Style</span>
            </h1>

            <p className="text-sm sm:text-base text-gray-600 max-w-xl leading-relaxed">
              From tailored blazers and crisp formal shirts to executive briefcases and resume portfolios — step into every interview looking composed and confident.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/shopping"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-sm font-semibold shadow-sm transition-colors"
              >
                <ShoppingBag size={16} />
                Enter Storefront
                <ArrowRight size={15} />
              </Link>

              <Link
                to="/newarrival"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#D4B16A] hover:bg-[#F8ECEE]/60 text-gray-700 hover:text-[#5E1319] text-sm font-semibold transition-colors"
              >
                New Arrivals
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-3 pt-3 max-w-md">
              <div className="bg-white/90 border border-[#E4DEC9] rounded-xl px-3 py-2.5">
                <Award size={15} className="text-[#7A1C24] mb-1" />
                <p className="text-xs font-semibold text-gray-900">Interview Ready</p>
              </div>
              <div className="bg-white/90 border border-[#E4DEC9] rounded-xl px-3 py-2.5">
                <Truck size={15} className="text-[#7A1C24] mb-1" />
                <p className="text-xs font-semibold text-gray-900">Fast Delivery</p>
              </div>
              <div className="bg-white/90 border border-[#E4DEC9] rounded-xl px-3 py-2.5">
                <ShieldCheck size={15} className="text-[#7A1C24] mb-1" />
                <p className="text-xs font-semibold text-gray-900">30-Day Returns</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 relative rounded-2xl overflow-hidden border border-[#E4DEC9] shadow-sm h-72 sm:h-96 bg-gray-100">
            <img
              src="https://images.pexels.com/photos/6000119/pexels-photo-6000119.jpeg"
              alt="Interview attire"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/75 via-gray-900/15 to-transparent" />
            <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 text-white">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#7A1C24] text-[11px] font-semibold mb-1.5">
                  Season Highlight
                </span>
                <p className="text-lg sm:text-xl font-bold">Executive Dress Code</p>
              </div>
              <Link
                to="/shopping"
                className="px-4 py-2 rounded-xl bg-[#FFFDF9] text-gray-900 hover:bg-[#F8ECEE] text-xs font-semibold shrink-0 transition-colors"
              >
                Explore All →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Category Showcase */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-10">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
              Start browsing by <span className="text-[#7A1C24]">category</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
              Jump directly into any department or track your current bag &amp; orders.
            </p>
          </div>
          <Link
            to="/shopping"
            className="text-xs sm:text-sm font-semibold text-[#7A1C24] hover:underline shrink-0"
          >
            Open full store →
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {FEATURED_PREVIEW.map((cat) => (
            <Link
              key={cat.title}
              to={cat.to}
              className="group relative rounded-xl overflow-hidden border border-[#E4DEC9] hover:border-[#C89B3C] bg-[#FFFDF9] shadow-2xs hover:shadow-sm transition-all"
            >
              <div className="h-44 sm:h-56 overflow-hidden bg-gray-100">
                <img
                  src={cat.img}
                  alt={cat.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-3.5 sm:p-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-gray-900 group-hover:text-[#7A1C24] truncate">
                    {cat.title}
                  </p>
                  <p className="text-[11px] text-gray-500 truncate">{cat.subtitle}</p>
                </div>
                <ArrowRight size={14} className="text-[#7A1C24] shrink-0" />
              </div>
            </Link>
          ))}
        </div>
      </main>

      <Footer />
    </div>
  );
}
