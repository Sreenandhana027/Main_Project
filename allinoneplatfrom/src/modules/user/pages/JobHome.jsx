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
import { searchContext } from "../../../context/SearchContextShare";
import { getAllJobsAPI } from "../../../services/AllAPI";
import { navigateBack } from "../../../utils/navigationHistory";

const CATEGORY_CARDS = [
  { name: "IT & Software", icon: Code2, color: "text-teal-700 bg-teal-50 border-teal-200" },
  { name: "Engineering", icon: Settings, color: "text-indigo-700 bg-indigo-50 border-indigo-200" },
  { name: "Design", icon: Palette, color: "text-rose-700 bg-rose-50 border-rose-200" },
  { name: "Marketing", icon: Megaphone, color: "text-amber-700 bg-amber-50 border-amber-200" },
  { name: "Sales", icon: TrendingUp, color: "text-emerald-700 bg-emerald-50 border-emerald-200" },
  { name: "Finance", icon: DollarSign, color: "text-cyan-700 bg-cyan-50 border-cyan-200" },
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
    <div className="min-h-screen bg-[#f8fafc] text-gray-900 flex flex-col">
      {/* Top Bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                navigateBack(navigate, "/main", { allowAnyPrevious: true })
              }
              aria-label="Go back"
              className="p-2 rounded-lg border border-gray-200 text-gray-600 hover:border-teal-300 hover:text-teal-700 hover:bg-gray-50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <Link to="/jobs" className="focus:outline-none">
              <BrandLogo
                size={32}
                textClassName="text-lg sm:text-xl font-bold tracking-tight text-gray-900"
                accentClassName="text-teal-700"
              />
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              to="/my-application"
              className="px-3.5 py-2 rounded-lg border border-gray-200 bg-white text-xs sm:text-sm font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
            >
              Applied jobs
            </Link>
            <button
              type="button"
              onClick={() => navigate("/jobs")}
              className="px-4 py-2 rounded-lg bg-teal-700 hover:bg-teal-800 text-white text-xs sm:text-sm font-semibold transition-colors"
            >
              Browse vacancies
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-white border-b border-gray-200">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-14 sm:py-20">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-50 border border-teal-200 text-teal-800 text-xs font-semibold mb-6">
              <Briefcase size={14} className="text-teal-700" />
              {jobs.length > 0
                ? `${jobs.length} Open Roles across ${companyCount || 1} Hiring Teams`
                : "Verified Career Opportunities"}
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 leading-tight">
              Find your next{" "}
              <span className="text-teal-700">great role</span>
            </h1>

            <p className="mt-4 text-sm sm:text-base lg:text-lg text-gray-500 max-w-2xl mx-auto leading-relaxed">
              Explore curated roles with transparent compensation, work modes, and direct application tracking.
            </p>

            {/* Working Hero Search Form */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-8 bg-[#f8fafc] border border-gray-200 rounded-2xl p-2.5 sm:p-3 shadow-xs"
            >
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
                <div className="md:col-span-5 flex items-center gap-2.5 bg-white border border-gray-200 rounded-xl px-3.5 py-3 focus-within:border-teal-600 transition-colors">
                  <Search size={17} className="text-gray-400 shrink-0" />
                  <input
                    type="text"
                    value={searchKey}
                    onChange={(e) => setSearchKey(e.target.value)}
                    placeholder="Job title, skills, or department..."
                    className="w-full text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none bg-transparent"
                  />
                </div>

                <div className="md:col-span-4 flex items-center gap-2.5 bg-white border border-gray-200 rounded-xl px-3.5 py-3 focus-within:border-teal-600 transition-colors">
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
                  className="md:col-span-3 inline-flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 text-white font-semibold text-sm rounded-xl px-5 py-3 transition-colors"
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
              className="text-sm font-semibold text-teal-700 hover:text-teal-800 inline-flex items-center gap-1"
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
                  className="bg-white border border-gray-200 hover:border-teal-400 rounded-xl p-5 text-left transition-all hover:shadow-sm group"
                >
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center mb-3.5 ${cat.color}`}
                  >
                    <Icon size={19} />
                  </div>
                  <h3 className="font-semibold text-sm sm:text-base text-gray-900 group-hover:text-teal-700 transition-colors">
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
                  className="bg-white border border-gray-200 hover:border-teal-400 rounded-xl p-5 flex flex-col justify-between transition-all hover:shadow-sm group"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <h3 className="font-semibold text-base text-gray-900 group-hover:text-teal-700 transition-colors line-clamp-1">
                        {job.title}
                      </h3>
                      {job.type && (
                        <span className="shrink-0 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                          {job.type}
                        </span>
                      )}
                    </div>

                    <p className="text-xs text-gray-500 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 font-medium text-gray-700">
                        <Building2 size={12} className="text-teal-700" />
                        {job.companyName || "Hiring Partner"}
                      </span>
                      <span>·</span>
                      <span>{job.location}</span>
                    </p>

                    <div className="flex flex-wrap gap-2 mt-3.5 text-xs">
                      {job.salary && (
                        <span className="px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-100 font-medium">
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

                  <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs font-semibold text-teal-700">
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

      {/* Clean Minimal Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-gray-400">
          <p>PrepVault Career Portal · Transparent compensation on every listing</p>
          <div className="flex items-center gap-5">
            <Link to="/jobs" className="hover:text-gray-700">
              Vacancies
            </Link>
            <Link to="/my-application" className="hover:text-gray-700">
              Applied jobs
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
