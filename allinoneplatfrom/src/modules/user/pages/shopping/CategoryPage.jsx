import { Link, useParams } from "react-router-dom";
import { Heart, ShoppingBag, ChevronRight, SlidersHorizontal, Star } from "lucide-react";
import ModernDropdown from "../../../../components/ModernDropdown";
import { useCart } from "./context/CartContext";
import { useWishlist } from "./context/WishlistContext";
import { useEffect, useState } from "react";
import { getProductsAPI } from "../../../../services/AllAPI";
import Header from "./ShoppingHeader";
import Footer from "./Footer";
import { MobileListToggle, useMobileVisibleItems } from "../../../../components/ExpandableContent";

const SORT_OPTIONS = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
];

export default function CategoryPage() {
  const { type } = useParams();
  const { addToCart } = useCart();
  const { toggleWishlist, wishlist } = useWishlist();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("featured");

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      const result = await getProductsAPI(type);
      setProducts(Array.isArray(result.data) ? result.data : []);
      setLoading(false);
    };

    fetchProducts();
  }, [type]);

  const sortedProducts = [...products].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    return 0;
  });

  const {
    visibleItems: visibleProducts,
    hasMore,
    isExpandedAll,
    remainingCount,
    showMore,
    showLess,
  } = useMobileVisibleItems(sortedProducts, 4, 4);

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      <Header />

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
        {/* BREADCRUMB */}
        <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
          <Link to="/shopping" className="hover:text-[#7A1C24] transition-colors">
            Store
          </Link>
          <ChevronRight size={12} />
          <span className="text-gray-900 font-medium capitalize">{type}</span>
        </div>

        {/* PAGE HEADER */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-5 pb-5 border-b border-[#E4DEC9]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900 capitalize">
              {type} <span className="text-[#7A1C24]">collection</span>
            </h1>
            {!loading && (
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                {sortedProducts.length} {sortedProducts.length === 1 ? "item" : "items"} curated for you
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal size={14} className="text-[#7A1C24]" />
            <ModernDropdown
              options={SORT_OPTIONS}
              value={sort}
              onChange={setSort}
              placeholder="Sort by"
              variant="default"
              className="w-52"
            />
          </div>
        </div>

        {/* CATEGORY SWITCHER CHIPS */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-6 no-scrollbar">
          {[
            { label: "Men", val: "men" },
            { label: "Women", val: "women" },
            { label: "Accessories", val: "accessories" },
            { label: "Shoes", val: "shoe" },
            { label: "Bags", val: "bags" },
            { label: "Files", val: "files" },
          ].map((c) => {
            const active = String(type || "").toLowerCase() === c.val;
            return (
              <Link
                key={c.val}
                to={`/category/${c.val}`}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                  active
                    ? "bg-[#7A1C24] text-white border-[#7A1C24]"
                    : "bg-[#FFFDF9] text-gray-600 border-[#E4DEC9] hover:border-[#D4B16A] hover:text-[#7A1C24]"
                }`}
              >
                {c.label}
              </Link>
            );
          })}
        </div>

        {/* LOADING STATE */}
        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="animate-pulse bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-4">
                <div className="h-64 bg-gray-100 rounded-lg" />
                <div className="h-4 w-3/4 bg-gray-100 mt-4 rounded" />
                <div className="h-4 w-1/3 bg-gray-100 mt-2 rounded" />
              </div>
            ))}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && sortedProducts.length === 0 && (
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-12 text-center shadow-2xs">
            <p className="text-xl font-semibold text-gray-900 mb-2">Nothing here yet</p>
            <p className="text-sm text-gray-500 max-w-sm mx-auto mb-6">
              We&apos;re still curating the {type} collection. Explore another category while items arrive.
            </p>
            <Link
              to="/shopping"
              className="inline-flex px-6 py-2.5 rounded-lg bg-[#7A1C24] hover:bg-[#5E1319] text-white text-sm font-semibold transition-colors"
            >
              Back to Store
            </Link>
          </div>
        )}

        {/* PRODUCT GRID */}
        {!loading && sortedProducts.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {visibleProducts.map((item) => {
                const isWishlisted = wishlist.find((w) => w._id === item._id);
                const originalPrice = item.price;
                const discountedPrice = item.discount
                  ? Math.round(originalPrice - (originalPrice * item.discount) / 100)
                  : originalPrice;

                return (
                  <div
                    key={item._id}
                    className="group bg-[#FFFDF9] overflow-hidden border border-[#E4DEC9] hover:border-[#C89B3C] rounded-xl shadow-2xs hover:shadow-sm transition-all flex flex-col"
                  >
                    <div className="relative h-64 sm:h-72 overflow-hidden bg-gray-100 shrink-0">
                      <Link to={`/product/${item._id}`} state={{ from: `/category/${type}` }}>
                        <img
                          src={item.image}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          alt={item.name}
                        />
                      </Link>

                      {item.discount > 0 && (
                        <div className="absolute top-3 left-3 bg-rose-600 text-white text-[10px] font-semibold px-2.5 py-1 rounded-full">
                          {item.discount}% Off
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => toggleWishlist(item)}
                        className={`absolute top-3 right-3 rounded-full p-2 shadow-sm transition-colors ${
                          isWishlisted
                            ? "bg-[#7A1C24] text-white"
                            : "bg-[#FFFDF9]/95 text-gray-700 hover:text-[#7A1C24]"
                        }`}
                      >
                        <Heart size={15} fill={isWishlisted ? "currentColor" : "none"} />
                      </button>

                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFFDF9]/95 text-[11px] font-semibold text-gray-800 shadow-xs">
                        <Star size={11} className="text-amber-500 fill-amber-500" />
                        {item.rating || "4.6"}
                      </span>
                    </div>

                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <Link to={`/product/${item._id}`} state={{ from: `/category/${type}` }}>
                          <h3 className="text-sm sm:text-base font-semibold text-gray-900 group-hover:text-[#7A1C24] transition-colors line-clamp-1">
                            {item.name}
                          </h3>
                        </Link>
                        {item.offers && (
                          <p className="text-xs text-[#7A1C24] font-medium mt-1 truncate">
                            {item.offers}
                          </p>
                        )}
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#EFE9DC] flex items-center justify-between gap-2">
                        <div>
                          {item.discount > 0 ? (
                            <div className="flex items-baseline gap-2">
                              <span className="font-bold text-lg text-gray-900">₹{discountedPrice}</span>
                              <span className="text-gray-400 line-through text-xs">₹{originalPrice}</span>
                            </div>
                          ) : (
                            <p className="font-bold text-lg text-gray-900">₹{originalPrice}</p>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#7A1C24] hover:bg-[#5E1319] text-white text-xs font-semibold transition-colors"
                        >
                          <ShoppingBag size={13} />
                          Add
                        </button>
                      </div>
                    </div>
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
              moreLabel="Show more items"
              lessLabel="Show fewer items"
            />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
