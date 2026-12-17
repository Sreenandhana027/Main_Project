import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Play, Sparkles, Video } from "lucide-react";
import BrandLogo from "../../../components/BrandLogo";
import Footer from "../../../components/Footer";
import { navigateBack } from "../../../utils/navigationHistory";

function Vidoes() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-[#FFFDF9] border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigateBack(navigate, "/maininter")}
              aria-label="Go back"
              className="p-2 rounded-xl border border-[#E4DEC9] text-gray-700 hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <Link to="/maininter" className="focus:outline-none">
              <BrandLogo
                size={34}
                textClassName="text-xl sm:text-2xl font-bold tracking-tight text-gray-900"
                accentClassName="text-[#7A1C24]"
              />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Card */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-10 sm:py-16 flex items-center justify-center">
        <div className="w-full max-w-4xl bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl overflow-hidden shadow-sm grid grid-cols-1 md:grid-cols-2">
          <div className="relative min-h-60 bg-[#F8ECEE] overflow-hidden">
            <img
              src="https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=900"
              alt="Interview video guide"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFDF9]/95 text-[#5E1319] text-xs font-semibold">
              <Video size={13} className="text-[#7A1C24]" />
              Curated Video Library
            </span>
          </div>

          <div className="p-6 sm:p-10 flex flex-col justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold w-fit mb-4">
              <Sparkles size={13} className="text-[#7A1C24]" />
              Visual Prep
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 tracking-tight">
              Expert Interview <span className="text-[#7A1C24]">Video Guide</span>
            </h1>
            <p className="text-sm text-gray-500 mt-3 leading-relaxed">
              Learn interview concepts visually through expert-led sessions, mock interviews, and real-world communication examples.
            </p>

            <div className="mt-6">
              <Link
                to="/mainvdo"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white text-sm font-semibold transition-colors"
              >
                <Play size={15} />
                Open Video Portal
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default Vidoes;
