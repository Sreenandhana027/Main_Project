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
} from "lucide-react";
import { useContext, useEffect, useMemo, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { searchContext } from "../../../context/SearchContextShare";
import { Link } from "react-router-dom";
import { getAllJobsAPI, getMyApplicationsAPI } from "../../../services/AllAPI";
import CompanyHeader from "../pages/CompanyHeader";
import TypeableDropdown from "../../../components/TypeableDropdown";

export default function CompanyVacancies() {
  const { searchKey, setSearchKey, locationKey, setLocationKey } =
    useContext(searchContext);

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [workModeFilter, setWorkModeFilter] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("");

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

  return (

    <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50 text-gray-900">

      {/* ─── Header ──────────────────────────────────────────────── */}
      <CompanyHeader />

      {/* ─── Hero + Search ───────────────────────────────────────── */}
      <div className="relative pt-16 pb-24 md:pb-32 px-5 sm:px-6 lg:px-8 bg-linear-to-b from-gray-50 to-white">
        <div className="relative max-w-5xl mx-auto text-center">
          <h2 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight leading-tight">
            Find Your <span className="bg-linear-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">Next Role</span>
          </h2>

          <p className="mt-5 text-lg sm:text-xl text-gray-700 max-w-3xl mx-auto">
            Discover positions that match your skills and ambitions
          </p>

          {/* Clean search bar */}
          <div className="mt-12 max-w-4xl mx-auto">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-md">
              <div className="grid md:grid-cols-2 gap-5">
                {/* Job title / keyword */}
                <div className="relative">
                  <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <input
                    type="text"
                    placeholder="Job title, skills, company..."
                    value={searchKey}
                    onChange={(e) => setSearchKey(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl pl-12 pr-5 py-4 text-gray-900 placeholder-gray-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200/40 outline-none transition-all duration-200"
                  />
                </div>

                {/* Location */}
                <div className="relative">
                  <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                  <input
                    type="text"
                    placeholder="Location or Remote"
                    value={locationKey}
                    onChange={(e) => setLocationKey(e.target.value)}
                    className="w-full border border-gray-300 rounded-xl pl-12 pr-5 py-4 text-gray-900 placeholder-gray-500 focus:border-teal-500 focus:ring-2 focus:ring-teal-200/40 outline-none transition-all duration-200"
                  />
                </div>
              </div>

              {/* Quick Dropdown Filters */}
              <div className="mt-4 pt-4 border-t border-gray-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-left">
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
                <div className="mt-3 flex justify-end">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-800 px-3 py-1.5 rounded-lg hover:bg-teal-50 transition-colors"
                  >
                    <RotateCcw size={13} /> Clear Filters
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ─── Job Cards ───────────────────────────────────────────── */}
      <main className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pb-20 md:pb-28">
        <h3 className="text-3xl md:text-4xl font-bold mb-10 md:mb-14 text-gray-900">
          Available Positions
        </h3>

        {filteredJobs.length === 0 ? (
          <div className="text-center py-24 text-gray-600">
            <Briefcase className="w-20 h-20 mx-auto mb-6 opacity-50" strokeWidth={1.2} />
            <p className="text-2xl font-medium mb-3">No matching jobs found</p>
            <p className="text-lg">Try adjusting your search terms</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {filteredJobs.map((job) => {
              const isApplied = appliedJobIds.has(String(job._id));
              return (
              <div
                key={job._id}
                className={`bg-white border rounded-2xl p-6 md:p-7 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group flex flex-col ${
                  isApplied
                    ? "border-emerald-200 hover:border-emerald-300"
                    : "border-gray-200 hover:border-teal-200"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <h4 className="text-xl md:text-2xl font-bold text-gray-900 group-hover:text-teal-700 transition line-clamp-2">
                    {job.title}
                  </h4>
                  {isApplied && (
                    <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                      <CheckCircle2 size={13} />
                      Applied
                    </span>
                  )}
                </div>

                <div className="mt-2 flex items-center gap-2 text-gray-500 text-sm">
                  <Briefcase size={14} className="text-gray-400" />
                  <span className="font-medium text-gray-700">
                    {job.companyName || "Unknown Company"}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 text-gray-600 text-sm">
                  <Briefcase size={15} className="text-teal-600/80 shrink-0" />
                  <span>{job.department}</span>
                  <span>•</span>
                  <span>{job.location}</span>
                  {job.workMode && (
                    <>
                      <span>•</span>
                      <span className="inline-flex items-center gap-1 text-indigo-700 font-medium">
                        <Laptop size={13} />
                        {job.workMode}
                      </span>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  <span className="px-3 py-1 bg-teal-50 text-teal-700 text-xs font-semibold rounded-full border border-teal-100">
                    {job.salary}{job.salaryType ? ` · ${job.salaryType}` : ""}
                  </span>
                  <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full border border-gray-200">
                    {job.type}
                  </span>
                  {job.vacancies >= 1 && (
                    <span className="px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-medium rounded-full border border-indigo-100">
                      {job.vacancies} {job.vacancies === 1 ? "Vacancy" : "Vacancies"}
                    </span>
                  )}
                </div>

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
                      <Calendar size={13} className="text-teal-600 shrink-0" />
                      <span>
                        Deadline: <strong className="text-gray-700">{String(job.applicationDeadline).slice(0, 10)}</strong>
                      </span>
                    </div>
                  )}
                </div>

                {Array.isArray(job.skills) && job.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {job.skills.slice(0, 4).map((skill) => (
                      <span
                        key={skill}
                        className="px-2.5 py-0.5 bg-slate-100 text-slate-700 text-xs font-medium rounded-md"
                      >
                        {skill}
                      </span>
                    ))}
                    {job.skills.length > 4 && (
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-500 text-xs font-medium rounded-md">
                        +{job.skills.length - 4}
                      </span>
                    )}
                  </div>
                )}

                <Link to={`/jobdetails/${job._id}`} className="mt-auto">
                  <button
                    className={`mt-7 w-full py-3.5 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 ${
                      isApplied
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                        : "bg-linear-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white shadow-md hover:shadow-lg"
                    }`}
                  >
                    {isApplied ? (
                      <>
                        <CheckCircle2 size={17} />
                        Already Applied · View Details
                      </>
                    ) : (
                      "View & Apply →"
                    )}
                  </button>
                </Link>
              </div>
              );
            })}
          </div>
        )}
      </main>

    </div>
  );
}