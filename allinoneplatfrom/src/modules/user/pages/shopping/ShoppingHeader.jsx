import { Link, useLocation, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, ArrowLeft, MapPin } from "lucide-react";
import { useCart } from "./context/CartContext";
import { useWishlist } from "./context/WishlistContext";
import BrandLogo from "../../../../components/BrandLogo";
import { navigateBack } from "../../../../utils/navigationHistory";

const NAV_ITEMS = [
  { label: "Men", path: "/category/men" },
  { label: "Women", path: "/category/women" },
  { label: "Accessories", path: "/category/accessories" },
  { label: "Shoes", path: "/category/shoe" },
  { label: "Bags", path: "/category/bags" },
  { label: "Files", path: "/category/files" },
  { label: "New Arrivals", path: "/newarrival" },
];

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { cart } = useCart();
  const { wishlist } = useWishlist();

  return (
    <header className="bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
      <div className="w-full px-3.5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigateBack(navigate, "/shopping")}
            aria-label="Go back"
            className="p-2 rounded-xl border border-[#E4DEC9] text-[#1F1618] hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <Link to="/shopping" className="focus:outline-none truncate">
            <BrandLogo
              size={30}
              textClassName="text-lg sm:text-2xl font-bold tracking-tight text-[#1F1618]"
              accentClassName="text-[#7A1C24]"
            />
          </Link>
        </div>

        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
          {NAV_ITEMS.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`py-1 border-b-2 transition-colors ${
                  active
                    ? "border-[#7A1C24] text-[#7A1C24] font-semibold"
                    : "border-transparent text-gray-600 hover:text-[#7A1C24]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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

          <Link
            to="/shopping-profile"
            aria-label="Shopping Profile"
            title="Shopping Profile & Address"
            className="inline-flex items-center gap-1.5 px-2.5 py-2 rounded-full text-gray-600 hover:text-[#7A1C24] hover:bg-[#F8ECEE] transition-colors text-xs font-semibold"
          >
            <MapPin size={16} />
            <span className="hidden sm:inline">Address</span>
          </Link>
        </div>
      </div>

      {/* Scrollable Mobile/Tablet Category Quick Strip */}
      <div className="lg:hidden border-t border-[#EFE9DC] bg-gray-50/70 px-4 py-2 overflow-x-auto no-scrollbar flex items-center gap-2">
        {NAV_ITEMS.map((item) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={`px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                active
                  ? "bg-[#7A1C24] text-white border-[#7A1C24]"
                  : "bg-[#FFFDF9] text-gray-600 border-[#E4DEC9] hover:border-[#D4B16A] hover:text-[#7A1C24]"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
