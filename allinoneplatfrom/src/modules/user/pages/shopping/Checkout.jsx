import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { navigateBack } from "../../../../utils/navigationHistory";

export default function Checkout() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black text-white p-10">
      <button
        type="button"
        onClick={() => navigateBack(navigate, "/cart")}
        aria-label="Go back"
        className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <h2 className="text-3xl font-bold mb-6">Checkout</h2>

      <input
        className="w-full p-3 mb-4 text-black bg-white rounded"
        placeholder="Delivery Address"
      />

      <Link
        to="/success"
        className="px-6 py-3 bg-white text-black font-semibold rounded inline-block"
      >
        Place Order
      </Link>
    </div>
  );
}
