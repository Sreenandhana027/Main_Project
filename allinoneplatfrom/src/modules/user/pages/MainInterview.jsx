import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, BookOpen, Brain, Play } from "lucide-react";
import BrandLogo from "../../../components/BrandLogo";
import Footer from "../../../components/Footer";
import { navigateBack } from "../../../utils/navigationHistory";

const MODULES = [
  {
    title: "Aptitude Mastery",
    badge: "Assessment",
    desc: "Sharpen your analytical skills with quantitative, logical, and verbal timed challenges.",
    image:
      "https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800",
    to: "/aptitude",
    cta: "Start Practice",
    icon: Brain,
  },
  {
    title: "Video Insights",
    badge: "Visual Learning",
    desc: "Expert-curated interview sessions covering technical basics, HR rounds, and communication.",
    image:
      "https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=800",
    to: "/mainvdo",
    cta: "Watch Sessions",
    icon: Play,
  },
  {
    title: "Success Tips",
    badge: "Pro Strategies",
    desc: "Actionable guidance on mindset, dressing smartly, and confident interview body language.",
    image:
      "https://images.pexels.com/photos/3184292/pexels-photo-3184292.jpeg?auto=compress&cs=tinysrgb&w=800",
    to: "/tips",
    cta: "Read Guides",
    icon: BookOpen,
  },
];

function MainInterview() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      {/* Sticky Navbar */}
      <header className="bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
        <div className="w-full px-3.5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigateBack(navigate, "/inter")}
              aria-label="Go back"
              className="p-2 rounded-xl border border-[#E4DEC9] text-[#1F1618] hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/70 transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <Link to="/main" className="focus:outline-none truncate">
              <BrandLogo
                size={30}
                textClassName="text-lg sm:text-2xl font-bold tracking-tight text-[#1F1618]"
                accentClassName="text-[#7A1C24]"
              />
            </Link>
          </div>

          <Link
            to="/jobs"
            className="inline-flex items-center gap-1.5 px-3 sm:px-3.5 py-2 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#D4B16A] hover:bg-[#F8ECEE]/70 text-xs sm:text-sm font-semibold text-[#1F1618] hover:text-[#7A1C24] transition-colors shrink-0 whitespace-nowrap"
          >
            <span className="sm:hidden">Jobs</span>
            <span className="hidden sm:inline">Open Vacancies</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
              Preparation <span className="text-[#7A1C24]">dashboard</span>
            </h1>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Structured practice tracks designed for faster interview readiness and confidence.
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-lg bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold w-fit">
            3 Preparation Modules
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-xl overflow-hidden shadow-2xs hover:shadow-sm transition-all flex flex-col group"
              >
                <div className="h-48 sm:h-56 relative overflow-hidden bg-gray-100">
                  <img
                    src={mod.image}
                    alt={mod.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/75 via-gray-900/15 to-transparent" />
                  <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-full bg-[#FFFDF9]/95 text-[#5E1319] border border-[#EFE1E3] text-[11px] font-semibold inline-flex items-center gap-1.5 shadow-xs">
                    <Icon size={12} className="text-[#7A1C24]" />
                    {mod.badge}
                  </span>
                </div>

                <div className="p-5 sm:p-6 flex flex-col flex-1">
                  <h2 className="text-lg font-semibold text-gray-900 group-hover:text-[#7A1C24] transition-colors">
                    {mod.title}
                  </h2>
                  <p className="text-sm text-gray-500 mt-2 leading-relaxed flex-1">
                    {mod.desc}
                  </p>

                  <div className="mt-5 pt-4 border-t border-[#EFE9DC]">
                    <Link
                      to={mod.to}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#7A1C24] hover:bg-[#5E1319] text-white text-xs sm:text-sm font-semibold transition-colors"
                    >
                      {mod.cta}
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      <Footer />
    </div>
  );
}

export default MainInterview;
