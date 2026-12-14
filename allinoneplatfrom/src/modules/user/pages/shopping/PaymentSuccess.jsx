import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { navigateBack } from '../../../../utils/navigationHistory';

function PaymentSuccess() {
  const navigate = useNavigate();

  return (
    <div className="flex items-center justify-center min-h-screen bg-green-50 relative">
      <button
        type="button"
        onClick={() => navigateBack(navigate, "/shopping")}
        aria-label="Go back"
        className="absolute top-6 left-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-green-200 text-sm font-medium text-green-700 hover:bg-green-100 transition-colors shadow-sm"
      >
        <ArrowLeft size={16} />
        Back
      </button>
      <div className="bg-white p-8 rounded-xl shadow-lg text-center max-w-md">
        <img
          src="https://www.lappymaker.com/images/greentick-unscreen.gif"
          alt="Success"
          className="w-24 h-24 mx-auto mb-4"
        />

        <h1 className="text-3xl font-bold text-green-600 mb-2">
          Payment Successful!
        </h1>

        <p className="text-gray-700 mb-4">
          Your order has been placed successfully.
        </p>

        <Link to="/main">
          <button className="bg-green-600 text-white px-6 py-3 rounded-full hover:bg-green-700 transition">
            Continue Shopping
          </button>
        </Link>
      </div>
    </div>
  );
}

export default PaymentSuccess;
