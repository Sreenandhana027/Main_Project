import {
  ShoppingBag,
  Heart,
  Search,
  X,
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Shuffle,
  Eye,
  Layers,
  CheckCircle2,
  Truck,
  ShieldCheck,
  RotateCcw,
  Award,
  Star,
  MapPin,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence, MotionConfig } from "framer-motion";
import { useCart } from "./context/CartContext";
import { useWishlist } from "./context/WishlistContext";
import { useEffect, useMemo, useRef, useState } from "react";
import { getProductsAPI } from "../../../../services/AllAPI";
import BrandLogo from "../../../../components/BrandLogo";
import Footer from "../../../../components/Footer";
import { MobileListToggle, useMobileVisibleItems } from "../../../../components/ExpandableContent";
import { navigateBack } from "../../../../utils/navigationHistory";
import {
  fetchAndSyncShoppingProfile,
  hasSavedAddress,
  readCachedShoppingProfile,
} from "../../../../utils/shoppingProfile";

const STUDIO_SCENARIOS = [
  {
    id: "boardroom",
    tab: "Boardroom & Tech",
    code: "01",
    eyebrow: "Executive Suiting · Formal",
    title: "Command the",
    highlight: "Interview Room",
    desc: "Structured tailored blazers, crisp button-downs, and polished leather carry crafted for senior panels and leadership rounds.",
    palette: "Slate Charcoal & Deep Teal",
    dressCode: "Business Formal",
    ctaLabel: "Shop Suiting",
    ctaTo: "/category/men",
    lookPieces: [
      { step: "01", label: "Tailored Blazers & Shirts", to: "/category/men" },
      { step: "02", label: "Oxfords & Dress Loafers", to: "/category/shoe" },
      { step: "03", label: "Executive Leather Briefcases", to: "/category/bags" },
    ],
    deck: [
      {
        title: "Structured Wool-Blend Suiting",
        tag: "Lead Look",
        img: "https://i.pinimg.com/1200x/ec/e4/5e/ece45e9f25f857e4ceacad8257bd92ea.jpg",
      },
      {
        title: "Minimalist Dress Timepieces",
        tag: "Finishing Touch",
        img: "https://i.pinimg.com/736x/2e/6c/52/2e6c526cbff9fac17abb202ac8d7bd25.jpg",
      },
      {
        title: "Full-Grain Work Briefcases",
        tag: "Carry Smart",
        img: "https://i.pinimg.com/1200x/03/a0/18/03a018ebc23abf2858a6797e3e61ae9d.jpg",
      },
    ],
  },
  {
    id: "power",
    tab: "Client & Consulting",
    code: "02",
    eyebrow: "Contemporary Power Dressing",
    title: "Polished Lines,",
    highlight: "Zero Effort",
    desc: "Breathable sculpted blazers, monochrome workwear silhouettes, and refined accessories built for high-stakes client pitches.",
    palette: "Emerald Forest & Ivory",
    dressCode: "Smart Executive",
    ctaLabel: "Explore Women's",
    ctaTo: "/category/women",
    lookPieces: [
      { step: "01", label: "Sculpted Blazers & Workwear", to: "/category/women" },
      { step: "02", label: "Classic Heels & Loafers", to: "/category/shoe" },
      { step: "03", label: "Tote Bags & Organizers", to: "/category/bags" },
    ],
    deck: [
      {
        title: "Emerald Tailored Blazer Set",
        tag: "Signature Silhouette",
        img: "https://ricidress.com/cdn/shop/files/41718fde91fad6f7d1921f3b41a3d182_900x.jpg?v=1728635462",
      },
      {
        title: "Curated Silk & Metal Accents",
        tag: "Detail Focus",
        img: "https://images.pexels.com/photos/6000119/pexels-photo-6000119.jpeg",
      },
      {
        title: "Interview Portfolio Folders",
        tag: "Organized Carry",
        img: "https://i.pinimg.com/736x/fa/63/f7/fa63f78c7b9b893b1a2979837d63946d.jpg",
      },
    ],
  },
  {
    id: "campus",
    tab: "Campus & Fresher",
    code: "03",
    eyebrow: "First-Round Confidence",
    title: "Sharp Debut,",
    highlight: "Clean Poise",
    desc: "Accessible, crisp interview essentials that pair effortlessly—designed for placement drives, group discussions, and campus panels.",
    palette: "Crisp White & Midnight",
    dressCode: "Campus Formal",
    ctaLabel: "Shop Essentials",
    ctaTo: "/newarrival",
    lookPieces: [
      { step: "01", label: "Resume & Document Folders", to: "/category/files" },
      { step: "02", label: "Formal Footwear Staples", to: "/category/shoe" },
      { step: "03", label: "Classic Ties & Belts", to: "/category/accessories" },
    ],
    deck: [
      {
        title: "Clean Document & Resume Folios",
        tag: "Campus Essential",
        img: "https://i.pinimg.com/736x/fa/63/f7/fa63f78c7b9b893b1a2979837d63946d.jpg",
      },
      {
        title: "Hand-Finished Oxford Pairs",
        tag: "Footwear",
        img: "https://i.pinimg.com/736x/89/c7/bd/89c7bd177b96785bde44d1f4089a292d.jpg",
      },
      {
        title: "Fresh Interview Shirt Fits",
        tag: "Wardrobe Base",
        img: "https://i.pinimg.com/1200x/ec/e4/5e/ece45e9f25f857e4ceacad8257bd92ea.jpg",
      },
    ],
  },
  {
    id: "hybrid",
    tab: "Everyday Hybrid",
    code: "04",
    eyebrow: "Modern Studio Uniform",
    title: "Built to Move,",
    highlight: "Ready Anytime",
    desc: "Versatile work bags, smart footwear, and subtle accessories that transition cleanly from morning sprints to video standups.",
    palette: "Warm Cognac & Onyx",
    dressCode: "Smart Casual",
    ctaLabel: "Browse Carry",
    ctaTo: "/category/bags",
    lookPieces: [
      { step: "01", label: "Commuter Briefcases & Totes", to: "/category/bags" },
      { step: "02", label: "Everyday Watches & Accents", to: "/category/accessories" },
      { step: "03", label: "Season New Arrivals", to: "/newarrival" },
    ],
    deck: [
      {
        title: "Structured Laptop Commuter Bags",
        tag: "Daily Carry",
        img: "https://i.pinimg.com/1200x/03/a0/18/03a018ebc23abf2858a6797e3e61ae9d.jpg",
      },
      {
        title: "Refined Formal Accessories",
        tag: "Accents",
        img: "https://images.pexels.com/photos/6000119/pexels-photo-6000119.jpeg",
      },
      {
        title: "All-Day Comfort Loafers",
        tag: "Footwear",
        img: "https://i.pinimg.com/736x/89/c7/bd/89c7bd177b96785bde44d1f4089a292d.jpg",
      },
    ],
  },
];

