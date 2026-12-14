import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { navigateBack } from "../../../../utils/navigationHistory";

export default function MyOrders() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black text-white p-10">
      <button
        type="button"
        onClick={() => navigateBack(navigate, "/shopping")}
        aria-label="Go back"
        className="inline-flex items-center gap-2 text-sm text-gray-300 hover:text-white mb-6 transition-colors"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <h2 className="text-3xl font-bold mb-6">My Orders</h2>

      <div className="bg-gray-900 p-6 rounded">
        Order #12345 – Delivered
      </div>
    </div>
  );
}
