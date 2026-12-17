import { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import toast, { Toaster, resolveValue } from "react-hot-toast";
import { AlertTriangle, Check, Loader2, Sparkles, X } from "lucide-react";
import Preloader from './components/Preloader';
import AdminPreloader from './modules/admin/components/AdminPreloader.jsx';
import { AdminLayout } from './modules/admin/components/AdminSidebar.jsx';
import { CartProvider } from './modules/user/pages/shopping/context/CartContext.jsx';
import { WishlistProvider } from "./modules/user/pages/shopping/context/WishlistContext.jsx";
import { HistoryTracker } from './utils/navigationHistory.js';

// Lazy-loaded pages for route-level code splitting
const Intro = lazy(() => import('./components/Intro.jsx'));
const Auth = lazy(() => import('./pages/Auth.jsx'));
const LoginCompany = lazy(() => import('./pages/LoginCompany'));
const UserHome = lazy(() => import('./modules/user/components/UserHome'));
const MainDashboard = lazy(() => import('./modules/user/components/MainDashboard'));
const Interviewprep = lazy(() => import('./modules/user/pages/Interviewprep.jsx'));
const AptitudeTest = lazy(() => import('./modules/user/pages/AptitudeTest.jsx'));
const Vidoes = lazy(() => import('./modules/user/pages/Vidoes.jsx'));
const Tips = lazy(() => import('./modules/user/pages/Tips.jsx'));
const MainInterview = lazy(() => import('./modules/user/pages/MainInterview.jsx'));
const VideoMain = lazy(() => import('./modules/user/pages/VideoMain.jsx'));
const Contact = lazy(() => import('./modules/user/components/Contact'));
const JobDetails = lazy(() => import('./modules/user/pages/JobDetails.jsx'));
const AdminDashboard = lazy(() => import('./modules/admin/components/AdminDashboard.jsx'));
const CompanyDashboard = lazy(() => import('./modules/company/components/CompanyDashboard.jsx'));

// Shopping imports
const ShoppingHome = lazy(() => import("./modules/user/pages/shopping/ShoppingHome.jsx"));
const CategoryPage = lazy(() => import("./modules/user/pages/shopping/CategoryPage.jsx"));
const ProductDetails = lazy(() => import("./modules/user/pages/shopping/ProductDetails.jsx"));
const Cart = lazy(() => import("./modules/user/pages/shopping/Cart.jsx"));
const Checkout = lazy(() => import("./modules/user/pages/shopping/Checkout.jsx"));
const OrderSuccess = lazy(() => import("./modules/user/pages/shopping/OrderSuccess.jsx"));
const MyOrders = lazy(() => import("./modules/user/pages/shopping/MyOrders.jsx"));
const Products = lazy(() => import("./modules/user/pages/shopping/Products.jsx"));
const PleaseLogin = lazy(() => import('./components/PleaseLogin.jsx'));
const Settings = lazy(() => import('./modules/user/components/Settings.jsx'));
const Managevideos = lazy(() => import('./modules/admin/pages/ManageVideos.jsx'));
const NewArrivals = lazy(() => import('./modules/user/pages/shopping/NewArrivals.jsx'));
const Shipping = lazy(() => import('./modules/user/pages/shopping/Shippung.jsx'));
const PaymentSuccess = lazy(() => import('./modules/user/pages/shopping/PaymentSuccess.jsx'));
const CompanyVacancies = lazy(() => import('./modules/user/pages/CompanyVacancies.jsx'));
const ApplyForm = lazy(() => import('./modules/user/pages/Applyform.jsx'));
const JobHome = lazy(() => import('./modules/user/pages/JobHome.jsx'));
const ApplySuccess = lazy(() => import('./modules/user/pages/ApplySuccess.jsx'));
const PaymentErorr = lazy(() => import('./modules/user/pages/shopping/PaymentErorr.jsx'));
const MyApplication = lazy(() => import('./modules/user/pages/MyApplication.jsx'));
const AdminUserDahsBoard = lazy(() => import('./modules/admin/components/AdminUserDahsboard.jsx'));
const WishlistPage = lazy(() => import('./modules/user/pages/shopping/WishlistPage.jsx'));
const ShoppingProfile = lazy(() => import('./modules/user/pages/shopping/ShoppingProfile.jsx'));
const RoleSelection = lazy(() => import('./components/RoleSelection.jsx'));
const CandidateProfile = lazy(() => import('./modules/company/pages/CandidateProfile.jsx'));
const UserJobs = lazy(() => import('./modules/user/pages/UserJobs.jsx'));
const UserSettings = lazy(() => import('./modules/user/pages/UserSetting.jsx'));
const AboutPage = lazy(() => import('./modules/user/components/About.jsx'));
const ManageProducts = lazy(() => import('./modules/admin/pages/ManageProducts.jsx'));
const ManageAptitudeQuestions = lazy(() => import('./modules/admin/pages/ManageAptitudeQuestions.jsx'));
const ManageVacancies = lazy(() => import('./modules/admin/pages/ManageVacancies.jsx'));
const ManageCompanies = lazy(() => import('./modules/admin/pages/ManageCompanies.jsx'));
const NewArrivalDetails = lazy(() => import('./modules/user/pages/shopping/NewArrivalDetails.jsx'));
const Notifications = lazy(() => import('./modules/user/pages/Notifications.jsx'));

const RouteFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#F5F2EB]">
    <div className="w-10 h-10 rounded-full border-4 border-[#E4DEC9] border-t-[#7A1C24] animate-spin" />
  </div>
);