const RUNWAY_COLLECTIONS = [
  {
    num: "01",
    title: "Men's Tailoring",
    subtitle: "Structured blazers, crisp shirts & pleated trousers",
    category: "men",
    countTag: "Suits & Shirts",
    img: "https://i.pinimg.com/1200x/ec/e4/5e/ece45e9f25f857e4ceacad8257bd92ea.jpg",
  },
  {
    num: "02",
    title: "Women's Workwear",
    subtitle: "Sculpted coats, fluid blouses & boardroom sets",
    category: "women",
    countTag: "Blazers & Sets",
    img: "https://ricidress.com/cdn/shop/files/41718fde91fad6f7d1921f3b41a3d182_900x.jpg?v=1728635462",
  },
  {
    num: "03",
    title: "Formal Footwear",
    subtitle: "Polished oxfords, monk straps & classic loafers",
    category: "shoe",
    countTag: "Leather Craft",
    img: "https://i.pinimg.com/736x/89/c7/bd/89c7bd177b96785bde44d1f4089a292d.jpg",
  },
  {
    num: "04",
    title: "Executive Bags",
    subtitle: "Padded laptop briefcases & commuter totes",
    category: "bags",
    countTag: "Work Carry",
    img: "https://i.pinimg.com/1200x/03/a0/18/03a018ebc23abf2858a6797e3e61ae9d.jpg",
  },
  {
    num: "05",
    title: "Fine Accessories",
    subtitle: "Minimalist watches, silk ties & leather belts",
    category: "accessories",
    countTag: "Finishing Detail",
    img: "https://i.pinimg.com/736x/2e/6c/52/2e6c526cbff9fac17abb202ac8d7bd25.jpg",
  },
  {
    num: "06",
    title: "Resume Portfolios",
    subtitle: "Padfolios & structured interview folders",
    category: "files",
    countTag: "Prep Gear",
    img: "https://i.pinimg.com/736x/fa/63/f7/fa63f78c7b9b893b1a2979837d63946d.jpg",
  },
];

const PRODUCT_TABS = [
  { key: "all", label: "All Essentials" },
  { key: "men", label: "Men" },
  { key: "women", label: "Women" },
  { key: "accessories", label: "Accessories" },
  { key: "shoe", label: "Shoes" },
  { key: "bags", label: "Bags" },
  { key: "files", label: "Files" },
];

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1];

