import { useState, useEffect } from "react";
import { Heart, ShoppingBag, X, Loader2, SlidersHorizontal, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useWishlist } from "./context/WishlistContext";
import { useCart } from "./context/CartContext";
import { getFilteredNewArrivalsAPI } from "../../../../services/AllAPI";
import ModernDropdown from "../../../../components/ModernDropdown";
import Header from "./ShoppingHeader";
import Footer from "../../../../components/Footer";
import { MobileListToggle, useMobileVisibleItems } from "../../../../components/ExpandableContent";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest First" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
];
const categories = ["Outerwear", "Knitwear", "Tailoring", "Shirts"];

export default function NewArrivals() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [selectedSize, setSelectedSize] = useState("");
  const [sortOption, setSortOption] = useState("newest");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const { wishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const result = await getFilteredNewArrivalsAPI(
          selectedCategories.join(","),
          sortOption,
          {}
        );

        if (result.status === 200) {
          setProducts(Array.isArray(result.data.data) ? result.data.data : []);
        } else {
          setError("Failed to load products");
        }
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [selectedCategories, sortOption]);

  const toggleCategory = (category) => {
    setSelectedCategories((prev) =>
      prev.includes(category)
        ? prev.filter((c) => c !== category)
        : [...prev, category]
    );
  };

  const clearFilters = () => {
    setSelectedCategories([]);
    setSelectedSize("");
  };

  const {
    visibleItems: visibleProducts,
    hasMore,
    isExpandedAll,
    remainingCount,
    showMore,
    showLess,
  } = useMobileVisibleItems(products, 4, 4);

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      <Header />

      {/* MAIN CONTENT */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 grid grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* FILTERS SIDEBAR */}
        <aside className="col-span-12 md:col-span-3 bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-5 shadow-2xs">
          <div className="flex justify-between items-center pb-3 border-b border-[#EFE9DC]">
            <button
              type="button"
              onClick={() => setShowMobileFilters((p) => !p)}
              className="flex items-center gap-2 text-base font-semibold text-gray-900 md:pointer-events-none"
            >
              <SlidersHorizontal size={15} className="text-[#7A1C24]" />
              <span>Filters</span>
            </button>
            <div className="flex items-center gap-2">
              {(selectedCategories.length > 0 || selectedSize) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-xs font-semibold text-rose-600 hover:text-rose-700 flex items-center gap-1"
                >
                  <X size={13} /> Clear
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowMobileFilters((p) => !p)}
                className="md:hidden text-xs font-semibold text-[#7A1C24]"
              >
                {showMobileFilters ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          <div className={`${showMobileFilters ? "block" : "hidden"} md:block mt-5 space-y-6`}>
            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[#7A1C24] mb-3">
                Category
              </p>
              <div className="space-y-2.5">
                {categories.map((cat) => (
                  <label key={cat} className="flex items-center gap-3 cursor-pointer group">
                    <input
                      type="checkbox"
                      checked={selectedCategories.includes(cat)}
                      onChange={() => toggleCategory(cat)}
                      className="w-4 h-4 accent-[#7A1C24] cursor-pointer"
                    />
                    <span className="text-sm text-gray-700 group-hover:text-[#7A1C24] transition-colors">
                      {cat}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs uppercase tracking-wider font-semibold text-[#7A1C24] mb-3">
                Size
              </p>
              <div className="grid grid-cols-3 gap-2">
                {["XS", "S", "M", "L", "XL", "XXL"].map((s) => {
                  const active = selectedSize === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSize((prev) => (prev === s ? "" : s))}
                      className={`border rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                        active
                          ? "bg-[#7A1C24] border-[#7A1C24] text-white"
                          : "border-[#E4DEC9] text-gray-700 hover:border-[#C89B3C] hover:text-[#7A1C24]"
                      }`}
                    >
                      {s}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </aside>

        {/* PRODUCTS SECTION */}
        <section className="col-span-12 md:col-span-9">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-5 border-b border-[#E4DEC9]">
            <div>
              <span className="inline-flex px-2.5 py-0.5 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-[11px] font-semibold mb-2">
                Season Drop
              </span>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
                New <span className="text-[#7A1C24]">arrivals</span>
              </h1>
              <p className="text-gray-500 text-xs sm:text-sm mt-1">
                {loading ? "Loading..." : `Showing ${products.length} curated pieces`}
              </p>
            </div>

            <ModernDropdown
              options={SORT_OPTIONS}
              value={sortOption}
              onChange={setSortOption}
              placeholder="Sort by"
              variant="default"
              className="w-56"
            />
          </div>

          {loading && (
            <div className="flex justify-center items-center py-20">
              <Loader2 size={28} className="animate-spin text-[#7A1C24]" />
            </div>
          )}

          {error && !loading && (
            <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl text-center py-16 px-4">
              <p className="text-rose-600 text-sm font-medium">{error}</p>
              <button
                type="button"
                onClick={() => setSortOption(sortOption)}
                className="mt-4 px-4 py-2 rounded-lg bg-[#7A1C24] text-white text-xs font-semibold"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && products.length > 0 && (
            <>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {visibleProducts.map((p) => {
                  const isWishlisted = wishlist?.some((w) => w._id === p._id);
                  return (
                    <div
                      key={p._id}
                      className="bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-xl overflow-hidden group shadow-2xs hover:shadow-sm transition-all relative flex flex-col"
                    >
                      {p.tag && (
                        <span className="absolute top-3 left-3 z-10 text-[10px] uppercase tracking-wider font-semibold bg-[#F8ECEE] text-[#5E1319] border border-[#E8C9CE] px-2.5 py-0.5 rounded-full">
                          {p.tag}
                        </span>
                      )}

                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => toggleWishlist({ ...p, image: p.image || p.img })}
                          className={`absolute top-3 right-3 z-10 p-2 rounded-full shadow-sm transition-colors ${
                            isWishlisted
                              ? "bg-[#7A1C24] text-white"
                              : "bg-[#FFFDF9]/95 text-gray-700 hover:text-[#7A1C24]"
                          }`}
                        >
                          <Heart size={15} fill={isWishlisted ? "currentColor" : "none"} />
                        </button>

                        <Link to={`/newarrival/${p._id}`}>
                          <div className="overflow-hidden h-64 sm:h-72 bg-gray-100">
                            <img
                              src={p.img}
                              alt={p.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>
                        </Link>

                        <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FFFDF9]/95 text-[11px] font-semibold text-gray-800 shadow-xs">
                          <Star size={11} className="text-amber-500 fill-amber-500" />
                          {p.rating || "4.7"}
                        </span>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between">
                        <div>
                          {p.category && (
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7A1C24]">
                              {p.category}
                            </span>
                          )}
                          <Link to={`/newarrival/${p._id}`}>
                            <p className="text-sm sm:text-base font-semibold text-gray-900 group-hover:text-[#7A1C24] leading-snug line-clamp-2 mt-0.5">
                              {p.name}
                            </p>
                          </Link>
                        </div>

                        <div className="mt-4 pt-3 border-t border-[#EFE9DC] flex items-center justify-between gap-2">
                          <p className="font-bold text-lg text-gray-900">₹{p.price}</p>
                          <button
                            type="button"
                            onClick={() => addToCart({ ...p, image: p.image || p.img })}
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
                moreLabel="Show more arrivals"
                lessLabel="Show fewer arrivals"
              />
            </>
          )}

          {!loading && !error && products.length === 0 && (
            <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl text-center py-16">
              <p className="text-lg font-semibold text-gray-900 mb-3">No pieces match yet</p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-lg bg-[#7A1C24] text-white text-xs font-semibold"
              >
                Clear Filters
              </button>
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