const TOAST_VARIANTS = {
  success: {
    label: "Confirmed",
    stripe: "bg-[#C89B3C]",
    iconBox: "bg-[#C89B3C]/15 border-[#C89B3C]/40 text-[#E4B85A]",
    bar: "bg-[#C89B3C]",
    Icon: Check,
  },
  error: {
    label: "Attention",
    stripe: "bg-[#9E2A35]",
    iconBox: "bg-[#7A1C24]/35 border-[#D9A7AE]/35 text-[#FDA4AF]",
    bar: "bg-[#E11D48]",
    Icon: AlertTriangle,
  },
  loading: {
    label: "Working",
    stripe: "bg-[#C89B3C]",
    iconBox: "bg-[#C89B3C]/15 border-[#C89B3C]/35 text-[#E4B85A]",
    bar: "bg-[#C89B3C]",
    Icon: Loader2,
  },
  blank: {
    label: "PrepVault",
    stripe: "bg-[#C89B3C]",
    iconBox: "bg-white/10 border-white/15 text-[#E4B85A]",
    bar: "bg-[#C89B3C]",
    Icon: Sparkles,
  },
};

function App() {
  const [loading, setLoading] = useState(() => !sessionStorage.getItem("appBooted"));
  const [adminLoading, setAdminLoading] = useState(true);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => {
      sessionStorage.setItem("appBooted", "1");
      setLoading(false);
    }, 800);
    return () => clearTimeout(timer);
  }, [loading]);

  useEffect(() => {
    const timer = setTimeout(() => setAdminLoading(false), 800);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Toaster
        position="top-right"
        gutter={10}
        containerStyle={{ top: 18, right: 16 }}
        toastOptions={{ duration: 2400 }}
      >
        {(t) => {
          const variant = TOAST_VARIANTS[t.type] || TOAST_VARIANTS.blank;
          const Icon = variant.Icon;
          const durationMs = t.duration || 2400;

          return (
            <div
              className={`pointer-events-auto relative w-[calc(100vw-32px)] sm:w-[356px] max-w-sm bg-[#1F1618]/95 backdrop-blur-md text-[#FFFDF9] border border-[#3D2D31] rounded-2xl shadow-[0_14px_38px_rgba(31,22,24,0.32)] overflow-hidden transition-all duration-200 ${
                t.visible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 -translate-y-2 scale-95"
              }`}
            >
              <div className="flex items-stretch">
                <div className={`w-1 shrink-0 ${variant.stripe}`} />

                <div className="flex-1 px-3.5 py-3 flex items-center gap-3 min-w-0">
                  <div
                    className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${variant.iconBox}`}
                  >
                    <Icon
                      size={15}
                      strokeWidth={2.4}
                      className={t.type === "loading" ? "animate-spin" : ""}
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-widest text-[#D4C8BA] leading-none mb-1">
                      {variant.label}
                    </p>
                    <div className="text-xs sm:text-[13px] font-medium text-[#FFFDF9] leading-snug break-words">
                      {resolveValue(t.message, t)}
                    </div>
                  </div>

                  {t.type !== "loading" && (
                    <button
                      type="button"
                      onClick={() => toast.dismiss(t.id)}
                      aria-label="Dismiss notification"
                      className="p-1.5 rounded-lg text-[#D4C8BA] hover:text-[#FFFDF9] hover:bg-white/10 transition-colors shrink-0"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              {t.type !== "loading" && (
                <div className="h-[2px] w-full bg-white/10 overflow-hidden">
                  <div
                    className={`h-full w-full origin-left ${variant.bar}`}
                    style={{
                      animation: `pvToastProgress ${durationMs}ms linear forwards`,
                    }}
                  />
                </div>
              )}
            </div>
          );
        }}
      </Toaster>

      <WishlistProvider>
        <CartProvider>
          <HistoryTracker />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* General Routes */}
              <Route path='/' element={loading ? <Preloader /> : <Intro />} />
              <Route path='/intro' element={<Intro />} />
              <Route path='/plslogn' element={<PleaseLogin />} />
              <Route path='/role' element={<RoleSelection />} />
              <Route path="/auth" element={<Auth />} />
              <Route path='/logincompany' element={<LoginCompany />} />
              <Route path='/home' element={<UserHome />} />
              <Route path='/main' element={<MainDashboard />} />

              <Route path="/inter" element={<Interviewprep />} />
              <Route path="/aptitude" element={<AptitudeTest />} />
              <Route path="/videos" element={<Vidoes />} />
              <Route path="/tips" element={<Tips />} />
              <Route path="/maininter" element={<MainInterview />} />
              <Route path="/mainvdo" element={<VideoMain />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/about" element={<AboutPage />} />

              <Route path='/companyDash' element={<CompanyDashboard />} />
              <Route path='/adminpre' element={adminLoading ? <AdminPreloader /> : <AdminLayout><AdminDashboard /></AdminLayout>} />
              <Route element={<AdminLayout />}>
                <Route path='/adminDash' element={<AdminDashboard />} />
                <Route path='/settings' element={<Settings />} />
                <Route path='/managevdo' element={<Managevideos />} />
                <Route path='/userslist' element={<AdminUserDahsBoard />} />
                <Route path='/manageprdct' element={<ManageProducts />} />
                <Route path='/manage-aptitude' element={<ManageAptitudeQuestions />} />
                <Route path='/manage-jobs' element={<ManageVacancies />} />
                <Route path='/manage-companies' element={<ManageCompanies />} />
              </Route>
              <Route path='/notifications' element={<Notifications />} />

              {/* Shopping Routes */}
              <Route path="/Dashboard" element={<Navigate to="/shopping" replace />} />
              <Route path="/shopping" element={<ShoppingHome />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="payment-success" element={<PaymentSuccess />} />
              <Route path="payment-error" element={<PaymentErorr />} />
              <Route path="payment-cancel" element={<PaymentErorr />} />
              <Route path="/orders" element={<MyOrders />} />
              <Route path="/newarrival" element={<NewArrivals />} />
              <Route path="/newarrival/:id" element={<NewArrivalDetails />} />
              <Route path="/shipping" element={<Shipping />} />
              <Route path="/shopping-profile" element={<ShoppingProfile />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/products/:category" element={<Products />} />
              <Route path="/category/:type" element={<CategoryPage />} />

              {/* Company / Jobs */}
              <Route path="/jobhome" element={<JobHome />} />
              <Route path="/Usersettings" element={<UserSettings />} />
              <Route path="/userJobs" element={<UserJobs />} />
              <Route path="/jobs" element={<CompanyVacancies />} />
              <Route path="/jobdetails/:id" element={<JobDetails />} />
              <Route path="/apply/:jobId" element={<ApplyForm />} />
              <Route path="/my-application" element={<MyApplication />} />
              <Route path="/apply/success" element={<ApplySuccess />} />
              <Route path="/product/:id" element={<ProductDetails />} />
              <Route path="/candidate-profile/:id" element={<CandidateProfile />} />
            </Routes>
          </Suspense>
        </CartProvider>
      </WishlistProvider>
    </>
  );
}

export default App;
