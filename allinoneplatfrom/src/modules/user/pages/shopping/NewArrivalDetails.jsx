import { useParams, useNavigate, useLocation, Link } from "react-router-dom";
import {
  Heart,
  Share2,
  ArrowLeft,
  Star,
  ShoppingCart,
  ShoppingBag,
  Check,
  Truck,
  RotateCcw,
  Shield,
  AlertCircle,
  Plus,
  Minus,
  Zap,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useCart } from "./context/CartContext";
import { useWishlist } from "./context/WishlistContext";
import { getNewArrivalByIdAPI } from "../../../../services/AllAPI";
import BrandLogo from "../../../../components/BrandLogo";
import Footer from "../../../../components/Footer";
import { navigateBack } from "../../../../utils/navigationHistory";
import toast from "react-hot-toast";

const COLOR_OPTIONS = [
  { name: "Midnight Black", hex: "#111827" },
  { name: "Teal Slate", hex: "#0f766e" },
  { name: "Classic Grey", hex: "#64748b" },
  { name: "Ivory Cream", hex: "#e2e8f0" },
];

export default function NewArrivalDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { cart, addToCart } = useCart();
  const { wishlist, addToWishlist, removeFromWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [selectedColor, setSelectedColor] = useState(0);
  const [selectedSize, setSelectedSize] = useState("M");
  const [openSection, setOpenSection] = useState("desc");
  const [addedToCart, setAddedToCart] = useState(false);

  const isWishlisted = wishlist?.some((w) => w._id === id);

  const handleWishlist = () => {
    if (isWishlisted) {
      removeFromWishlist(id);
    } else if (product) {
      addToWishlist(product);
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    addToCart({
      ...product,
      selectedSize,
      selectedColor: COLOR_OPTIONS[selectedColor]?.name,
    });
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 1800);
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart({
      ...product,
      selectedSize,
      selectedColor: COLOR_OPTIONS[selectedColor]?.name,
    });
    navigate("/shipping");
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard?.writeText(window.location.href);
      toast.success("Product link copied");
    } catch {
      toast.error("Unable to copy link");
    }
  };

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setLoadError(null);
      const result = await getNewArrivalByIdAPI(id, {});
      const raw = result?.data?.data || result?.data;

      if (!raw || !raw._id) {
        setLoadError("We couldn't find that product.");
        setProduct(null);
        return;
      }

      setProduct({
        ...raw,
        image: raw.image || raw.img,
      });
    } catch (err) {
      console.log(err);
      setLoadError(
        err?.response?.status === 404
          ? "This item is no longer available."
          : "Something went wrong loading this product."
      );
      setProduct(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProduct();
  }, [id]);

  const TopNavbar = () => (
    <header className="bg-[#FFFDF9] border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
      <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => navigateBack(navigate, location.state?.from || "/newarrival")}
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

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/cart"
            aria-label="Cart"
            className="relative p-2 rounded-xl border border-[#E4DEC9] bg-[#FFFDF9] text-gray-600 hover:border-[#D4B16A] hover:text-[#7A1C24] transition-colors"
          >
            <ShoppingBag size={17} />
            {cart?.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-4.5 h-4.5 px-1 rounded-full bg-[#7A1C24] text-white text-[10px] font-bold flex items-center justify-center">
                {cart.length}
              </span>
            )}
          </Link>
          {product && (
            <>
              <button
                type="button"
                onClick={handleWishlist}
                className={`p-2 rounded-xl border transition-colors ${
                  isWishlisted
                    ? "border-rose-200 bg-rose-50 text-rose-600"
                    : "border-[#E4DEC9] bg-[#FFFDF9] text-gray-600 hover:border-[#D4B16A] hover:text-[#7A1C24]"
                }`}
              >
                <Heart size={17} fill={isWishlisted ? "currentColor" : "none"} />
              </button>
              <button
                type="button"
                onClick={handleShare}
                className="p-2 rounded-xl border border-[#E4DEC9] bg-[#FFFDF9] text-gray-600 hover:border-[#D4B16A] hover:text-[#7A1C24] transition-colors"
              >
                <Share2 size={17} />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
        <TopNavbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-3 border-[#E4DEC9] border-t-[#7A1C24] animate-spin" />
        </div>
        <Footer />
      </div>
    );
  }

  if (loadError || !product) {
    return (
      <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
        <TopNavbar />
        <main className="flex-1 flex items-center justify-center px-4 py-16">
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-8 text-center max-w-md w-full shadow-2xs">
            <AlertCircle size={32} className="text-rose-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              {loadError || "Product not found"}
            </h2>
            <p className="text-sm text-gray-500 mb-6">
              It may have sold out, been renamed, or the link may be out of date.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={fetchProduct}
                className="px-5 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-sm font-semibold transition-colors"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={() => navigate("/newarrival")}
                className="px-5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-colors"
              >
                Back to New Arrivals
              </button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const sizes = ["S", "M", "L", "XL"];
  const discountedPrice =
    product.discount > 0
      ? Math.round(product.price - (product.price * product.discount) / 100)
      : product.price;

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col pb-20 lg:pb-0">
      <TopNavbar />

      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl overflow-hidden shadow-2xs relative aspect-[4/5] max-h-[600px] w-full">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover"
            />
            {product.discount > 0 && (
              <span className="absolute top-4 left-4 bg-rose-600 text-white text-xs font-semibold px-3 py-1 rounded-full">
                {product.discount}% OFF
              </span>
            )}
            {!product.discount && product.tag && (
              <span className="absolute top-4 left-4 bg-[#7A1C24] text-white text-xs font-semibold px-3 py-1 rounded-full">
                {product.tag}
              </span>
            )}
            <div className="absolute bottom-4 right-4 bg-[#FFFDF9]/95 border border-[#E4DEC9] rounded-full px-3.5 py-1.5 flex items-center gap-1.5 text-xs font-semibold text-gray-900 shadow-sm">
              <Star size={14} className="text-amber-500 fill-amber-500" />
              {product.rating || "4.7"}
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-6 sm:p-8 shadow-2xs space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {product.category && (
                <span className="inline-flex px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold uppercase tracking-wider">
                  {product.category}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                In Stock · New Drop
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-3 mt-4">
              <span className="text-3xl font-bold text-[#7A1C24]">₹{discountedPrice}</span>
              {product.discount > 0 && (
                <>
                  <span className="text-base text-gray-400 line-through">₹{product.price}</span>
                  <span className="px-2.5 py-0.5 rounded-md bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                    {product.discount}% off
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="border-t border-[#EFE9DC] pt-5 space-y-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                Color:{" "}
                <span className="text-gray-900 normal-case">
                  {COLOR_OPTIONS[selectedColor]?.name}
                </span>
              </p>
              <div className="flex gap-3">
                {COLOR_OPTIONS.map((c, i) => (
                  <button
                    key={c.name}
                    type="button"
                    aria-label={c.name}
                    onClick={() => setSelectedColor(i)}
                    className={`w-8 h-8 rounded-full border transition-all ${
                      selectedColor === i
                        ? "ring-2 ring-[#7A1C24] ring-offset-2"
                        : "border-[#E4DEC9]"
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                Size: <span className="text-gray-900">{selectedSize}</span>
              </p>
              <div className="flex flex-wrap gap-2.5">
                {sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`min-w-12 h-10 px-4 rounded-xl border text-xs font-semibold transition-colors ${
                      selectedSize === s
                        ? "bg-[#7A1C24] border-[#7A1C24] text-white"
                        : "bg-[#FFFDF9] border-[#E4DEC9] text-gray-800 hover:border-[#C89B3C]"
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="hidden lg:flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleAddToCart}
              className={`flex-1 py-3.5 px-5 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-colors ${
                addedToCart ? "bg-emerald-600" : "bg-[#7A1C24] hover:bg-[#5E1319]"
              }`}
            >
              {addedToCart ? (
                <>
                  <Check size={17} /> Added to Cart
                </>
              ) : (
                <>
                  <ShoppingCart size={17} /> Add to Cart — ₹{discountedPrice}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleBuyNow}
              className="px-5 py-3.5 rounded-xl bg-gray-900 hover:bg-black text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors"
            >
              <Zap size={16} />
              Buy Now
            </button>

            <button
              type="button"
              onClick={handleWishlist}
              className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors shrink-0 ${
                isWishlisted
                  ? "border-rose-200 bg-rose-50 text-rose-600"
                  : "border-[#E4DEC9] bg-[#FFFDF9] text-gray-600 hover:border-[#C89B3C] hover:text-[#7A1C24]"
              }`}
            >
              <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center gap-1.5 bg-gray-50 border border-[#E4DEC9] rounded-xl p-3 text-center">
              <Truck size={17} className="text-[#7A1C24]" />
              <span className="text-[11px] font-medium text-gray-600">Free Delivery</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 bg-gray-50 border border-[#E4DEC9] rounded-xl p-3 text-center">
              <RotateCcw size={17} className="text-[#7A1C24]" />
              <span className="text-[11px] font-medium text-gray-600">Easy Returns</span>
            </div>
            <div className="flex flex-col items-center gap-1.5 bg-gray-50 border border-[#E4DEC9] rounded-xl p-3 text-center">
              <Shield size={17} className="text-[#7A1C24]" />
              <span className="text-[11px] font-medium text-gray-600">Secure Pay</span>
            </div>
          </div>

          <div className="border-t border-[#EFE9DC] divide-y divide-gray-100">
            <div>
              <button
                type="button"
                onClick={() => setOpenSection(openSection === "desc" ? "" : "desc")}
                className="w-full flex items-center justify-between py-4 text-sm font-semibold text-gray-900"
              >
                <span>Product Details</span>
                {openSection === "desc" ? (
                  <Minus size={16} className="text-[#7A1C24]" />
                ) : (
                  <Plus size={16} className="text-gray-400" />
                )}
              </button>
              {openSection === "desc" && (
                <p className="pb-4 text-sm text-gray-600 leading-relaxed">
                  Premium quality {product.category?.toLowerCase() || "career"} piece from our New Arrivals collection, crafted for polished interviews and everyday confidence.
                </p>
              )}
            </div>

            <div>
              <button
                type="button"
                onClick={() => setOpenSection(openSection === "ship" ? "" : "ship")}
                className="w-full flex items-center justify-between py-4 text-sm font-semibold text-gray-900"
              >
                <span>Shipping &amp; Returns</span>
                {openSection === "ship" ? (
                  <Minus size={16} className="text-[#7A1C24]" />
                ) : (
                  <Plus size={16} className="text-gray-400" />
                )}
              </button>
              {openSection === "ship" && (
                <p className="pb-4 text-sm text-gray-600 leading-relaxed">
                  Free shipping on orders above ₹999. Returns accepted within 30 days of delivery.
                </p>
              )}
            </div>
          </div>
        </div>
      </main>

      <div className="lg:hidden fixed inset-x-0 bottom-0 bg-[#FFFDF9]/95 backdrop-blur border-t border-[#E4DEC9] px-4 py-3 flex gap-2.5 z-40">
        <button
          type="button"
          onClick={handleWishlist}
          className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
            isWishlisted
              ? "border-rose-200 bg-rose-50 text-rose-600"
              : "border-[#E4DEC9] bg-[#FFFDF9] text-gray-600"
          }`}
        >
          <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} />
        </button>
        <button
          type="button"
          onClick={handleAddToCart}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-semibold text-white flex items-center justify-center gap-2 ${
            addedToCart ? "bg-emerald-600" : "bg-[#7A1C24] hover:bg-[#5E1319]"
          }`}
        >
          {addedToCart ? (
            <>
              <Check size={16} /> Added!
            </>
          ) : (
            <>
              <ShoppingCart size={16} /> Add — ₹{discountedPrice}
            </>
          )}
        </button>
        <button
          type="button"
          onClick={handleBuyNow}
          className="px-4 py-2.5 rounded-xl bg-gray-900 text-white text-xs sm:text-sm font-semibold shrink-0"
        >
          Buy
        </button>
      </div>

      <Footer />
    </div>
  );
}
