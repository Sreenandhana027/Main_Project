import { useWishlist } from "../shopping/context/WishlistContext";
import { useCart } from "../shopping/context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import {
  ShoppingCart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  ArrowLeft,
  BookmarkX,
  ExternalLink,
  Star,
} from "lucide-react";
import BrandLogo from "../../../../components/BrandLogo";
import Footer from "../../../../components/Footer";
import { MobileListToggle, useMobileVisibleItems } from "../../../../components/ExpandableContent";
import { navigateBack } from "../../../../utils/navigationHistory";

export default function WishlistPage() {
  const navigate = useNavigate();
  const { wishlist, removeFromWishlist } = useWishlist();
  const { cart, addToCart } = useCart();

  const imgOf = (item) => item.image || item.img;

  const {
    visibleItems: visibleWishlist,
    hasMore,
    isExpandedAll,
    remainingCount,
    showMore,
    showLess,
  } = useMobileVisibleItems(wishlist, 4, 4);

  const handleMoveAllToCart = () => {
    wishlist.forEach((item) => addToCart(item));
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      {/* Top Navbar */}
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

          <div className="flex items-center gap-2.5 shrink-0">
            {wishlist.length > 0 && (
              <span className="px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold">
                {wishlist.length} Saved
              </span>
            )}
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

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
        <div className="mb-6 pb-5 border-b border-[#E4DEC9] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
              Saved <span className="text-[#7A1C24]">wishlist</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Items you&apos;ve saved for your next interview or workday.
            </p>
          </div>
          {wishlist.length > 0 && (
            <button
              type="button"
              onClick={handleMoveAllToCart}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-xs sm:text-sm font-semibold transition-colors w-fit shrink-0"
            >
              <ShoppingCart size={14} />
              Add All to Cart
            </button>
          )}
        </div>

        {wishlist.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-10 sm:p-12 text-center max-w-md mx-auto my-8 shadow-2xs">
            <div className="w-14 h-14 mx-auto mb-5 rounded-full bg-[#F8ECEE] border border-[#EFE1E3] flex items-center justify-center text-[#7A1C24]">
              <BookmarkX size={24} />
            </div>
            <p className="text-xl font-semibold text-gray-900 mb-2">Nothing saved yet</p>
            <p className="text-sm text-gray-500 leading-relaxed mb-6">
              Browse the collection and save the pieces that fit your career style.
            </p>
            <Link
              to="/shopping"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-sm font-semibold transition-colors"
            >
              Explore Collection <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {visibleWishlist.map((item) => (
                <div
                  key={item._id}
                  className="group bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-xl overflow-hidden shadow-2xs hover:shadow-sm transition-all flex flex-col"
                >
                  <div className="relative overflow-hidden h-64 bg-gray-100">
                    <Link to={`/product/${item._id}`} state={{ from: "/wishlist" }}>
                      <img
                        src={imgOf(item)}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(item._id)}
                      title="Remove from wishlist"
                      className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#FFFDF9]/95 text-rose-600 hover:bg-rose-50 border border-[#E4DEC9] flex items-center justify-center transition-colors shadow-sm"
                    >
                      <Trash2 size={14} />
                    </button>
                    <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFFDF9]/95 text-[11px] font-semibold text-gray-800 shadow-xs">
                      <Star size={11} className="text-amber-500 fill-amber-500" />
                      {item.rating || "4.6"}
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {item.category && (
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7A1C24]">
                          {item.category}
                        </span>
                      )}
                      <Link
                        to={`/product/${item._id}`}
                        state={{ from: "/wishlist" }}
                        className="flex items-start justify-between gap-2 mt-0.5"
                      >
                        <p className="text-sm sm:text-base font-semibold text-gray-900 group-hover:text-[#7A1C24] leading-snug line-clamp-1">
                          {item.name}
                        </p>
                        <ExternalLink size={13} className="text-gray-400 group-hover:text-[#7A1C24] mt-1 shrink-0" />
                      </Link>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#EFE9DC] flex items-center justify-between gap-2">
                      <p className="font-bold text-lg text-gray-900">₹{item.price}</p>
                      <button
                        type="button"
                        onClick={() => addToCart(item)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#7A1C24] hover:bg-[#5E1319] text-white text-xs font-semibold transition-colors"
                      >
                        <ShoppingCart size={13} /> Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <MobileListToggle
              hasMore={hasMore}
              isExpandedAll={isExpandedAll}
              remainingCount={remainingCount}
              onShowMore={showMore}
              onShowLess={showLess}
              moreLabel="Show more saved items"
              lessLabel="Show fewer saved items"
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}
