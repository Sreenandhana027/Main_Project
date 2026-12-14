import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { navigateBack } from "../../../../utils/navigationHistory";

export default function OrderSuccess() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center relative">
      <button
        type="button"
        onClick={() => navigateBack(navigate, "/shopping")}
        aria-label="Go back"
        className="absolute top-6 left-6 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/25 text-sm text-gray-200 hover:text-white hover:border-white transition-colors"
      >
        <ArrowLeft size={16} />
        Back
      </button>

      <h2 className="text-4xl font-bold mb-4">Order Successful 🎉</h2>
      <Link to="/orders" className="underline">
        View My Orders
      </Link>
    </div>
  );
}
