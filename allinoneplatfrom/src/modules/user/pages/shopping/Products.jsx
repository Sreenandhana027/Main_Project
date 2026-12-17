import { useParams, Link } from "react-router-dom";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { useCart } from "../shopping/context/CartContext";
import { useWishlist } from "../shopping/context/WishlistContext";
import { useEffect, useState } from "react";
import { getProductsAPI } from "../../../../services/AllAPI";
import Header from "./ShoppingHeader";
import Footer from "../../../../components/Footer";
import { MobileListToggle, useMobileVisibleItems } from "../../../../components/ExpandableContent";

export default function Products() {
  const { category } = useParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const res = await getProductsAPI(category);
        if (res.status === 200) {
          setProducts(Array.isArray(res.data) ? res.data : []);
        }
      } catch (error) {
        console.error("Error fetching products", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category]);

  const categoryTitle = category
    ? category.charAt(0).toUpperCase() + category.slice(1)
    : "All";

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

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-5 border-b border-[#E4DEC9]">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
              {categoryTitle} <span className="text-[#7A1C24]">products</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Browse curated formal essentials and accessories.
            </p>
          </div>
          {!loading && (
            <span className="px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold w-fit">
              {products.length} item{products.length !== 1 ? "s" : ""}
            </span>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-10 w-10 border-2 border-[#E4DEC9] border-t-[#7A1C24]" />
          </div>
        ) : products.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-12 text-center text-gray-500">
            No products found in this category.
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {visibleProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
            <MobileListToggle
              hasMore={hasMore}
              isExpandedAll={isExpandedAll}
              remainingCount={remainingCount}
              onShowMore={showMore}
              onShowLess={showLess}
              moreLabel="Show more products"
              lessLabel="Show fewer products"
            />
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const isWishlisted = wishlist?.some((w) => w._id === product._id);

  const originalPrice = product.price;
  const discountedPrice = product.discount
    ? Math.round(originalPrice - (originalPrice * product.discount) / 100)
    : originalPrice;

  return (
    <div className="group bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-xl overflow-hidden shadow-2xs hover:shadow-sm transition-all flex flex-col">
      <div className="relative h-64 sm:h-72 overflow-hidden bg-gray-100 shrink-0">
        <Link to={`/product/${product._id}`}>
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        </Link>

        {product.discount > 0 && (
          <div className="absolute top-3 left-3 bg-rose-600 text-white text-[10px] font-semibold px-2.5 py-1 rounded-full">
            {product.discount}% OFF
          </div>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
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
          {product.rating || "4.6"}
        </span>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          <Link to={`/product/${product._id}`}>
            <h3 className="text-sm sm:text-base font-semibold text-gray-900 group-hover:text-[#7A1C24] transition-colors line-clamp-1">
              {product.name}
            </h3>
          </Link>
          {product.offers && (
            <p className="text-xs text-[#7A1C24] font-medium mt-1 truncate">
              {product.offers}
            </p>
          )}
          {product.description && (
            <p className="text-xs text-gray-500 line-clamp-2 mt-1.5">
              {product.description}
            </p>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-[#EFE9DC] flex items-center justify-between gap-2">
          <div>
            {product.discount > 0 ? (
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
            onClick={() => addToCart(product)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#7A1C24] hover:bg-[#5E1319] text-white text-xs font-semibold transition-colors"
          >
            <ShoppingBag size={13} />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}
