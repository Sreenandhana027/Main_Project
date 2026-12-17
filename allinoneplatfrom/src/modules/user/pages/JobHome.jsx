import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Code2,
  DollarSign,
  Headphones,
  Laptop,
  MapPin,
  Megaphone,
  Palette,
  Search,
  Settings,
  TrendingUp,
  Users,
} from "lucide-react";
import BrandLogo from "../../../components/BrandLogo";
import Footer from "../../../components/Footer";
import { searchContext } from "../../../context/SearchContextShare";
import { getAllJobsAPI } from "../../../services/AllAPI";
import { navigateBack } from "../../../utils/navigationHistory";

const CATEGORY_CARDS = [
  { name: "IT & Software", icon: Code2, color: "text-[#7A1C24] bg-[#F8ECEE] border-[#E8C9CE]" },
  { name: "Engineering", icon: Settings, color: "text-indigo-700 bg-indigo-50 border-indigo-200" },
  { name: "Design", icon: Palette, color: "text-rose-700 bg-rose-50 border-rose-200" },
  { name: "Marketing", icon: Megaphone, color: "text-amber-700 bg-amber-50 border-amber-200" },
  { name: "Sales", icon: TrendingUp, color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  { name: "Finance", icon: DollarSign, color: "text-[#8A6518] bg-[#FBF4E2] border-[#E9D7AA]" },
  { name: "HR", icon: Users, color: "text-violet-700 bg-violet-50 border-violet-200" },
  { name: "Customer Support", icon: Headphones, color: "text-sky-700 bg-sky-50 border-sky-200" },
];

export default function JobHome() {
  const navigate = useNavigate();
  const { searchKey, setSearchKey, locationKey, setLocationKey } =
    useContext(searchContext);
  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    let active = true;
    getAllJobsAPI()
      .then((res) => {
        if (active && res.status === 200 && Array.isArray(res.data)) {
          const visible = res.data.filter(
            (job) => !job.status || job.status === "Published" || job.status === "Active"
          );
          setJobs(visible);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const departmentCounts = useMemo(() => {
    const map = new Map();
    for (const j of jobs) {
      const dept = String(j.department || "").trim();
      if (dept) map.set(dept.toLowerCase(), (map.get(dept.toLowerCase()) || 0) + 1);
    }
    return map;
  }, [jobs]);

  const companyCount = useMemo(() => {
    const set = new Set(
      jobs.map((j) => String(j.companyName || "").trim()).filter(Boolean)
    );
    return set.size;
  }, [jobs]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate("/jobs");
  };

  const handleCategoryClick = (categoryName) => {
    setSearchKey(categoryName);
    setLocationKey("");
    navigate("/jobs");
  };

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
      {/* Top Bar */}
      <header className="bg-[#FFFDF9]/95 backdrop-blur-md border-b border-[#E4DEC9] sticky top-0 z-40 w-full">
        <div className="w-full px-3.5 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-2.5 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() =>
                navigateBack(navigate, "/main", { allowAnyPrevious: true })
              }
              aria-label="Go back"
              className="p-2 rounded-xl border border-[#E4DEC9] text-[#1F1618] hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-[#F8ECEE]/60 transition-colors shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <Link to="/jobs" className="focus:outline-none truncate">
              <BrandLogo
                size={30}
                textClassName="text-lg sm:text-xl font-bold tracking-tight text-[#1F1618]"
                accentClassName="text-[#7A1C24]"
              />
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            <Link
              to="/my-application"
              className="px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-xl border border-[#E4DEC9] bg-[#FFFDF9] text-xs sm:text-sm font-semibold text-[#1F1618] hover:border-[#C89B3C] transition-colors whitespace-nowrap"
            >
              <span className="sm:hidden">Applied</span>
              <span className="hidden sm:inline">Applied jobs</span>
            </Link>
            <button
              type="button"
              onClick={() => navigate("/jobs")}
              className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-[#7A1C24] hover:bg-[#5E1319] text-[#FFFDF9] text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <span className="sm:hidden">Vacancies</span>
              <span className="hidden sm:inline">Browse vacancies</span>
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-[#FFFDF9] border-b border-[#E4DEC9]">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-14 sm:py-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold mb-6">
              <Briefcase size={14} className="text-[#7A1C24]" />
              {jobs.length > 0
                ? `${jobs.length} Open Roles across ${companyCount || 1} Hiring Teams`
                : "Verified Career Opportunities"}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-tight">
              Find your next{" "}
              <span className="text-[#7A1C24]">great role</span>
            </h1>

            <p className="mt-4 text-sm sm:text-base lg:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
              Explore curated roles with transparent compensation, work modes, and direct application tracking.
            </p>

            {/* Working Hero Search Form */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 bg-[#F5F2EB] border border-[#E4DEC9] rounded-2xl p-2.5 sm:p-3 shadow-xs"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                <div className="md:col-span-5 flex items-center gap-2.5 bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl px-3.5 py-3 focus-within:border-[#7A1C24] transition-colors">
                  <Search size={17} className="text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={searchKey}
                    onChange={(e) => setSearchKey(e.target.value)}
                    placeholder="Job title, skills, or department..."
                    className="w-full text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none bg-transparent"
                  />
                </div>

                <div className="md:col-span-4 flex items-center gap-2.5 bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl px-3.5 py-3 focus-within:border-[#7A1C24] transition-colors">
                  <MapPin size={17} className="text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={locationKey}
                    onChange={(e) => setLocationKey(e.target.value)}
                    placeholder="Location or Remote"
                    className="w-full text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none bg-transparent"
                  />
                </div>

                <button
                  type="submit"
                  className="md:col-span-3 inline-flex items-center justify-center gap-2 bg-[#7A1C24] hover:bg-[#5E1319] text-white font-semibold text-sm rounded-xl px-5 py-3 transition-colors"
                >
                  Explore Vacancies
                  <ArrowRight size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-12 space-y-14">
        {/* Departments Grid */}
        <section>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
                Browse by department
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                Select a team area to view matching positions immediately.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setSearchKey("");
                setLocationKey("");
                navigate("/jobs");
              }}
              className="text-sm font-semibold text-[#7A1C24] hover:text-[#5E1319] inline-flex items-center gap-1"
            >
              View all vacancies <ArrowRight size={15} />
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              const count = departmentCounts.get(cat.name.toLowerCase()) || 0;
              return (
                <button
                  key={cat.name}
                  type="button"
                  onClick={() => handleCategoryClick(cat.name)}
                  className="bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-xl p-5 text-left transition-all hover:shadow-sm group"
                >
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center mb-3.5 ${cat.color}`}
                  >
                    <Icon size={19} />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base text-gray-900 group-hover:text-[#7A1C24] transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    {count > 0 ? `${count} open role${count !== 1 ? "s" : ""}` : "Explore roles"}
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Latest Openings Preview */}
        {jobs.length > 0 && (
          <section>
            <div className="flex items-end justify-between gap-3 mb-6">
              <div>
                <h2 className="text-xl sm:text-2xl font-semibold text-gray-900">
                  Latest openings
                </h2>
                <p className="text-sm text-gray-500 mt-1">
                  Recently published opportunities ready for applications.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {jobs.slice(0, 6).map((job) => (
                <Link
                  key={job._id}
                  to={`/jobdetails/${job._id}`}
                  className="bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#C89B3C] rounded-xl p-5 flex flex-col justify-between transition-all hover:shadow-sm group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-base text-gray-900 group-hover:text-[#7A1C24] transition-colors line-clamp-1">
                        {job.title}
                      </h3>
                      {job.type && (
                        <span className="shrink-0 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-[#E4DEC9]">
                          {job.type}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-gray-500 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-medium text-gray-700">
                        <Building2 size={12} className="text-[#7A1C24]" />
                        {job.companyName || "Hiring Partner"}
                      </span>
                      <span>·</span>
                      <span>{job.location}</span>
                    </p>

                    <div className="flex flex-wrap gap-2 mt-3.5 text-xs">
                      {job.salary && (
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F8ECEE] text-[#7A1C24] border border-[#EFE1E3] font-medium">
                          {job.salary}
                        </span>
                      )}
                      {job.workMode && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 font-medium">
                          <Laptop size={11} /> {job.workMode}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#EFE9DC] flex items-center justify-between text-xs font-semibold text-[#7A1C24]">
                    <span>{job.department || "General"}</span>
                    <span className="inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
                      View role <ArrowRight size={13} />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Unified Footer */}
      <Footer />
    </div>
  );
}
