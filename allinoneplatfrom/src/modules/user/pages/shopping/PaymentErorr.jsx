import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, ArrowLeft, RefreshCw, ShoppingBag } from "lucide-react";
import BrandLogo from "../../../../components/BrandLogo";
import Footer from "../../../../components/Footer";
import { navigateBack } from "../../../../utils/navigationHistory";

function PaymentErorr() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      <header className="bg-[#FFFDF9] border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigateBack(navigate, "/shopping")}
            aria-label="Go back"
            className="p-2 rounded-xl border border-[#E4DEC9] text-gray-700 hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors"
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
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12 sm:py-16">
        <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl shadow-sm p-7 sm:p-10 text-center max-w-lg w-full">
          <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
            <AlertCircle size={32} />
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
            Payment Failed
          </h1>

          <p className="text-sm text-gray-600 mb-5 leading-relaxed">
            Your card or payment session could not be completed. No order was placed and your cart items are still saved.
          </p>

          <div className="bg-gray-50 border border-[#E4DEC9] rounded-xl p-4 text-left text-xs text-gray-600 space-y-1.5 mb-7">
            <p className="font-semibold text-gray-800">Quick checks before retrying:</p>
            <p>• Verify your card expiry, CVV, or UPI authorization</p>
            <p>• Make sure international/online transactions are enabled</p>
            <p>• Retry checkout from your saved shipping details</p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link
              to="/shipping"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-sm font-semibold transition-colors"
            >
              <RefreshCw size={15} />
              Retry Checkout
            </Link>
            <Link
              to="/cart"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:bg-gray-50 text-gray-700 text-sm font-semibold transition-colors"
            >
              <ShoppingBag size={15} />
              Return to Cart
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default PaymentErorr;
