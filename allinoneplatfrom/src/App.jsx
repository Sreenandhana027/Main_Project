import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import './App.css';
import { Toaster } from "react-hot-toast";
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
const Dashboard = lazy(() => import("./modules/user/pages/shopping/Dashboard.jsx"));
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
  <div className="min-h-screen flex items-center justify-center bg-slate-50">
    <div className="w-10 h-10 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin" />
  </div>
);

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
        toastOptions={{
          duration: 2000,
          style: {
            background: "#111",
            color: "#fff",
            borderRadius: "12px",
          },
        }}
      />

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
              <Route path="/Dashboard" element={<Dashboard />} />
              <Route path="/shopping" element={<ShoppingHome />} />
              <Route path="/cart" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="payment-success" element={<PaymentSuccess />} />
              <Route path="payment-error" element={<PaymentErorr />} />
              <Route path="/orders" element={<MyOrders />} />
              <Route path="/newarrival" element={<NewArrivals />} />
              <Route path="/newarrival/:id" element={<NewArrivalDetails />} />
              <Route path="/shipping" element={<Shipping />} />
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
