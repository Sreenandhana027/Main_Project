import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookOpen,
  Brain,
  CheckCircle2,
  Play,
  Sparkles,
} from "lucide-react";
import BrandLogo from "../../../components/BrandLogo";
import Footer from "../../../components/Footer";
import { navigateBack } from "../../../utils/navigationHistory";

const HIGHLIGHTS = [
  {
    icon: Brain,
    title: "Aptitude Mastery",
    desc: "Timed quantitative, logical, and verbal practice sets with instant scoring.",
    path: "/aptitude",
    cta: "Start Practice",
  },
  {
    icon: Play,
    title: "Video Tutorials",
    desc: "Curated HR, technical, and soft-skills sessions to sharpen delivery.",
    path: "/mainvdo",
    cta: "Watch Sessions",
  },
  {
    icon: BookOpen,
    title: "Interview Playbook",
    desc: "Practical mindset, attire, and body-language guides for interview day.",
    path: "/tips",
    cta: "Read Guides",
  },
];

function Interviewprep() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E4DEC9] sticky top-0 z-50 shadow-xs w-full">
        <div className="w-full px-3.5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => navigateBack(navigate, "/main")}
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
            to="/maininter"
            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-[#FFFDF9] text-xs sm:text-sm font-semibold transition-colors shrink-0 whitespace-nowrap"
          >
            <span>Open Hub</span>
            <ArrowRight size={14} />
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#FFFDF9] border-b border-[#E4DEC9] w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-12 sm:py-16 lg:py-20">
          <div className="max-w-4xl mx-auto text-center">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold mb-5">
              <Sparkles size={14} className="text-[#7A1C24]" />
              Master Your Career Preparation
            </span>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-tight">
              Interview <span className="text-[#7A1C24]">Preparation</span>
            </h1>

            <p className="mt-4 text-sm sm:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
              Unlock your potential with structured practice paths—from timed aptitude sets and curated interview videos to proven behavioral tips.
            </p>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/maininter"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-white font-semibold text-sm shadow-sm transition-colors"
              >
                Start Preparing Now
                <ArrowRight size={16} />
              </Link>
              <Link
                to="/jobs"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#D4B16A] hover:bg-[#F8ECEE]/60 text-gray-700 hover:text-[#7A1C24] font-semibold text-sm transition-colors"
              >
                Browse Open Vacancies
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Modules Quick Preview */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
              What&apos;s inside <span className="text-[#7A1C24]">PrepHub</span>
            </h2>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">
              Jump directly into any track or open the full preparation dashboard.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A1C24]">
            <Award size={14} /> 3 Integrated Tracks
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-xl p-6 shadow-2xs transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-[#F8ECEE] border border-[#EFE1E3] text-[#7A1C24] flex items-center justify-center mb-4">
                    <Icon size={20} />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">{item.title}</h3>
                  <p className="text-sm text-gray-500 mt-2 leading-relaxed">{item.desc}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#EFE9DC] flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 size={13} /> Ready to start
                  </span>
                  <Link
                    to={item.path}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C24] hover:text-[#5E1319]"
                  >
                    {item.cta}
                    <ArrowRight size={13} />
                  </Link>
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

export default Interviewprep;