export default function ShoppingHome() {
  const { cart, addToCart } = useCart();
  const { wishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();

  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [deckFrontIdx, setDeckFrontIdx] = useState(0);
  const [runwayIdx, setRunwayIdx] = useState(0);
  const [kitOffsets, setKitOffsets] = useState({ apparel: 0, footwear: 0, carry: 0 });
  const [quickPeekItem, setQuickPeekItem] = useState(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [activeProductTab, setActiveProductTab] = useState("all");
  const [shoppingProfile, setShoppingProfile] = useState(() => readCachedShoppingProfile());

  const searchInputRef = useRef(null);
  const catalogRef = useRef(null);
  const kitRef = useRef(null);

  useEffect(() => {
    let active = true;
    fetchAndSyncShoppingProfile().then((p) => {
      if (active && p) setShoppingProfile(p);
    });
    const handleSync = () => setShoppingProfile(readCachedShoppingProfile());
    window.addEventListener("pv-shopping-profile-updated", handleSync);
    return () => {
      active = false;
      window.removeEventListener("pv-shopping-profile-updated", handleSync);
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoadingProducts(true);
    getProductsAPI()
      .then((res) => {
        if (active && res?.status === 200 && Array.isArray(res.data)) {
          setProducts(res.data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingProducts(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setDeckFrontIdx(0);
  }, [scenarioIdx]);

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const match = RUNWAY_COLLECTIONS.find(
      (c) =>
        c.category.toLowerCase() === searchQuery.toLowerCase() ||
        c.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
    if (match) {
      navigate(`/category/${match.category}`);
      setSearchOpen(false);
      setSearchQuery("");
    } else {
      catalogRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  // Live Interview Kit Builder pools
  const kitPools = useMemo(() => {
    const byCat = (cats) =>
      products.filter((p) => cats.includes(String(p.category || "").toLowerCase()));
    const apparelPool = byCat(["men", "women"]);
    const footwearPool = byCat(["shoe", "shoes"]);
    const carryPool = byCat(["bags", "accessories", "files"]);
    return {
      apparel: apparelPool.length ? apparelPool : products,
      footwear: footwearPool.length ? footwearPool : products.slice(1).length ? products.slice(1) : products,
      carry: carryPool.length ? carryPool : products.slice(2).length ? products.slice(2) : products,
    };
  }, [products]);

  const selectedKit = useMemo(() => {
    const pick = (arr, offset) => (arr.length ? arr[offset % arr.length] : null);
    const apparel = pick(kitPools.apparel, kitOffsets.apparel);
    const footwear = pick(kitPools.footwear, kitOffsets.footwear);
    const carry = pick(kitPools.carry, kitOffsets.carry);
    const items = [
      { key: "apparel", slotLabel: "01 · Primary Outfit", item: apparel, poolLen: kitPools.apparel.length },
      { key: "footwear", slotLabel: "02 · Footwear Pair", item: footwear, poolLen: kitPools.footwear.length },
      { key: "carry", slotLabel: "03 · Carry & Detail", item: carry, poolLen: kitPools.carry.length },
    ];
    const totalPrice = items.reduce((acc, s) => {
      if (!s.item) return acc;
      const net = s.item.discount
        ? Math.round(s.item.price - (s.item.price * s.item.discount) / 100)
        : s.item.price;
      return acc + (Number(net) || 0);
    }, 0);
    return { items, totalPrice };
  }, [kitPools, kitOffsets]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        const matchesTab =
          activeProductTab === "all" ||
          String(p.category || "").toLowerCase() === activeProductTab;
        const matchesQuery =
          !q ||
          String(p.name || "").toLowerCase().includes(q) ||
          String(p.category || "").toLowerCase().includes(q);
        return matchesTab && matchesQuery;
      })
      .slice(0, 8);
  }, [products, activeProductTab, searchQuery]);

  const {
    visibleItems: visibleProducts,
    hasMore: hasMoreProds,
    isExpandedAll: isAllProdsVisible,
    remainingCount: remainingProdsCount,
    showMore: showMoreProds,
    showLess: showLessProds,
  } = useMobileVisibleItems(filteredProducts, 4, 4);

  const activeScenario = STUDIO_SCENARIOS[scenarioIdx];
  const activeRunway = RUNWAY_COLLECTIONS[runwayIdx];

  const cycleDeck = () => {
    setDeckFrontIdx((prev) => (prev + 1) % activeScenario.deck.length);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col overflow-x-hidden">
        {/* STICKY ATELIER NAVBAR */}
        <header className="bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E4DEC9] sticky top-0 z-50 shadow-2xs w-full">
          <div className="w-full px-3.5 sm:px-8 lg:px-12 h-15 sm:h-16 flex items-center justify-between gap-2 sm:gap-4">
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() =>
                  navigateBack(navigate, "/main", {
                    allowAnyPrevious: true,
                    excludePrefixes: [
                      "/Dashboard",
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
                <ArrowLeft size={16} />
              </motion.button>
              <Link to="/shopping" className="focus:outline-none truncate">
                <BrandLogo
                  size={30}
                  label="PrepVault"
                  textClassName="text-lg sm:text-2xl font-bold tracking-tight text-gray-900"
                  accentClassName="text-[#7A1C24]"
                />
              </Link>
            </div>

            <nav className="hidden lg:flex gap-7 text-sm font-medium text-gray-600">
              <Link to="/category/men" className="hover:text-[#7A1C24] transition-colors">
                Men
              </Link>
              <Link to="/category/women" className="hover:text-[#7A1C24] transition-colors">
                Women
              </Link>
              <Link to="/category/accessories" className="hover:text-[#7A1C24] transition-colors">
                Accessories
              </Link>
              <Link to="/category/shoe" className="hover:text-[#7A1C24] transition-colors">
                Shoes
              </Link>
              <Link to="/category/bags" className="hover:text-[#7A1C24] transition-colors">
                Bags
              </Link>
              <Link
                to="/newarrival"
                className="text-[#7A1C24] font-semibold hover:text-[#5E1319] transition-colors"
              >
                New Arrivals
              </Link>
            </nav>

            <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
              <AnimatePresence>
                {searchOpen && (
                  <motion.form
                    initial={{ opacity: 0, width: 0 }}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                    onSubmit={handleSearchSubmit}
                    className="hidden sm:block overflow-hidden"
                  >
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search attire or gear..."
                      className="w-44 md:w-56 bg-gray-50 border border-[#E4DEC9] rounded-lg px-3 py-1.5 text-sm outline-none focus:border-[#7A1C24] focus:bg-[#FFFDF9] transition-all"
                    />
                  </motion.form>
                )}
              </AnimatePresence>

              <motion.button
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  setSearchOpen((prev) => !prev);
                  if (searchOpen) setSearchQuery("");
                }}
                aria-label={searchOpen ? "Close search" : "Open search"}
                className="p-2 rounded-full text-gray-600 hover:text-[#7A1C24] hover:bg-[#F8ECEE] transition-colors"
              >
                {searchOpen ? <X size={18} /> : <Search size={18} />}
              </motion.button>

              <Link
                to="/wishlist"
                aria-label="Wishlist"
                className="relative p-2 rounded-full text-gray-600 hover:text-[#7A1C24] hover:bg-[#F8ECEE] transition-colors"
              >
                <Heart size={18} />
                {wishlist?.length > 0 && (
                  <motion.span
                    key={wishlist.length}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 20 }}
                    className="absolute -top-0.5 -right-0.5 bg-[#7A1C24] text-white text-[10px] font-bold min-w-4.5 h-4.5 px-1 rounded-full flex items-center justify-center"
                  >
                    {wishlist.length}
                  </motion.span>
                )}
              </Link>

              <Link
                to="/cart"
                aria-label="Cart"
                className="relative p-2 rounded-full text-gray-600 hover:text-[#7A1C24] hover:bg-[#F8ECEE] transition-colors"
              >
                <ShoppingBag size={18} />
                {cart?.length > 0 && (
                  <motion.span
                    key={cart.length}
                    initial={{ scale: 0.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 500, damping: 20 }}
                    className="absolute -top-0.5 -right-0.5 bg-[#7A1C24] text-white text-[10px] font-bold min-w-4.5 h-4.5 px-1 rounded-full flex items-center justify-center"
                  >
                    {cart.length}
                  </motion.span>
                )}
              </Link>

              <Link
                to="/shopping-profile"
                aria-label="Shopping Profile"
                title="Shopping Profile & Saved Address"
                className="relative p-2 rounded-full text-gray-600 hover:text-[#7A1C24] hover:bg-[#F8ECEE] transition-colors"
              >
                <MapPin size={18} />
                {!hasSavedAddress(shoppingProfile) && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#C89B3C]" />
                )}
              </Link>
            </div>
          </div>

          <AnimatePresence>
            {searchOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
                className="sm:hidden overflow-hidden px-4 pb-3"
              >
                <form onSubmit={handleSearchSubmit}>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search attire, shoes, bags..."
                    className="w-full bg-gray-50 border border-[#E4DEC9] rounded-xl px-3.5 py-2.5 text-sm outline-none focus:border-[#7A1C24]"
                  />
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* SAVED DELIVERY PROFILE BAR */}
        <div className="bg-[#EFE9DC]/70 border-b border-[#E4DEC9] px-3.5 sm:px-8 lg:px-12 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-[#1F1618] min-w-0">
              <MapPin size={14} className="text-[#7A1C24] shrink-0" />
              {hasSavedAddress(shoppingProfile) ? (
                <p className="truncate">
                  <span className="font-bold text-[#7A1C24] mr-1.5">
                    {shoppingProfile.addressLabel || "Home"}:
                  </span>
                  <span className="font-medium text-[#1F1618]">
                    {shoppingProfile.name} · {shoppingProfile.address}, {shoppingProfile.city}{" "}
                    {shoppingProfile.zip}
                  </span>
                </p>
              ) : (
                <p className="text-[#5C4F51] truncate">
                  Save your <span className="font-semibold text-[#1F1618]">Shopping Profile</span>{" "}
                  to auto-fill checkout shipping details.
                </p>
              )}
            </div>
            <Link
              to="/shopping-profile"
              className="inline-flex items-center gap-1 font-bold text-[#7A1C24] hover:text-[#5E1319] shrink-0"
            >
              <span>{hasSavedAddress(shoppingProfile) ? "Edit Address" : "Add Profile"}</span>
              <ArrowRight size={12} />
            </Link>
          </div>
        </div>

        {/* SECTION 1: UNIQUE INTERVIEW WARDROBE STUDIO + INTERACTIVE CARD DECK */}
        <section className="relative bg-[#FFFDF9] border-b border-[#E4DEC9] overflow-hidden">
          {/* Subtle architectural dot backdrop */}
          <div
            className="pointer-events-none absolute inset-0 opacity-35"
            style={{
              backgroundImage: "radial-gradient(#cbd5e1 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <div className="pointer-events-none absolute -top-32 right-0 w-96 h-96 rounded-full bg-[#EFE9DC] blur-3xl" />

          <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 py-7 sm:py-11">
            {/* Top Scenario Selector Bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E4DEC9]/80">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#7A1C24]">
                <Layers size={14} />
                <span>PrepVault Atelier · Dress-Code Studio</span>
              </div>

              <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 no-scrollbar">
                {STUDIO_SCENARIOS.map((sc, idx) => {
                  const active = idx === scenarioIdx;
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => setScenarioIdx(idx)}
                      className={`relative px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors border ${
                        active
                          ? "text-white border-slate-900"
                          : "bg-[#F5F2EB] text-gray-600 border-[#E4DEC9] hover:border-[#D4B16A] hover:text-[#7A1C24]"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="studioScenarioPill"
                          transition={{ type: "spring", stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-[#2C2023]"
                        />
                      )}
                      <span className="relative z-10 flex items-center gap-1.5">
                        <span className={active ? "text-[#E4B85A]" : "text-gray-400"}>{sc.code}</span>
                        <span>{sc.tab}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Studio Stage: Left Spec + Right Swipeable Stacked Lookbook Deck */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-7 sm:pt-10">
              {/* Right on desktop / Top on mobile: Interactive Stacked Lookbook Card Deck */}
              <div className="lg:col-span-6 lg:order-2 flex flex-col items-center">
                <div className="relative w-full max-w-[330px] sm:max-w-[390px] h-[350px] sm:h-[430px] select-none">
                  {activeScenario.deck.map((card, i) => {
                    const pos =
                      (i - deckFrontIdx + activeScenario.deck.length) %
                      activeScenario.deck.length;
                    const isFront = pos === 0;

                    const stackStyles = [
                      { x: 0, y: 0, rotate: 0, scale: 1, zIndex: 30, opacity: 1 },
                      { x: 22, y: 12, rotate: 5, scale: 0.94, zIndex: 20, opacity: 0.9 },
                      { x: -18, y: 20, rotate: -5, scale: 0.88, zIndex: 10, opacity: 0.72 },
                    ][pos] || { x: 0, y: 0, rotate: 0, scale: 0.85, zIndex: 5, opacity: 0.5 };

                    return (
                      <motion.div
                        key={`${activeScenario.id}-${card.title}`}
                        style={{ zIndex: stackStyles.zIndex }}
                        initial={{ opacity: 0, scale: 0.9, y: 24 }}
                        animate={{
                          x: stackStyles.x,
                          y: stackStyles.y,
                          rotate: stackStyles.rotate,
                          scale: stackStyles.scale,
                          opacity: stackStyles.opacity,
                        }}
                        transition={{ type: "spring", stiffness: 280, damping: 24 }}
                        drag={isFront ? "x" : false}
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.35}
                        onDragEnd={(_, info) => {
                          if (Math.abs(info.offset.x) > 55) cycleDeck();
                        }}
                        whileHover={isFront ? { y: -4 } : { scale: stackStyles.scale + 0.02 }}
                        onClick={() => {
                          if (!isFront) setDeckFrontIdx(i);
                        }}
                        className={`absolute inset-0 rounded-3xl overflow-hidden border-2 border-white shadow-xl bg-[#2C2023] ${
                          isFront ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
                        }`}
                      >
                        <img
                          src={card.img}
                          alt={card.title}
                          draggable={false}
                          className="w-full h-full object-cover object-top"
                        />
                        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1F1618]/90 via-[#1F1618]/40 to-transparent" />
                        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
                          <div className="min-w-0">
                            <span className="inline-block text-[10px] font-semibold uppercase tracking-wider text-[#E4B85A] mb-0.5">
                              {card.tag}
                            </span>
                            <p className="text-sm sm:text-base font-semibold truncate">{card.title}</p>
                          </div>
                          {isFront && (
                            <motion.button
                              type="button"
                              whileHover={{ rotate: 180 }}
                              whileTap={{ scale: 0.9 }}
                              transition={{ duration: 0.35 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                cycleDeck();
                              }}
                              aria-label="Next look card"
                              className="w-9 h-9 rounded-full bg-white/20 hover:bg-[#7A1C24] backdrop-blur-md border border-white/25 text-white flex items-center justify-center shrink-0 transition-colors"
                            >
                              <Shuffle size={15} />
                            </motion.button>
                          )}
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 mt-6">
                  {activeScenario.deck.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Card ${i + 1}`}
                      onClick={() => setDeckFrontIdx(i)}
                      className={`h-1.5 rounded-full transition-all ${
                        i === deckFrontIdx ? "w-7 bg-[#7A1C24]" : "w-2 bg-gray-300 hover:bg-[#C89B3C]"
                      }`}
                    />
                  ))}
                  <span className="text-[11px] font-medium text-gray-500 ml-1">
                    Swipe or tap cards
                  </span>
                </div>
              </div>

              {/* Left on desktop / Bottom on mobile: Scenario Editorial Brief */}
              <div className="lg:col-span-6 lg:order-1">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeScenario.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -14 }}
                    transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
                    className="space-y-5"
                  >
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-[11px] font-semibold uppercase tracking-wider">
                      <Sparkles size={12} />
                      {activeScenario.eyebrow}
                    </span>

                    <h1 className="text-3xl sm:text-5xl xl:text-6xl font-bold tracking-tight text-gray-900 leading-[1.08]">
                      {activeScenario.title}{" "}
                      <span className="text-[#7A1C24] block sm:inline">{activeScenario.highlight}</span>
                    </h1>

                    <p className="text-sm sm:text-base text-gray-600 max-w-xl leading-relaxed">
                      {activeScenario.desc}
                    </p>

                    {/* Studio Spec Badges */}
                    <div className="flex flex-wrap gap-2.5 text-xs">
                      <div className="px-3 py-1.5 rounded-lg bg-[#F5F2EB] border border-[#E4DEC9] text-gray-700">
                        <span className="text-gray-400 mr-1.5">Tone:</span>
                        <span className="font-semibold">{activeScenario.palette}</span>
                      </div>
                      <div className="px-3 py-1.5 rounded-lg bg-[#F5F2EB] border border-[#E4DEC9] text-gray-700">
                        <span className="text-gray-400 mr-1.5">Code:</span>
                        <span className="font-semibold">{activeScenario.dressCode}</span>
                      </div>
                    </div>

                    {/* 3-Piece Look Checklist */}
                    <div className="bg-[#F5F2EB] border border-[#E4DEC9] rounded-2xl p-3.5 sm:p-4 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                        Complete This Dress Code
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {activeScenario.lookPieces.map((piece) => (
                          <Link
                            key={piece.step}
                            to={piece.to}
                            className="group flex items-center justify-between gap-2 bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-xl px-3 py-2 text-xs font-medium text-gray-800 hover:text-[#7A1C24] transition-colors"
                          >
                            <span className="truncate">
                              <span className="text-[#7A1C24] font-bold mr-1.5">{piece.step}</span>
                              {piece.label}
                            </span>
                            <ArrowRight
                              size={12}
                              className="shrink-0 text-gray-400 group-hover:text-[#7A1C24] group-hover:translate-x-0.5 transition-transform"
                            />
                          </Link>
                        ))}
                      </div>
                    </div>

                    {/* Action Row */}
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
                        <Link
                          to={activeScenario.ctaTo}
                          className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-sm font-semibold shadow-sm transition-colors"
                        >
                          <ShoppingBag size={16} />
                          {activeScenario.ctaLabel}
                        </Link>
                      </motion.div>

                      <motion.button
                        type="button"
                        whileHover={{ y: -2 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => kitRef.current?.scrollIntoView({ behavior: "smooth" })}
                        className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] text-gray-800 hover:text-[#7A1C24] text-sm font-semibold transition-colors"
                      >
                        <Shuffle size={15} />
                        Build Custom Kit
                      </motion.button>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 2: THE 60-SECOND INTERVIEW KIT BUILDER (LIVE OUTFIT CONFIGURATOR) */}
        <section ref={kitRef} className="w-full px-3.5 sm:px-8 lg:px-12 py-9 sm:py-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="bg-[#1F1618] text-white rounded-3xl p-5 sm:p-8 lg:p-10 border border-[#3D2D31] shadow-lg relative overflow-hidden"
          >
            <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#7A1C24]/12 blur-3xl" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-7">
              <div>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest text-[#E4B85A]">
                  <CheckCircle2 size={13} />
                  Interactive Outfit Configurator
                </span>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mt-1">
                  Your 60-Second <span className="text-[#E4B85A]">Interview Kit</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
                  Shuffle live store pieces across outfit, footwear, and carry until the pairing fits your style.
                </p>
              </div>

              {!loadingProducts && selectedKit.totalPrice > 0 && (
                <div className="flex flex-wrap items-center gap-3 bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-wider text-slate-400">
                      Combined 3-Piece Total
                    </p>
                    <p className="text-xl font-bold text-white tabular-nums">
                      ₹{selectedKit.totalPrice.toLocaleString("en-IN")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setKitOffsets((prev) => ({
                        apparel: prev.apparel + 1,
                        footwear: prev.footwear + 1,
                        carry: prev.carry + 1,
                      }))
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#94242E] text-white text-xs font-semibold transition-colors"
                  >
                    <Shuffle size={13} />
                    Remix All
                  </button>
                </div>
              )}
            </div>

            {loadingProducts ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="animate-pulse h-44 rounded-2xl bg-white/5 border border-white/10" />
                ))}
              </div>
            ) : selectedKit.items.every((s) => !s.item) ? (
              <div className="text-center py-10 text-slate-400 text-sm border border-white/10 rounded-2xl">
                Store items will appear here once products are added.
              </div>
            ) : (
              <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                {selectedKit.items.map(({ key, slotLabel, item, poolLen }) => {
                  if (!item) return null;
                  const netPrice = item.discount
                    ? Math.round(item.price - (item.price * item.discount) / 100)
                    : item.price;

                  return (
                    <div
                      key={key}
                      className="bg-white/5 border border-white/10 hover:border-[#C89B3C]/60 rounded-2xl p-4 flex flex-col justify-between gap-4 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#E4B85A]">
                          {slotLabel}
                        </span>
                        {poolLen > 1 && (
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.9, rotate: 90 }}
                            onClick={() =>
                              setKitOffsets((prev) => ({ ...prev, [key]: prev[key] + 1 }))
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-medium text-slate-200 transition-colors"
                          >
                            <Shuffle size={11} />
                            Swap
                          </motion.button>
                        )}
                      </div>

                      <AnimatePresence mode="wait">
                        <motion.div
                          key={item._id}
                          initial={{ opacity: 0, x: 18 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -18 }}
                          transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
                          className="flex items-center gap-3.5"
                        >
                          <Link
                            to={`/product/${item._id}`}
                            state={{ from: "/shopping" }}
                            className="w-20 h-20 rounded-xl overflow-hidden bg-[#2C2023] shrink-0 border border-white/10"
                          >
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                            />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <p className="text-[10px] uppercase tracking-wider text-slate-400">
                              {item.category || "Essential"}
                            </p>
                            <Link to={`/product/${item._id}`} state={{ from: "/shopping" }}>
                              <h3 className="text-sm font-semibold text-white hover:text-[#E4B85A] transition-colors line-clamp-1">
                                {item.name}
                              </h3>
                            </Link>
                            <p className="text-sm font-bold text-[#E4B85A] mt-1">₹{netPrice}</p>
                          </div>
                        </motion.div>
                      </AnimatePresence>

                      <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.95 }}
                          onClick={() => addToCart(item)}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#94242E] text-white text-xs font-semibold transition-colors"
                        >
                          <ShoppingBag size={13} />
                          Add Piece
                        </motion.button>
                        <button
                          type="button"
                          onClick={() => setQuickPeekItem(item)}
                          aria-label={`Quick peek ${item.name}`}
                          className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 transition-colors"
                        >
                          <Eye size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </motion.div>
        </section>

        {/* SECTION 3: ARCHITECTURAL RUNWAY DEPARTMENT INDEX + LIVE PREVIEW */}
        <section className="w-full px-3.5 sm:px-8 lg:px-12 pb-12">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7A1C24] mb-1">
                Curated Index
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
                Shop by <span className="text-[#7A1C24]">atelier runway</span>
              </h2>
            </div>
            <Link
              to="/newarrival"
              className="text-xs sm:text-sm font-semibold text-[#7A1C24] hover:underline inline-flex items-center gap-1 shrink-0"
            >
              New Arrivals <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
            {/* Numbered Index Rows */}
            <div className="lg:col-span-7 bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl divide-y divide-gray-100 overflow-hidden shadow-2xs">
              {RUNWAY_COLLECTIONS.map((col, idx) => {
                const isSelected = idx === runwayIdx;
                return (
                  <motion.div
                    key={col.category}
                    onMouseEnter={() => setRunwayIdx(idx)}
                    whileHover={{ x: 4 }}
                    transition={{ duration: 0.2 }}
                    className={`group flex items-center justify-between gap-4 p-4 sm:p-5 transition-colors ${
                      isSelected ? "bg-[#F8ECEE]/80" : "hover:bg-gray-50"
                    }`}
                  >
                    <Link
                      to={`/category/${col.category}`}
                      className="flex items-center gap-3.5 sm:gap-5 min-w-0 flex-1"
                    >
                      <span
                        className={`text-sm font-bold tabular-nums shrink-0 transition-colors ${
                          isSelected ? "text-[#7A1C24]" : "text-gray-300 group-hover:text-[#7A1C24]"
                        }`}
                      >
                        {col.num}
                      </span>

                      <img
                        src={col.img}
                        alt={col.title}
                        className="w-12 h-12 rounded-xl object-cover lg:hidden shrink-0 border border-[#E4DEC9]"
                      />

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h3
                            className={`text-base sm:text-lg font-semibold truncate transition-colors ${
                              isSelected ? "text-[#5E1319]" : "text-gray-900 group-hover:text-[#7A1C24]"
                            }`}
                          >
                            {col.title}
                          </h3>
                          <span className="hidden sm:inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                            {col.countTag}
                          </span>
                        </div>
                        <p className="text-xs text-gray-500 truncate mt-0.5">{col.subtitle}</p>
                      </div>
                    </Link>

                    <Link
                      to={`/category/${col.category}`}
                      aria-label={`Open ${col.title}`}
                      className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 transition-all ${
                        isSelected
                          ? "bg-[#7A1C24] text-white"
                          : "bg-gray-100 text-gray-600 group-hover:bg-[#7A1C24] group-hover:text-white"
                      }`}
                    >
                      <ArrowRight size={15} />
                    </Link>
                  </motion.div>
                );
              })}
            </div>

            {/* Desktop Live Runway Preview Frame */}
            <div className="hidden lg:block lg:col-span-5 sticky top-24">
              <Link
                to={`/category/${activeRunway.category}`}
                className="group relative block h-[430px] rounded-3xl overflow-hidden border border-[#E4DEC9] shadow-sm bg-[#2C2023]"
              >
                <AnimatePresence mode="wait">
                  <motion.img
                    key={activeRunway.img}
                    src={activeRunway.img}
                    alt={activeRunway.title}
                    initial={{ opacity: 0, scale: 1.08 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
                    className="absolute inset-0 w-full h-full object-cover object-top"
                  />
                </AnimatePresence>
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F1618]/90 via-[#1F1618]/20 to-transparent" />
                <div className="relative z-10 h-full p-7 flex flex-col justify-end text-white">
                  <span className="text-xs font-semibold uppercase tracking-widest text-[#E4B85A]">
                    Collection {activeRunway.num} · {activeRunway.countTag}
                  </span>
                  <h3 className="text-2xl font-bold mt-1">{activeRunway.title}</h3>
                  <p className="text-sm text-slate-200 mt-1">{activeRunway.subtitle}</p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E4B85A] group-hover:gap-2.5 transition-all">
                    Enter Collection <ArrowRight size={14} />
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </section>

        {/* SECTION 4: GALLERY LIVE CATALOG + QUICK PEEK MODAL */}
        <section
          ref={catalogRef}
          className="w-full px-3.5 sm:px-8 lg:px-12 py-10 sm:py-12 bg-[#FFFDF9] border-y border-[#E4DEC9]"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7A1C24] mb-1">
                Ready to Dispatch
              </p>
              <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
                Gallery <span className="text-[#7A1C24]">career essentials</span>
              </h2>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 no-scrollbar">
              {PRODUCT_TABS.map((tab) => {
                const isActive = activeProductTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveProductTab(tab.key)}
                    className={`relative px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-colors ${
                      isActive
                        ? "text-white border-[#7A1C24]"
                        : "bg-[#F5F2EB] text-gray-600 border-[#E4DEC9] hover:border-[#D4B16A] hover:text-[#7A1C24]"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="catalogTabPill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#7A1C24]"
                      />
                    )}
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {loadingProducts ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="animate-pulse rounded-2xl border border-[#E4DEC9] p-4 bg-[#F5F2EB]">
                  <div className="h-60 bg-gray-200 rounded-xl" />
                  <div className="h-4 w-3/4 bg-gray-200 rounded mt-4" />
                  <div className="h-4 w-1/3 bg-gray-200 rounded mt-2" />
                </div>
              ))}
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="text-center py-12 bg-[#F5F2EB] border border-[#E4DEC9] rounded-2xl text-gray-500 text-sm">
              No products available in this filter yet.
            </div>
          ) : (
            <>
              <motion.div
                layout
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
              >
                <AnimatePresence mode="popLayout">
                  {visibleProducts.map((item, idx) => {
                    const isWishlisted = wishlist?.some((w) => w._id === item._id);
                    const originalPrice = item.price;
                    const discountedPrice = item.discount
                      ? Math.round(originalPrice - (originalPrice * item.discount) / 100)
                      : originalPrice;

                    return (
                      <motion.div
                        key={item._id}
                        layout
                        initial={{ opacity: 0, y: 20, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{
                          duration: 0.4,
                          delay: Math.min(idx * 0.05, 0.25),
                          ease: EASE_OUT_EXPO,
                        }}
                        whileHover={{ y: -6 }}
                        className="group bg-[#F5F2EB] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-2xl overflow-hidden shadow-2xs hover:shadow-md transition-shadow flex flex-col"
                      >
                        <div className="relative h-64 overflow-hidden bg-gray-100 shrink-0">
                          <Link to={`/product/${item._id}`} state={{ from: "/shopping" }}>
                            <img
                              src={item.image}
                              alt={item.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </Link>

                          {item.discount > 0 && (
                            <span className="absolute top-3 left-3 bg-rose-600 text-white text-[10px] font-semibold px-2.5 py-1 rounded-full">
                              {item.discount}% Off
                            </span>
                          )}

                          <div className="absolute top-3 right-3 flex flex-col gap-2">
                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.8 }}
                              onClick={() => toggleWishlist(item)}
                              aria-label="Toggle wishlist"
                              className={`rounded-full p-2 shadow-sm transition-colors ${
                                isWishlisted
                                  ? "bg-[#7A1C24] text-white"
                                  : "bg-[#FFFDF9]/95 text-gray-700 hover:text-[#7A1C24]"
                              }`}
                            >
                              <Heart size={15} fill={isWishlisted ? "currentColor" : "none"} />
                            </motion.button>

                            <motion.button
                              type="button"
                              whileTap={{ scale: 0.85 }}
                              onClick={() => setQuickPeekItem(item)}
                              aria-label={`Quick peek ${item.name}`}
                              className="rounded-full p-2 bg-[#FFFDF9]/95 text-gray-700 hover:text-[#7A1C24] shadow-sm transition-colors"
                            >
                              <Eye size={15} />
                            </motion.button>
                          </div>

                          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#FFFDF9]/95 text-[11px] font-semibold text-gray-800 shadow-xs">
                            <Star size={11} className="text-amber-500 fill-amber-500" />
                            {item.rating || "4.6"}
                          </span>
                        </div>

                        <div className="p-4 bg-[#FFFDF9] flex-1 flex flex-col justify-between">
                          <div>
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7A1C24]">
                              {item.category || "Collection"}
                            </span>
                            <Link to={`/product/${item._id}`} state={{ from: "/shopping" }}>
                              <h3 className="text-sm sm:text-base font-semibold text-gray-900 group-hover:text-[#7A1C24] transition-colors line-clamp-1 mt-0.5">
                                {item.name}
                              </h3>
                            </Link>
                            {item.offers && (
                              <p className="text-xs text-emerald-700 font-medium mt-1 truncate">
                                {item.offers}
                              </p>
                            )}
                          </div>

                          <div className="mt-4 pt-3 border-t border-[#EFE9DC] flex items-center justify-between gap-2">
                            <div>
                              {item.discount > 0 ? (
                                <div className="flex items-baseline gap-2">
                                  <span className="font-bold text-lg text-gray-900">
                                    ₹{discountedPrice}
                                  </span>
                                  <span className="text-xs text-gray-400 line-through">
                                    ₹{originalPrice}
                                  </span>
                                </div>
                              ) : (
                                <p className="font-bold text-lg text-gray-900">₹{originalPrice}</p>
                              )}
                            </div>

                            <motion.button
                              type="button"
                              whileHover={{ scale: 1.04 }}
                              whileTap={{ scale: 0.94 }}
                              onClick={() => addToCart(item)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#7A1C24] hover:bg-[#5E1319] text-white text-xs font-semibold transition-colors"
                            >
                              <ShoppingBag size={13} />
                              Add
                            </motion.button>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
              </motion.div>

              <MobileListToggle
                hasMore={hasMoreProds}
                isExpandedAll={isAllProdsVisible}
                remainingCount={remainingProdsCount}
                onShowMore={showMoreProds}
                onShowLess={showLessProds}
                moreLabel="Show more products"
                lessLabel="Show fewer products"
              />
            </>
          )}
        </section>

        {/* SECTION 5: TRUST PERKS + DRESSING PLAYBOOK CTA */}
        <section className="w-full px-3.5 sm:px-8 lg:px-12 py-10 sm:py-12 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
            {[
              { icon: Award, title: "Interview Ready", desc: "Curated for corporate & campus panels" },
              { icon: Truck, title: "Fast Dispatch", desc: "Complimentary delivery above ₹999" },
              { icon: RotateCcw, title: "Easy Returns", desc: "Hassle-free 30-day size exchange" },
              { icon: ShieldCheck, title: "Secure Checkout", desc: "256-bit SSL encrypted payments" },
            ].map((perk, idx) => {
              const Icon = perk.icon;
              return (
                <motion.div
                  key={perk.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06, ease: EASE_OUT_EXPO }}
                  whileHover={{ y: -4 }}
                  className="bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#D4B16A] rounded-xl p-4 sm:p-5 flex items-start gap-3.5 shadow-2xs transition-colors"
                >
                  <div className="w-10 h-10 rounded-xl bg-[#F8ECEE] border border-[#EFE1E3] text-[#7A1C24] flex items-center justify-center shrink-0">
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{perk.title}</p>
                    <p className="text-xs text-gray-500 mt-0.5 leading-snug">{perk.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="relative overflow-hidden bg-gradient-to-r from-[#7A1C24] to-[#4A1116] rounded-2xl p-6 sm:p-8 text-white flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm"
          >
            <motion.div
              animate={{ scale: [1, 1.15, 1], opacity: [0.18, 0.3, 0.18] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/20 blur-2xl"
            />
            <div className="relative z-10">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#F3DFB1]">
                Complete Your Prep
              </p>
              <h3 className="text-xl sm:text-2xl font-bold mt-1">
                Need help matching colors &amp; dress codes to your target role?
              </h3>
              <p className="text-xs sm:text-sm text-[#FFFDF9]/90 mt-1">
                Read our Dressing &amp; Confidence playbook for panel-tested wardrobe pairings.
              </p>
            </div>
            <motion.div whileHover={{ y: -2, scale: 1.02 }} whileTap={{ scale: 0.97 }} className="relative z-10 shrink-0">
              <Link
                to="/tips"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFFDF9] text-[#5E1319] hover:bg-[#F8ECEE] text-sm font-semibold transition-colors shadow-xs"
              >
                Read Outfit Guide <ArrowRight size={15} />
              </Link>
            </motion.div>
          </motion.div>
        </section>

        {/* QUICK PEEK MODAL */}
        <AnimatePresence>
          {quickPeekItem && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setQuickPeekItem(null)}
              className="fixed inset-0 z-50 bg-[#1F1618]/60 backdrop-blur-xs flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.92, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: 16 }}
                transition={{ type: "spring", stiffness: 360, damping: 28 }}
                onClick={(e) => e.stopPropagation()}
                className="bg-[#FFFDF9] rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl border border-[#E4DEC9] grid grid-cols-1 sm:grid-cols-2"
              >
                <div className="h-64 sm:h-full min-h-[260px] bg-gray-100 relative">
                  <img
                    src={quickPeekItem.image}
                    alt={quickPeekItem.name}
                    className="w-full h-full object-cover"
                  />
                  {quickPeekItem.discount > 0 && (
                    <span className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                      {quickPeekItem.discount}% Off
                    </span>
                  )}
                </div>

                <div className="p-6 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7A1C24]">
                        {quickPeekItem.category || "Collection"}
                      </span>
                      <button
                        type="button"
                        onClick={() => setQuickPeekItem(null)}
                        aria-label="Close quick peek"
                        className="p-1.5 rounded-full text-gray-500 hover:bg-gray-100"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mt-1">{quickPeekItem.name}</h3>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-gray-700">
                        <Star size={12} className="text-amber-500 fill-amber-500" />
                        {quickPeekItem.rating || "4.6"}
                      </span>
                      {quickPeekItem.offers && (
                        <span className="text-xs font-medium text-emerald-700">
                          · {quickPeekItem.offers}
                        </span>
                      )}
                    </div>
                    {quickPeekItem.description && (
                      <p className="text-xs sm:text-sm text-gray-600 mt-3 line-clamp-3 leading-relaxed">
                        {quickPeekItem.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-4 border-t border-[#EFE9DC] space-y-3">
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-gray-900">
                        ₹
                        {quickPeekItem.discount
                          ? Math.round(
                              quickPeekItem.price -
                                (quickPeekItem.price * quickPeekItem.discount) / 100
                            )
                          : quickPeekItem.price}
                      </span>
                      {quickPeekItem.discount > 0 && (
                        <span className="text-sm text-gray-400 line-through">
                          ₹{quickPeekItem.price}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2.5">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          addToCart(quickPeekItem);
                          setQuickPeekItem(null);
                        }}
                        className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-sm font-semibold transition-colors"
                      >
                        <ShoppingBag size={15} />
                        Add to Cart
                      </motion.button>
                      <Link
                        to={`/product/${quickPeekItem._id}`}
                        state={{ from: "/shopping" }}
                        onClick={() => setQuickPeekItem(null)}
                        className="px-4 py-2.5 rounded-xl border border-[#E4DEC9] hover:border-[#C89B3C] text-sm font-semibold text-gray-700 hover:text-[#7A1C24] transition-colors"
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <Footer />
      </div>
    </MotionConfig>
  );
}
