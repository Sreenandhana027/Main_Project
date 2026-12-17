import {
  Briefcase,
  Search,
  MapPin,
  CheckCircle2,
  GraduationCap,
  Calendar,
  Award,
  Laptop,
  RotateCcw,
  Building2,
  ArrowRight,
  SlidersHorizontal,
} from "lucide-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { searchContext } from "../../../context/SearchContextShare";
import { Link } from "react-router-dom";
import { getAllJobsAPI, getMyApplicationsAPI } from "../../../services/AllAPI";
import CompanyHeader from "../pages/CompanyHeader";
import TypeableDropdown from "../../../components/TypeableDropdown";
import Footer from "../../../components/Footer";
import { MobileListToggle, useMobileVisibleItems } from "../../../components/ExpandableContent";

export default function CompanyVacancies() {
  const { searchKey, setSearchKey, locationKey, setLocationKey } =
    useContext(searchContext);

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("");
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const res = await getAllJobsAPI();
        if (res.status === 200) {
          setJobs(res.data);
        }
      } catch (err) {
        console.log(err);
      }
    };

    const fetchMyApplications = async () => {
      const token = localStorage.getItem("userToken");
      if (!token) return;
      try {
        const decoded = jwtDecode(token);
        const role = (decoded?.role || "user").toLowerCase().trim();
        const isExpired = decoded?.exp && decoded.exp * 1000 < Date.now();
        if (isExpired || (role !== "user" && role !== "app users")) return;

        const res = await getMyApplicationsAPI({
          Authorization: `Bearer ${token}`,
        });
        if (res.status === 200 && res.data?.success) {
          setApplications(Array.isArray(res.data.data) ? res.data.data : []);
        }
      } catch (err) {
        console.log(err);
      }
    };

    fetchJobs();
    fetchMyApplications();
  }, []);

  const appliedJobIds = useMemo(() => {
    const ids = new Set();
    for (const app of applications) {
      const jId = app.jobId?._id || app.jobId;
      if (jId) ids.add(String(jId));
    }
    return ids;
  }, [applications]);

  const filterOptions = useMemo(() => {
    const visible = jobs.filter(
      (job) => !job.status || job.status === "Published" || job.status === "Active"
    );
    const unique = (getter) =>
      [...new Set(visible.map(getter).map((v) => String(v || "").trim()).filter(Boolean))];
    return {
      departments: unique((j) => j.department),
      types: unique((j) => j.type),
      workModes: unique((j) => j.workMode),
      experiences: unique((j) => j.experience),
    };
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    const sk = searchKey.toLowerCase();
    const lk = locationKey.toLowerCase();
    const df = departmentFilter.toLowerCase().trim();
    const tf = typeFilter.toLowerCase().trim();
    const wf = workModeFilter.toLowerCase().trim();
    const ef = experienceFilter.toLowerCase().trim();

    return jobs.filter((job) => {
      const isVisible = !job.status || job.status === "Published" || job.status === "Active";
      if (!isVisible) return false;
      const skillMatch = Array.isArray(job.skills)
        ? job.skills.some((s) => String(s).toLowerCase().includes(sk))
        : false;
      const textMatch =
        (job.title || "").toLowerCase().includes(sk) ||
        skillMatch ||
        (job.companyName || "").toLowerCase().includes(sk) ||
        (job.department || "").toLowerCase().includes(sk) ||
        (job.qualification || "").toLowerCase().includes(sk);
      const locMatch =
        (job.location || "").toLowerCase().includes(lk) ||
        (job.workMode || "").toLowerCase().includes(lk);

      if (!textMatch || !locMatch) return false;
      if (df && !(job.department || "").toLowerCase().includes(df)) return false;
      if (tf && !(job.type || "").toLowerCase().includes(tf)) return false;
      if (wf && !(job.workMode || "").toLowerCase().includes(wf)) return false;
      if (ef && !(job.experience || "").toLowerCase().includes(ef)) return false;
      return true;
    });
  }, [jobs, searchKey, locationKey, departmentFilter, typeFilter, workModeFilter, experienceFilter]);

  const hasActiveFilters = Boolean(
    searchKey || locationKey || departmentFilter || typeFilter || workModeFilter || experienceFilter
  );

  const resetFilters = () => {
    setSearchKey("");
    setLocationKey("");
    setDepartmentFilter("");
    setTypeFilter("");
    setWorkModeFilter("");
    setExperienceFilter("");
  };

  const {
    visibleItems: visibleJobs,
    hasMore: hasMoreJobs,
    isExpandedAll: isAllJobsVisible,
    remainingCount: remainingJobsCount,
    showMore: showMoreJobs,
    showLess: showLessJobs,
  } = useMobileVisibleItems(filteredJobs, 5, 5);

  return (
    <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">

      {/* ─── Header ──────────────────────────────────────────────── */}
      <CompanyHeader />

      {/* ─── Compact Editorial Top Bar + Filters ─────────────────── */}
      <section className="bg-[#FFFDF9] border-b border-[#E4DEC9] w-full">
        <div className="w-full px-4 sm:px-8 lg:px-12 py-6 sm:py-7">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
                Open <span className="text-[#7A1C24]">vacancies</span>
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">
                Browse active positions with full role specs, required skills, and transparent compensation.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="px-3 py-1.5 rounded-lg bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold">
                {filteredJobs.length} Role{filteredJobs.length !== 1 ? "s" : ""} Available
              </span>
              <Link
                to="/my-application"
                className="px-3.5 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#E4DEC9] text-xs font-semibold text-gray-800 hover:bg-gray-50 hover:border-gray-300 shadow-2xs transition-colors"
              >
                Applied jobs
              </Link>
            </div>
          </div>

          {/* Filter Strip */}
          <div className="bg-[#F5F2EB] border border-[#E4DEC9] rounded-xl p-3 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
              <div className="md:col-span-6 relative">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search by title, skills, company, or department..."
                  value={searchKey}
                  onChange={(e) => setSearchKey(e.target.value)}
                  className="w-full bg-[#FFFDF9] border border-[#E4DEC9] rounded-lg pl-10 pr-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#7A1C24] outline-none transition-colors"
                />
              </div>

              <div className="md:col-span-6 relative">
                <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Location or work mode (e.g. Kochi, Remote)..."
                  value={locationKey}
                  onChange={(e) => setLocationKey(e.target.value)}
                  className="w-full bg-[#FFFDF9] border border-[#E4DEC9] rounded-lg pl-10 pr-4 py-2.5 text-sm text-gray-900 placeholder:text-gray-400 focus:border-[#7A1C24] outline-none transition-colors"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 md:hidden">
              <button
                type="button"
                onClick={() => setShowMobileFilters((prev) => !prev)}
                className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#FFFDF9] border border-[#E4DEC9] text-xs font-semibold text-gray-700"
              >
                <SlidersHorizontal size={14} className="text-[#7A1C24]" />
                {showMobileFilters ? "Hide More Filters" : "More Filters"}
              </button>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#7A1C24]"
                >
                  <RotateCcw size={12} /> Clear
                </button>
              )}
            </div>

            <div className={`${showMobileFilters ? "grid" : "hidden"} md:grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5`}>
              <TypeableDropdown
                options={filterOptions.departments}
                value={departmentFilter}
                onChange={setDepartmentFilter}
                placeholder="Department"
              />
              <TypeableDropdown
                options={filterOptions.types}
                value={typeFilter}
                onChange={setTypeFilter}
                placeholder="Job Type"
              />
              <TypeableDropdown
                options={filterOptions.workModes}
                value={workModeFilter}
                onChange={setWorkModeFilter}
                placeholder="Work Mode"
              />
              <TypeableDropdown
                options={filterOptions.experiences}
                value={experienceFilter}
                onChange={setExperienceFilter}
                placeholder="Experience"
              />
            </div>

            {hasActiveFilters && (
              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-gray-500">
                  Showing <strong className="text-gray-800">{filteredJobs.length}</strong> matching job{filteredJobs.length !== 1 ? "s" : ""}
                </p>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A1C24] hover:text-[#5E1319] px-2.5 py-1 rounded-md hover:bg-[#F8ECEE] transition-colors"
                >
                  <RotateCcw size={12} /> Clear Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ─── Job Cards Grid ──────────────────────────────────────── */}
      <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-7 sm:py-8">
        {filteredJobs.length === 0 ? (
          <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-14 text-center text-gray-500 shadow-2xs">
            <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" strokeWidth={1.4} />
            <p className="text-lg font-semibold text-gray-900">No matching vacancies found</p>
            <p className="text-sm text-gray-500 mt-1 mb-5">
              Try clearing your filters or searching with different keywords.
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="px-4 py-2 rounded-lg bg-[#7A1C24] hover:bg-[#5E1319] text-white text-xs font-semibold transition-colors"
              >
                Reset all filters
              </button>
            )}
          </div>
        ) : (
          <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {visibleJobs.map((job) => {
              const isApplied = appliedJobIds.has(String(job._id));
              return (
                <div
                  key={job._id}
                  className={`bg-[#FFFDF9] border rounded-xl p-5 sm:p-6 shadow-2xs hover:shadow-sm transition-all flex flex-col ${
                    isApplied
                      ? "border-emerald-200 hover:border-emerald-300"
                      : "border-[#E4DEC9] hover:border-[#C89B3C]"
                  }`}
                >
                  {/* Top Title + Status Pill */}
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-lg font-semibold text-gray-900 leading-snug line-clamp-2">
                      {job.title}
                    </h2>
                    {isApplied ? (
                      <span className="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-semibold">
                        <CheckCircle2 size={12} />
                        Applied
                      </span>
                    ) : (
                      job.type && (
                        <span className="shrink-0 px-2.5 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-[#E4DEC9] text-[11px] font-medium">
                          {job.type}
                        </span>
                      )
                    )}
                  </div>

                  {/* Company + Location + Mode */}
                  <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-gray-800">
                      <Building2 size={13} className="text-[#7A1C24]" />
                      {job.companyName || "Hiring Partner"}
                    </span>
                    {job.department && (
                      <>
                        <span>·</span>
                        <span>{job.department}</span>
                      </>
                    )}
                    <span>·</span>
                    <span>{job.location}</span>
                    {job.workMode && (
                      <>
                        <span>·</span>
                        <span className="inline-flex items-center gap-1 text-indigo-700 font-medium">
                          <Laptop size={12} /> {job.workMode}
                        </span>
                      </>
                    )}
                  </div>

                  {/* Compensation + Vacancies */}
                  <div className="flex flex-wrap gap-2 mt-4">
                    <span className="px-2.5 py-1 bg-[#F8ECEE] text-[#5E1319] text-xs font-semibold rounded-lg border border-[#EFE1E3]">
                      {job.salary}{job.salaryType ? ` · ${job.salaryType}` : ""}
                    </span>
                    {job.vacancies >= 1 && (
                      <span className="px-2.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-lg border border-indigo-100">
                        {job.vacancies} {job.vacancies === 1 ? "Vacancy" : "Vacancies"}
                      </span>
                    )}
                  </div>

                  {/* Specs Grid */}
                  <div className="mt-3.5 grid grid-cols-2 gap-2 text-xs text-gray-600">
                    {job.experience && (
                      <div className="flex items-center gap-1.5">
                        <Award size={13} className="text-gray-400 shrink-0" />
                        <span className="truncate">{job.experience}</span>
                      </div>
                    )}
                    {job.qualification && (
                      <div className="flex items-center gap-1.5">
                        <GraduationCap size={13} className="text-gray-400 shrink-0" />
                        <span className="truncate">{job.qualification}</span>
                      </div>
                    )}
                    {job.applicationDeadline && (
                      <div className="col-span-2 flex items-center gap-1.5 text-gray-500">
                        <Calendar size={13} className="text-[#7A1C24] shrink-0" />
                        <span>
                          Deadline: <strong className="text-gray-700">{String(job.applicationDeadline).slice(0, 10)}</strong>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Skills Pills */}
                  {Array.isArray(job.skills) && job.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {job.skills.slice(0, 4).map((skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 bg-slate-100 text-slate-700 text-[11px] font-medium rounded-md"
                        >
                          {skill}
                        </span>
                      ))}
                      {job.skills.length > 4 && (
                        <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-[11px] font-medium rounded-md">
                          +{job.skills.length - 4}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Footer CTA */}
                  <div className="mt-auto pt-4 mt-5 border-t border-[#EFE9DC] flex items-center justify-between gap-3">
                    <span className="text-[11px] font-medium text-gray-400">
                      {job.type || "Full Time"}
                    </span>
                    <Link
                      to={`/jobdetails/${job._id}`}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${
                        isApplied
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                          : "bg-[#7A1C24] hover:bg-[#5E1319] text-white"
                      }`}
                    >
                      {isApplied ? "Already Applied · View" : "View & Apply"}
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
          <MobileListToggle
            hasMore={hasMoreJobs}
            isExpandedAll={isAllJobsVisible}
            remainingCount={remainingJobsCount}
            onShowMore={showMoreJobs}
            onShowLess={showLessJobs}
            moreLabel="Show more vacancies"
            lessLabel="Show fewer vacancies"
          />
          </>
        )}
      </main>

      {/* Unified Footer */}
      <Footer />
    </div>
  );
}