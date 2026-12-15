import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Plus,
  Trash2,
  ArrowRight,
  Users,
  Briefcase,
  MapPin,
  Clock,
  Building2,
  DollarSign,
  Award,
  AlignLeft,
  X,
  Pencil,
  Calendar,
  GraduationCap,
  Laptop,
  Lock,
  CheckCircle2,
  FileEdit,
  PauseCircle,
  Search,
  LayoutGrid,
  Table2,
  Mail,
  FileText,
  ExternalLink,
  XCircle,
  LogOut,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import {
  addJobAPI,
  updateJobAPI,
  deleteJobAPI,
  getCompanyApplicantsAPI,
  getCompanyJobsAPI,
  updateApplicationStatusAPI,
  GetCompanyProfileAPI,
} from "../../../services/AllAPI";
import { serverURL } from "../../../services/serverURL";
import { FaUserCircle } from "react-icons/fa";
import { successToast, errorToast } from "../../../toastHelper";
import BrandLogo from "../../../components/BrandLogo";
import ConfirmDialog from "../../../components/ConfirmDialog";
import TypeableDropdown from "../../../components/TypeableDropdown";
import MultiSelectTags from "../../../components/MultiSelectTags";

const DEPARTMENT_OPTIONS = [
  "IT & Software",
  "Sales",
  "Marketing",
  "HR",
  "Finance",
  "Customer Support",
  "Design",
  "Operations",
  "Engineering",
];

const JOB_TYPE_OPTIONS = [
  "Full Time",
  "Part Time",
  "Internship",
  "Contract",
  "Freelance",
  "Temporary",
];

const WORK_MODE_OPTIONS = [
  "Work From Office",
  "Work From Home",
  "Hybrid",
];

const EXPERIENCE_OPTIONS = [
  "Fresher",
  "0–1 Years",
  "1–2 Years",
  "2–3 Years",
  "3–5 Years",
  "5+ Years",
];

const SALARY_TYPE_OPTIONS = [
  "Fixed Salary",
  "Based on Performance",
  "Negotiable",
  "Unpaid Internship",
];

const EDUCATION_OPTIONS = [
  "Any Degree",
  "BCA",
  "B.Tech",
  "MCA",
  "MBA",
  "Diploma",
  "12th Pass",
];

const JOB_STATUS_OPTIONS = [
  "Draft",
  "Published",
  "Closed",
  "Paused",
];

const SKILL_SUGGESTIONS = [
  "React",
  "Node.js",
  "JavaScript",
  "TypeScript",
  "Python",
  "MongoDB",
  "SQL",
  "HTML/CSS",
  "Tailwind CSS",
  "Java",
  "AWS",
  "Git",
  "Communication",
  "Sales",
  "SEO",
  "Figma",
  "Excel",
  "Customer Service",
];

const BENEFIT_SUGGESTIONS = [
  "Health Insurance",
  "Flexible Hours",
  "Remote Stipend",
  "Paid Time Off",
  "Performance Bonus",
  "Work From Home",
  "Training & Certifications",
  "Provident Fund (PF)",
  "Free Meals",
  "Laptop Provided",
];

const STATUS_BADGE_MAP = {
  Published: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Draft: "bg-amber-50 text-amber-700 border-amber-200",
  Paused: "bg-sky-50 text-sky-700 border-sky-200",
  Closed: "bg-rose-50 text-rose-700 border-rose-200",
};

const normalizeJobStatus = (status) => {
  if (!status || status === "Active") return "Published";
  return status;
};

const INITIAL_JOB_DATA = {
  title: "",
  department: "",
  location: "",
  salary: "",
  salaryType: "Fixed Salary",
  experience: "",
  type: "",
  workMode: "",
  vacancies: 1,
  qualification: "",
  skills: [],
  benefits: [],
  applicationDeadline: "",
  status: "Published",
  description: "",
};

export default function CompanyDashboard() {
  const navigate = useNavigate();
  const [showJobModal, setShowJobModal] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [savingJob, setSavingJob] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [statusFilter, setStatusFilter] = useState("All");
  const [jobs, setJobs] = useState([]);
  const [applicants, setApplicants] = useState([]);
  const [showApplicants, setShowApplicants] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ show: false, jobId: null });
  const [editConfirmJob, setEditConfirmJob] = useState(null);
  const [closeConfirmJob, setCloseConfirmJob] = useState(null);
  const [logoutConfirm, setLogoutConfirm] = useState(false);
  const [selectedJobFilter, setSelectedJobFilter] = useState("all");
  const [applicantViewMode, setApplicantViewMode] = useState("table"); // "table" | "cards"
  const [applicantSearch, setApplicantSearch] = useState("");
  const [applicantStatusFilter, setApplicantStatusFilter] = useState("All");
  const token = localStorage.getItem("companyToken");
  
  const companyDataStr = localStorage.getItem("company");
  const fallbackCompany = companyDataStr ? JSON.parse(companyDataStr) : null;
  const [companyProfile, setCompanyProfile] = useState(fallbackCompany);
  const companyName = companyProfile?.companyName || companyProfile?.name || "Company Portal";

  const reqHeader = useMemo(() => ({
    Authorization: `Bearer ${token}`
  }), [token]);

  const [jobData, setJobData] = useState(INITIAL_JOB_DATA);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.querySelectorAll("main").forEach((el) => {
      el.scrollTop = 0;
    });
  }, [showApplicants]);

  const fetchJobs = useCallback(async () => {
    try {
      const res = await getCompanyJobsAPI(reqHeader);
      if (res.status === 200) {
        setJobs(res.data);
      }
    } catch (err) {
      console.log(err);
    }
  }, [reqHeader]);

  const fetchApplicants = useCallback(async () => {
    try {
      const res = await getCompanyApplicantsAPI(reqHeader);
      if (res.status === 200 && res.data.success) {
        setApplicants(res.data.data);
      }
    } catch (err) {
      console.log(err);
      setApplicants([]);
    }
  }, [reqHeader]);

  const handleViewApplicants = useCallback((initialFilter = "all") => {
    fetchApplicants();
    setShowApplicants(true);
    setSelectedJobFilter(initialFilter);
  }, [fetchApplicants]);

  const fetchCompanyProfile = useCallback(async () => {
    try {
      const res = await GetCompanyProfileAPI(reqHeader);
      if (res.status === 200 && res.data.success) {
        setCompanyProfile(res.data.data);
      }
    } catch (err) {
      console.log("Error fetching company profile", err);
    }
  }, [reqHeader]);

  useEffect(() => {
    fetchJobs();
    fetchApplicants();
    fetchCompanyProfile();
  }, [fetchJobs, fetchApplicants, fetchCompanyProfile]);

  const openCreateJobModal = () => {
    setEditingJobId(null);
    setJobData(INITIAL_JOB_DATA);
    setFormErrors({});
    setShowJobModal(true);
  };

  const openEditJobModal = (job) => {
    setEditingJobId(job._id);
    setJobData({
      title: job.title || "",
      department: job.department || "",
      location: job.location || "",
      salary: job.salary || "",
      salaryType: job.salaryType || "Fixed Salary",
      experience: job.experience || "",
      type: job.type || "",
      workMode: job.workMode || "",
      vacancies: job.vacancies || 1,
      qualification: job.qualification || "",
      skills: Array.isArray(job.skills) ? job.skills : [],
      benefits: Array.isArray(job.benefits) ? job.benefits : [],
      applicationDeadline: job.applicationDeadline ? String(job.applicationDeadline).slice(0, 10) : "",
      status: normalizeJobStatus(job.status),
      description: job.description || "",
    });
    setFormErrors({});
    setShowJobModal(true);
  };

  const closeJobModal = () => {
    setShowJobModal(false);
    setEditingJobId(null);
    setFormErrors({});
  };

  const validateJobForm = (data, targetStatus) => {
    const errors = {};
    if (!data.title?.trim()) errors.title = "Job Title is required.";

    if (targetStatus === "Draft") {
      return errors;
    }

    if (!data.department?.trim()) errors.department = "Department is required.";
    if (!data.location?.trim()) errors.location = "Location is required.";
    if (!data.salaryType?.trim()) errors.salaryType = "Salary Type is required.";
    if (data.salaryType !== "Unpaid Internship" && !data.salary?.trim()) {
      errors.salary = "Salary / Compensation is required.";
    }
    if (!data.experience?.trim()) errors.experience = "Experience is required.";
    if (!data.type?.trim()) errors.type = "Job Type is required.";
    if (!data.workMode?.trim()) errors.workMode = "Work Mode is required.";
    if (!data.vacancies || Number(data.vacancies) < 1) {
      errors.vacancies = "Vacancies must be at least 1.";
    }
    if (!data.qualification?.trim()) errors.qualification = "Qualification is required.";
    if (!Array.isArray(data.skills) || data.skills.length === 0) {
      errors.skills = "Select or type at least one required skill.";
    }
    if (!data.applicationDeadline?.trim()) {
      errors.applicationDeadline = "Application deadline is required.";
    }
    if (!data.description?.trim()) {
      errors.description = "Job description is required.";
    }

    return errors;
  };

  const handleSaveJob = async (statusOverride) => {
    const targetStatus = statusOverride || normalizeJobStatus(jobData.status);
    const prepared = {
      ...jobData,
      salary:
        jobData.salaryType === "Unpaid Internship" && !jobData.salary?.trim()
          ? "Unpaid"
          : jobData.salary,
      vacancies: Math.max(1, Number(jobData.vacancies) || 1),
      status: targetStatus,
      companyName,
    };

    const errors = validateJobForm(prepared, targetStatus);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) {
      errorToast("Please fill in all required highlighted fields.");
      return;
    }

    setSavingJob(true);
    try {
      const res = editingJobId
        ? await updateJobAPI(editingJobId, prepared, reqHeader)
        : await addJobAPI(prepared, reqHeader);

      if (res.status === 200) {
        if (!res.data?.message) {
          successToast(
            targetStatus === "Draft"
              ? "Job saved as draft!"
              : editingJobId
              ? "Job updated successfully!"
              : "Job published successfully!"
          );
        }
        await fetchJobs();
        closeJobModal();
        setShowApplicants(false);
      }
    } catch (err) {
      console.log("Save job error:", err);
    } finally {
      setSavingJob(false);
    }
  };

  const handleQuickStatusChange = async (job, nextStatus) => {
    if (nextStatus === "Published") {
      const checkErrors = validateJobForm(
        {
          ...INITIAL_JOB_DATA,
          ...job,
          skills: Array.isArray(job.skills) ? job.skills : [],
          benefits: Array.isArray(job.benefits) ? job.benefits : [],
        },
        "Published"
      );
      if (Object.keys(checkErrors).length > 0) {
        errorToast("Complete required fields before publishing this job.");
        openEditJobModal({ ...job, status: "Published" });
        return;
      }
    }
    try {
      const res = await updateJobAPI(job._id, { status: nextStatus }, reqHeader);
      if (res.status === 200) {
        await fetchJobs();
      }
    } catch (err) {
      console.log("Quick status change error:", err);
    }
  };

  const handleDeleteJob = async () => {
    const id = deleteModal.jobId;
    setDeleteModal({ show: false, jobId: null });
    try {
      const res = await deleteJobAPI(id, reqHeader);
      if (res.status === 200 || res.status === 204) {
        if (!res.data?.message) successToast("Job deleted successfully!");
        fetchJobs();
      } else {
        errorToast("Failed to delete job. Please try again.");
      }
    } catch (err) {
      console.log("Delete job error:", err);
      if (!err?.response) return;
      if (!err?.response?.data?.message) {
        errorToast("Failed to delete job");
      }
    }
  };

  const confirmCompanyLogout = () => {
    setLogoutConfirm(false);
    localStorage.removeItem("companyToken");
    localStorage.removeItem("company");
    successToast("Logged out successfully");
    navigate("/role", { replace: true });
  };

  const updateStatus = async (id, status) => {
    try {
      const res = await updateApplicationStatusAPI(id, { status }, reqHeader);
      console.log(res);
      if (res.status === 200) {
        fetchApplicants();
        setSelectedApplicant(null); // close modal after update
      }
    } catch (err) {
      console.log(err);
    }
  };

  // Precompute job application counts and unique jobs for filter tabs
  const { applicantCountsByJob, uniqueJobsFromApplicants } = useMemo(() => {
    const counts = new Map();
    const jobMap = new Map();
    for (const a of applicants) {
      const j = a.jobId;
      if (!j?._id) continue;
      counts.set(j._id, (counts.get(j._id) || 0) + 1);
      if (!jobMap.has(j._id)) jobMap.set(j._id, j);
    }
    return {
      applicantCountsByJob: counts,
      uniqueJobsFromApplicants: [...jobMap.values()],
    };
  }, [applicants]);

  const applicantStatusCounts = useMemo(() => {
    const counts = { All: applicants.length, Pending: 0, Selected: 0, Rejected: 0 };
    for (const a of applicants) {
      const s = a.status || "Pending";
      if (s === "Selected") counts.Selected += 1;
      else if (s === "Rejected") counts.Rejected += 1;
      else counts.Pending += 1;
    }
    return counts;
  }, [applicants]);

  const filteredApplicants = useMemo(() => {
    const q = applicantSearch.trim().toLowerCase();
    return applicants.filter((a) => {
      if (selectedJobFilter !== "all" && a.jobId?._id !== selectedJobFilter) {
        return false;
      }
      const normalizedStatus = a.status || "Pending";
      if (applicantStatusFilter !== "All" && normalizedStatus !== applicantStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        (a.name || "").toLowerCase().includes(q) ||
        (a.usermail || "").toLowerCase().includes(q) ||
        (a.location || "").toLowerCase().includes(q) ||
        (a.jobId?.title || "").toLowerCase().includes(q)
      );
    });
  }, [applicants, selectedJobFilter, applicantStatusFilter, applicantSearch]);

  const statusCounts = useMemo(() => {
    const counts = { All: jobs.length, Published: 0, Draft: 0, Paused: 0, Closed: 0 };
    for (const j of jobs) {
      const normalized = normalizeJobStatus(j.status);
      if (counts[normalized] !== undefined) counts[normalized] += 1;
    }
    return counts;
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    if (statusFilter === "All") return jobs;
    return jobs.filter((j) => normalizeJobStatus(j.status) === statusFilter);
  }, [jobs, statusFilter]);

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50 font-sans">
      
      {/* Formal Left Sidebar */}
      <div className="w-64 bg-slate-900 flex flex-col shrink-0 shadow-xl z-20 hidden md:flex">
        <div className="h-16 flex items-center px-6 bg-slate-950 border-b border-slate-800">
          <BrandLogo
            size={32}
            useUserProfile={false}
            textClassName="text-lg font-bold text-white tracking-tight"
          />
        </div>

        <div className="p-4 flex-1 overflow-y-auto">
          <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4 mt-2 px-2">Dashboard Menu</div>
          <nav className="flex flex-col gap-1.5">
            <button
              onClick={() => { setShowApplicants(false); }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${!showApplicants ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
            >
              <Briefcase size={18} /> Manage Jobs
              {jobs.length > 0 && <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${!showApplicants ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-300'}`}>{jobs.length}</span>}
            </button>
            
            <button
              onClick={() => { handleViewApplicants(); }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors ${showApplicants ? "bg-blue-600 text-white" : "text-slate-400 hover:bg-slate-800 hover:text-white"}`}
            >
              <Users size={18} /> Applications
              {applicants.length > 0 && <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${showApplicants ? 'bg-blue-500 text-white' : 'bg-slate-700 text-slate-300'}`}>{applicants.length}</span>}
            </button>
          </nav>
        </div>

        <div className="p-4 bg-slate-950 border-t border-slate-800 space-y-2">
          <button
            onClick={openCreateJobModal}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors shadow-sm"
          >
            <Plus size={18} /> Post New Job
          </button>
          <button
            type="button"
            onClick={() => setLogoutConfirm(true)}
            className="w-full text-rose-400 hover:bg-rose-500/10 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-colors"
          >
            <LogOut size={16} /> Logout
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-screen">
        
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-4 md:px-8 shrink-0 shadow-sm z-10 gap-3">
          <div className="flex items-center gap-3">
            <h2 className="text-lg md:text-xl font-bold text-slate-800 truncate">
              {showApplicants ? "Candidate Applications" : "Job Postings"}
            </h2>
            <div className="flex md:hidden items-center gap-1 bg-slate-100 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setShowApplicants(false)}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${!showApplicants ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`}
              >
                Jobs
              </button>
              <button
                type="button"
                onClick={() => handleViewApplicants()}
                className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${showApplicants ? "bg-white text-slate-900 shadow-xs" : "text-slate-500"}`}
              >
                Applicants
              </button>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={openCreateJobModal}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3.5 py-2 rounded-lg text-xs md:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors shadow-sm"
            >
              <Plus size={16} /> <span className="hidden sm:inline">Post New Job</span><span className="sm:hidden">Post</span>
            </button>
            <div className="hidden sm:flex items-center gap-2 px-3.5 py-1.5 border border-slate-200 rounded-md bg-slate-50 text-slate-700 text-sm font-bold shadow-sm">
              <Building2 size={16} className="text-blue-600" />
              {companyName}
            </div>
            <button className="text-slate-400 hover:text-slate-600 transition-colors">
              <FaUserCircle className="w-8 h-8" />
            </button>
          </div>
        </header>

        {/* Scrollable Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          <div className="max-w-6xl mx-auto">

            {/* === JOBS VIEW === */}
            {!showApplicants && (
              <div className="animate-in fade-in duration-300">
                {/* Status Filter Bar */}
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div className="flex flex-wrap gap-2">
                    {["All", ...JOB_STATUS_OPTIONS].map((statusTab) => (
                      <button
                        key={statusTab}
                        onClick={() => setStatusFilter(statusTab)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors border inline-flex items-center gap-2 ${
                          statusFilter === statusTab
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-white text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                      >
                        {statusTab}
                        <span
                          className={`px-1.5 py-0.5 rounded-full text-[11px] ${
                            statusFilter === statusTab
                              ? "bg-white/20 text-white"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {statusCounts[statusTab] ?? 0}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  {filteredJobs.map((job) => {
                    const jobStatus = normalizeJobStatus(job.status);
                    const appCount = applicantCountsByJob.get(job._id) || 0;
                    const badgeStyle =
                      STATUS_BADGE_MAP[jobStatus] ||
                      "bg-slate-100 text-slate-700 border-slate-200";

                    return (
                      <div
                        key={job._id}
                        className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex flex-col h-full hover:shadow-md transition-shadow"
                      >
                        <div className="flex justify-between items-start gap-3 mb-3">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2 mb-1.5">
                              <span
                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${badgeStyle}`}
                              >
                                {jobStatus === "Published" && <CheckCircle2 size={11} />}
                                {jobStatus === "Draft" && <FileEdit size={11} />}
                                {jobStatus === "Paused" && <PauseCircle size={11} />}
                                {jobStatus === "Closed" && <Lock size={11} />}
                                {jobStatus}
                              </span>
                              {job.department && (
                                <span className="text-[11px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                                  {job.department}
                                </span>
                              )}
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 leading-tight truncate">
                              {job.title}
                            </h3>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              onClick={() => setEditConfirmJob(job)}
                              className="text-slate-500 hover:text-indigo-600 transition p-1.5 bg-slate-50 hover:bg-indigo-50 rounded-lg border border-slate-200"
                              title="Edit Job"
                            >
                              <Pencil size={15} />
                            </button>
                            <button
                              onClick={() => setDeleteModal({ show: true, jobId: job._id })}
                              className="text-slate-400 hover:text-red-600 transition p-1.5 bg-slate-50 hover:bg-red-50 rounded-lg border border-slate-200"
                              title="Delete Job"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-y-2 gap-x-3 text-xs text-slate-600 mb-4">
                          <div className="flex items-center gap-1.5">
                            <MapPin size={14} className="text-slate-400 shrink-0" />
                            <span className="truncate font-medium text-slate-700">
                              {job.location || "Not specified"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Laptop size={14} className="text-slate-400 shrink-0" />
                            <span className="truncate font-medium text-slate-700">
                              {job.workMode || "On-site"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock size={14} className="text-slate-400 shrink-0" />
                            <span className="truncate font-medium text-slate-700">
                              {job.type || "Full Time"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Award size={14} className="text-slate-400 shrink-0" />
                            <span className="truncate font-medium text-slate-700">
                              {job.experience || "Any Experience"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <DollarSign size={14} className="text-slate-400 shrink-0" />
                            <span className="truncate font-bold text-slate-900">
                              {job.salary || "Competitive"}
                              {job.salaryType ? ` (${job.salaryType})` : ""}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <GraduationCap size={14} className="text-slate-400 shrink-0" />
                            <span className="truncate font-medium text-slate-700">
                              {job.qualification || "Any Degree"} · {job.vacancies || 1}{" "}
                              {(job.vacancies || 1) === 1 ? "Vacancy" : "Vacancies"}
                            </span>
                          </div>
                        </div>

                        {Array.isArray(job.skills) && job.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {job.skills.slice(0, 4).map((skill) => (
                              <span
                                key={skill}
                                className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                              >
                                {skill}
                              </span>
                            ))}
                            {job.skills.length > 4 && (
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 text-[11px] font-medium">
                                +{job.skills.length - 4} more
                              </span>
                            )}
                          </div>
                        )}

                        {job.applicationDeadline && (
                          <div className="flex items-center gap-1.5 text-xs text-slate-500 mb-4">
                            <Calendar size={13} className="text-slate-400" />
                            <span>
                              Deadline:{" "}
                              <strong className="text-slate-700">
                                {String(job.applicationDeadline).slice(0, 10)}
                              </strong>
                            </span>
                          </div>
                        )}

                        <div className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                            <Users size={15} />
                            {appCount} {appCount === 1 ? "Application" : "Applications"}
                            {appCount > 0 && (
                              <button
                                onClick={() => handleViewApplicants(job._id)}
                                className="ml-2 text-blue-600 hover:text-blue-800 font-bold inline-flex items-center gap-0.5"
                              >
                                View <ArrowRight size={13} />
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            {jobStatus === "Draft" && (
                              <button
                                onClick={() => handleQuickStatusChange(job, "Published")}
                                className="px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                              >
                                Publish
                              </button>
                            )}
                            {(jobStatus === "Published" || jobStatus === "Paused") && (
                              <button
                                onClick={() => setCloseConfirmJob(job)}
                                className="px-2.5 py-1 rounded-md border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold transition-colors"
                              >
                                Close Job
                              </button>
                            )}
                            {jobStatus === "Closed" && (
                              <button
                                onClick={() => handleQuickStatusChange(job, "Published")}
                                className="px-2.5 py-1 rounded-md border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold transition-colors"
                              >
                                Reopen
                              </button>
                            )}
                            <button
                              onClick={() => setEditConfirmJob(job)}
                              className="px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold transition-colors"
                            >
                              Edit
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {filteredJobs.length === 0 && (
                    <div className="col-span-full bg-white border-2 border-dashed border-slate-200 rounded-xl p-16 text-center text-slate-500">
                      <Briefcase size={48} className="mx-auto mb-4 text-slate-300" strokeWidth={1.5} />
                      <p className="text-xl font-bold text-slate-800">
                        {jobs.length === 0 ? "No job postings yet" : `No ${statusFilter.toLowerCase()} jobs found`}
                      </p>
                      <p className="text-sm mt-2 mb-6 text-slate-500">
                        {jobs.length === 0
                          ? "Create a vacancy to start receiving applications."
                          : "Switch status tabs or post a new job."}
                      </p>
                      <button
                        onClick={openCreateJobModal}
                        className="bg-blue-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
                      >
                        <Plus size={18} /> Post New Job
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* === APPLICATIONS VIEW === */}
            {showApplicants && (
              <div className="animate-in fade-in duration-300 space-y-6">
                {/* Summary Status Cards */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {[
                    { key: "All", label: "Total Applicants", count: applicantStatusCounts.All, accent: "border-slate-200 bg-white text-slate-900", badge: "bg-slate-100 text-slate-700" },
                    { key: "Pending", label: "Pending Review", count: applicantStatusCounts.Pending, accent: "border-amber-200 bg-amber-50/40 text-amber-900", badge: "bg-amber-100 text-amber-700" },
                    { key: "Selected", label: "Selected", count: applicantStatusCounts.Selected, accent: "border-emerald-200 bg-emerald-50/40 text-emerald-900", badge: "bg-emerald-100 text-emerald-700" },
                    { key: "Rejected", label: "Rejected", count: applicantStatusCounts.Rejected, accent: "border-rose-200 bg-rose-50/40 text-rose-900", badge: "bg-rose-100 text-rose-700" },
                  ].map((stat) => (
                    <button
                      key={stat.key}
                      type="button"
                      onClick={() => setApplicantStatusFilter(stat.key)}
                      className={`text-left rounded-2xl border p-4 transition-all ${stat.accent} ${
                        applicantStatusFilter === stat.key
                          ? "ring-2 ring-blue-600/25 border-blue-500 shadow-sm"
                          : "hover:shadow-xs"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold uppercase tracking-wider opacity-70">
                          {stat.label}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${stat.badge}`}>
                          {stat.count}
                        </span>
                      </div>
                      <p className="text-2xl font-extrabold mt-2">{stat.count}</p>
                    </button>
                  ))}
                </div>

                {/* Search + View Toggle Toolbar */}
                <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="relative flex-1 max-w-md">
                      <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        value={applicantSearch}
                        onChange={(e) => setApplicantSearch(e.target.value)}
                        placeholder="Search by candidate name, email, location, or job..."
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-500 focus:outline-none"
                      />
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <span className="text-xs font-semibold text-slate-500 mr-1">View:</span>
                      <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                        <button
                          type="button"
                          onClick={() => setApplicantViewMode("table")}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            applicantViewMode === "table"
                              ? "bg-white text-slate-900 shadow-xs"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          <Table2 size={14} /> Table
                        </button>
                        <button
                          type="button"
                          onClick={() => setApplicantViewMode("cards")}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                            applicantViewMode === "cards"
                              ? "bg-white text-slate-900 shadow-xs"
                              : "text-slate-500 hover:text-slate-800"
                          }`}
                        >
                          <LayoutGrid size={14} /> Cards
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Job Role Filter Pills */}
                  <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-100">
                    <button
                      onClick={() => setSelectedJobFilter("all")}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors border ${selectedJobFilter === "all"
                        ? "bg-slate-900 text-white border-slate-900"
                        : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                        }`}
                    >
                      All Roles ({applicants.length})
                    </button>

                    {uniqueJobsFromApplicants.map((job) => {
                      const count = applicantCountsByJob.get(job._id) || 0;
                      return (
                        <button
                          key={job._id}
                          onClick={() => setSelectedJobFilter(job._id)}
                          className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors border inline-flex items-center gap-2 ${selectedJobFilter === job._id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                            }`}
                        >
                          {job.title}
                          <span className={`px-1.5 py-0.5 rounded-full text-[11px] ${selectedJobFilter === job._id ? "bg-white/20 text-white" : "bg-white text-slate-600"}`}>
                            {count}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* === TABLE VIEW === */}
                {applicantViewMode === "table" && filteredApplicants.length > 0 && (
                  <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                            <th className="py-3.5 px-5">Candidate</th>
                            <th className="py-3.5 px-4">Applied Role</th>
                            <th className="py-3.5 px-4">Location & Date</th>
                            <th className="py-3.5 px-4">Resume / Links</th>
                            <th className="py-3.5 px-4">Status</th>
                            <th className="py-3.5 px-5 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-sm">
                          {filteredApplicants.map((application) => {
                            const resumeList = Array.isArray(application.resume)
                              ? application.resume
                              : application.resume
                              ? [application.resume]
                              : [];
                            const statusLabel = application.status || "Pending";
                            return (
                              <tr
                                key={application._id}
                                onClick={() => setSelectedApplicant(application)}
                                className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                              >
                                <td className="py-4 px-5">
                                  <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 font-bold text-sm flex items-center justify-center shrink-0">
                                      {application.name?.charAt(0).toUpperCase() || "C"}
                                    </div>
                                    <div className="min-w-0">
                                      <p className="font-bold text-slate-900 group-hover:text-blue-600 truncate">
                                        {application.name}
                                      </p>
                                      <p className="text-xs text-slate-500 truncate">{application.usermail}</p>
                                    </div>
                                  </div>
                                </td>

                                <td className="py-4 px-4">
                                  <p className="font-semibold text-slate-800 truncate max-w-[200px]">
                                    {application.jobId?.title || "N/A"}
                                  </p>
                                  <div className="flex items-center gap-1.5 mt-0.5 text-xs text-slate-500">
                                    {application.jobId?.department && <span>{application.jobId.department}</span>}
                                    {application.jobId?.workMode && (
                                      <span className="px-1.5 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[10px] font-semibold">
                                        {application.jobId.workMode}
                                      </span>
                                    )}
                                  </div>
                                </td>

                                <td className="py-4 px-4 text-xs text-slate-600">
                                  <div className="flex items-center gap-1.5 font-medium text-slate-700">
                                    <MapPin size={13} className="text-slate-400 shrink-0" />
                                    {application.location || "Not provided"}
                                  </div>
                                  {application.createdAt && (
                                    <p className="text-slate-400 mt-1">
                                      {new Date(application.createdAt).toLocaleDateString("en-IN", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                      })}
                                    </p>
                                  )}
                                </td>

                                <td className="py-4 px-4" onClick={(e) => e.stopPropagation()}>
                                  <div className="flex flex-wrap items-center gap-2">
                                    {resumeList[0] && (
                                      <a
                                        href={`${serverURL}/uploads/resumes/${resumeList[0]}`}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition-colors"
                                      >
                                        <FileText size={12} /> Resume
                                      </a>
                                    )}
                                    {application.portfolio && (
                                      <a
                                        href={application.portfolio}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold transition-colors"
                                      >
                                        <ExternalLink size={12} /> Portfolio
                                      </a>
                                    )}
                                  </div>
                                </td>

                                <td className="py-4 px-4">
                                  <span
                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${
                                      statusLabel === "Selected"
                                        ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                        : statusLabel === "Rejected"
                                        ? "bg-rose-50 text-rose-700 border-rose-200"
                                        : "bg-amber-50 text-amber-700 border-amber-200"
                                    }`}
                                  >
                                    {statusLabel}
                                  </span>
                                </td>

                                <td className="py-4 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                                  <div className="inline-flex items-center gap-1.5">
                                    {statusLabel !== "Selected" && (
                                      <button
                                        type="button"
                                        onClick={() => updateStatus(application._id, "Selected")}
                                        className="p-1.5 rounded-lg border border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-colors"
                                        title="Select Candidate"
                                      >
                                        <CheckCircle2 size={15} />
                                      </button>
                                    )}
                                    {statusLabel !== "Rejected" && (
                                      <button
                                        type="button"
                                        onClick={() => updateStatus(application._id, "Rejected")}
                                        className="p-1.5 rounded-lg border border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 transition-colors"
                                        title="Reject Candidate"
                                      >
                                        <XCircle size={15} />
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => setSelectedApplicant(application)}
                                      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors"
                                    >
                                      Review
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* === CARDS VIEW === */}
                {applicantViewMode === "cards" && filteredApplicants.length > 0 && (
                  <div className="grid md:grid-cols-2 gap-5">
                    {filteredApplicants.map((application) => {
                      const resumeList = Array.isArray(application.resume)
                        ? application.resume
                        : application.resume
                        ? [application.resume]
                        : [];
                      const statusLabel = application.status || "Pending";

                      return (
                        <div
                          key={application._id}
                          onClick={() => setSelectedApplicant(application)}
                          className="bg-white border border-slate-200 rounded-2xl p-6 cursor-pointer hover:border-blue-300 hover:shadow-md transition-all group flex flex-col"
                        >
                          <div className="flex items-start justify-between gap-3 mb-4">
                            <div className="flex items-center gap-3.5 min-w-0">
                              <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-lg shrink-0">
                                {application.name?.charAt(0).toUpperCase() || "C"}
                              </div>
                              <div className="min-w-0">
                                <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-600 transition-colors truncate">
                                  {application.name}
                                </h3>
                                <p className="text-xs font-medium text-slate-500 truncate flex items-center gap-1 mt-0.5">
                                  <Mail size={12} className="shrink-0" /> {application.usermail}
                                </p>
                              </div>
                            </div>

                            <span
                              className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                                statusLabel === "Selected"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                  : statusLabel === "Rejected"
                                  ? "bg-rose-50 text-rose-700 border-rose-200"
                                  : "bg-amber-50 text-amber-700 border-amber-200"
                              }`}
                            >
                              {statusLabel}
                            </span>
                          </div>

                          <div className="space-y-2 text-xs text-slate-600 mb-4">
                            <div className="flex items-center gap-2">
                              <Briefcase size={14} className="text-blue-600 shrink-0" />
                              <span className="font-semibold text-slate-800 truncate">
                                {application.jobId?.title || "N/A"}
                              </span>
                              {application.jobId?.workMode && (
                                <span className="px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 text-[11px] font-medium">
                                  {application.jobId.workMode}
                                </span>
                              )}
                            </div>
                            <div className="flex flex-wrap items-center gap-4">
                              {application.location && (
                                <span className="inline-flex items-center gap-1.5">
                                  <MapPin size={13} className="text-slate-400" />
                                  {application.location}
                                </span>
                              )}
                              {application.createdAt && (
                                <span className="inline-flex items-center gap-1.5 text-slate-500">
                                  <Calendar size={13} className="text-slate-400" />
                                  {new Date(application.createdAt).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              )}
                            </div>
                          </div>

                          {application.coverletter && (
                            <p className="text-xs text-slate-500 bg-slate-50 border border-slate-100 rounded-xl p-3 mb-4 line-clamp-2">
                              {application.coverletter}
                            </p>
                          )}

                          <div
                            className="mt-auto pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-center gap-2">
                              {resumeList[0] && (
                                <a
                                  href={`${serverURL}/uploads/resumes/${resumeList[0]}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 text-xs font-semibold transition-colors"
                                >
                                  <FileText size={12} /> Resume
                                </a>
                              )}
                              {application.portfolio && (
                                <a
                                  href={application.portfolio}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 hover:bg-slate-200 text-xs font-semibold transition-colors"
                                >
                                  <ExternalLink size={12} /> Portfolio
                                </a>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              {statusLabel !== "Rejected" && (
                                <button
                                  type="button"
                                  onClick={() => updateStatus(application._id, "Rejected")}
                                  className="px-2.5 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
                                >
                                  Reject
                                </button>
                              )}
                              {statusLabel !== "Selected" && (
                                <button
                                  type="button"
                                  onClick={() => updateStatus(application._id, "Selected")}
                                  className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors"
                                >
                                  Select
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setSelectedApplicant(application)}
                                className="px-2.5 py-1 rounded-lg text-blue-600 hover:bg-blue-50 text-xs font-bold inline-flex items-center gap-1"
                              >
                                Details <ArrowRight size={13} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {filteredApplicants.length === 0 && (
                  <div className="bg-white border-2 border-dashed border-slate-200 rounded-2xl p-16 text-center text-slate-500">
                    <Users size={48} className="mx-auto mb-4 text-slate-300" strokeWidth={1.5} />
                    <p className="text-xl font-bold text-slate-800">No applications found</p>
                    <p className="text-sm mt-2 text-slate-500">
                      Try clearing your search or switching role/status filters.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Post / Edit Job Modal */}
      {showJobModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[92vh] flex flex-col border border-slate-200 overflow-hidden">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0">
              <div>
                <h2 className="text-xl font-bold text-slate-900">
                  {editingJobId ? "Edit Job Details" : "Post New Job"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select from dropdowns or type custom options. Fields marked with * are required to publish.
                </p>
              </div>
              <button
                onClick={closeJobModal}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Close"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Scrollable Form Body */}
            <div className="p-6 overflow-y-auto space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Job Title */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Job Title <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Briefcase size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={jobData.title}
                      onChange={(e) => {
                        setJobData({ ...jobData, title: e.target.value });
                        if (formErrors.title) setFormErrors({ ...formErrors, title: "" });
                      }}
                      placeholder="e.g. Senior Frontend Developer"
                      className={`w-full rounded-xl border bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 ${
                        formErrors.title
                          ? "border-rose-400 ring-rose-500/15"
                          : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15"
                      }`}
                    />
                  </div>
                  {formErrors.title && (
                    <p className="mt-1 text-xs font-medium text-rose-500">{formErrors.title}</p>
                  )}
                </div>

                {/* Department (Typeable Dropdown) */}
                <TypeableDropdown
                  label="Department"
                  required
                  options={DEPARTMENT_OPTIONS}
                  value={jobData.department}
                  onChange={(val) => {
                    setJobData({ ...jobData, department: val });
                    if (formErrors.department) setFormErrors({ ...formErrors, department: "" });
                  }}
                  placeholder="Select or type department..."
                  error={formErrors.department}
                />

                {/* Location */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Location <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={jobData.location}
                      onChange={(e) => {
                        setJobData({ ...jobData, location: e.target.value });
                        if (formErrors.location) setFormErrors({ ...formErrors, location: "" });
                      }}
                      placeholder="e.g. Kochi / Bengaluru / Remote"
                      className={`w-full rounded-xl border bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 ${
                        formErrors.location
                          ? "border-rose-400 ring-rose-500/15"
                          : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15"
                      }`}
                    />
                  </div>
                  {formErrors.location && (
                    <p className="mt-1 text-xs font-medium text-rose-500">{formErrors.location}</p>
                  )}
                </div>

                {/* Work Mode (Typeable Dropdown) */}
                <TypeableDropdown
                  label="Work Mode"
                  required
                  options={WORK_MODE_OPTIONS}
                  value={jobData.workMode}
                  onChange={(val) => {
                    setJobData({ ...jobData, workMode: val });
                    if (formErrors.workMode) setFormErrors({ ...formErrors, workMode: "" });
                  }}
                  placeholder="Select or type work mode..."
                  error={formErrors.workMode}
                />

                {/* Job Type (Typeable Dropdown) */}
                <TypeableDropdown
                  label="Job Type"
                  required
                  options={JOB_TYPE_OPTIONS}
                  value={jobData.type}
                  onChange={(val) => {
                    setJobData({ ...jobData, type: val });
                    if (formErrors.type) setFormErrors({ ...formErrors, type: "" });
                  }}
                  placeholder="Select or type job type..."
                  error={formErrors.type}
                />

                {/* Experience (Typeable Dropdown) */}
                <TypeableDropdown
                  label="Experience"
                  required
                  options={EXPERIENCE_OPTIONS}
                  value={jobData.experience}
                  onChange={(val) => {
                    setJobData({ ...jobData, experience: val });
                    if (formErrors.experience) setFormErrors({ ...formErrors, experience: "" });
                  }}
                  placeholder="Select or type experience..."
                  error={formErrors.experience}
                />

                {/* Salary Type (Typeable Dropdown) */}
                <TypeableDropdown
                  label="Salary Type"
                  required
                  options={SALARY_TYPE_OPTIONS}
                  value={jobData.salaryType}
                  onChange={(val) => {
                    setJobData({ ...jobData, salaryType: val });
                    if (formErrors.salaryType) setFormErrors({ ...formErrors, salaryType: "" });
                  }}
                  placeholder="Select or type salary type..."
                  error={formErrors.salaryType}
                />

                {/* Salary */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Salary {jobData.salaryType !== "Unpaid Internship" && <span className="text-rose-500">*</span>}
                  </label>
                  <div className="relative">
                    <DollarSign size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={jobData.salary}
                      onChange={(e) => {
                        setJobData({ ...jobData, salary: e.target.value });
                        if (formErrors.salary) setFormErrors({ ...formErrors, salary: "" });
                      }}
                      placeholder={
                        jobData.salaryType === "Unpaid Internship"
                          ? "Unpaid (optional stipend note)"
                          : "e.g. 6 - 10 LPA / $1200 per month"
                      }
                      className={`w-full rounded-xl border bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 ${
                        formErrors.salary
                          ? "border-rose-400 ring-rose-500/15"
                          : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15"
                      }`}
                    />
                  </div>
                  {formErrors.salary && (
                    <p className="mt-1 text-xs font-medium text-rose-500">{formErrors.salary}</p>
                  )}
                </div>

                {/* Vacancies */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Vacancies <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={jobData.vacancies}
                    onChange={(e) => {
                      setJobData({ ...jobData, vacancies: e.target.value });
                      if (formErrors.vacancies) setFormErrors({ ...formErrors, vacancies: "" });
                    }}
                    placeholder="Number of openings"
                    className={`w-full rounded-xl border bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 ${
                      formErrors.vacancies
                        ? "border-rose-400 ring-rose-500/15"
                        : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15"
                    }`}
                  />
                  {formErrors.vacancies && (
                    <p className="mt-1 text-xs font-medium text-rose-500">{formErrors.vacancies}</p>
                  )}
                </div>

                {/* Qualification / Education (Typeable Dropdown) */}
                <TypeableDropdown
                  label="Qualification / Education"
                  required
                  options={EDUCATION_OPTIONS}
                  value={jobData.qualification}
                  onChange={(val) => {
                    setJobData({ ...jobData, qualification: val });
                    if (formErrors.qualification) setFormErrors({ ...formErrors, qualification: "" });
                  }}
                  placeholder="Select or type education..."
                  error={formErrors.qualification}
                />

                {/* Application Deadline (Date Picker) */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                    Application Deadline <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input
                      type="date"
                      value={jobData.applicationDeadline}
                      onChange={(e) => {
                        setJobData({ ...jobData, applicationDeadline: e.target.value });
                        if (formErrors.applicationDeadline) {
                          setFormErrors({ ...formErrors, applicationDeadline: "" });
                        }
                      }}
                      className={`w-full rounded-xl border bg-slate-50 pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 ${
                        formErrors.applicationDeadline
                          ? "border-rose-400 ring-rose-500/15"
                          : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15"
                      }`}
                    />
                  </div>
                  {formErrors.applicationDeadline && (
                    <p className="mt-1 text-xs font-medium text-rose-500">
                      {formErrors.applicationDeadline}
                    </p>
                  )}
                </div>

                {/* Job Status (Typeable Dropdown) */}
                <TypeableDropdown
                  label="Job Status"
                  options={JOB_STATUS_OPTIONS}
                  value={jobData.status}
                  onChange={(val) => setJobData({ ...jobData, status: val })}
                  placeholder="Select status..."
                />
              </div>

              {/* Multi-Select: Skills */}
              <MultiSelectTags
                label="Skills"
                required
                options={SKILL_SUGGESTIONS}
                value={jobData.skills}
                onChange={(vals) => {
                  setJobData({ ...jobData, skills: vals });
                  if (formErrors.skills) setFormErrors({ ...formErrors, skills: "" });
                }}
                placeholder="Search or type skill and press Enter..."
                error={formErrors.skills}
              />

              {/* Multi-Select: Benefits */}
              <MultiSelectTags
                label="Benefits"
                options={BENEFIT_SUGGESTIONS}
                value={jobData.benefits}
                onChange={(vals) => setJobData({ ...jobData, benefits: vals })}
                placeholder="Search or type benefit and press Enter..."
              />

              {/* Role Description */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Job Description <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <AlignLeft size={16} className="absolute left-3.5 top-3.5 text-slate-400" />
                  <textarea
                    rows={4}
                    value={jobData.description}
                    onChange={(e) => {
                      setJobData({ ...jobData, description: e.target.value });
                      if (formErrors.description) setFormErrors({ ...formErrors, description: "" });
                    }}
                    placeholder="Describe responsibilities, requirements, and perks..."
                    className={`w-full rounded-xl border bg-slate-50 pl-10 pr-4 py-3 text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 resize-y ${
                      formErrors.description
                        ? "border-rose-400 ring-rose-500/15"
                        : "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/15"
                    }`}
                  />
                </div>
                {formErrors.description && (
                  <p className="mt-1 text-xs font-medium text-rose-500">{formErrors.description}</p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
              <button
                type="button"
                onClick={closeJobModal}
                disabled={savingJob}
                className="px-5 py-2.5 rounded-xl font-semibold border border-slate-300 text-slate-700 hover:bg-white transition-colors text-sm"
              >
                Cancel
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={savingJob}
                  onClick={() => handleSaveJob("Draft")}
                  className="px-5 py-2.5 rounded-xl font-semibold border border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 transition-colors text-sm inline-flex items-center gap-2 disabled:opacity-60"
                >
                  <FileEdit size={16} />
                  {savingJob ? "Saving..." : "Save as Draft"}
                </button>

                {editingJobId && (jobData.status === "Paused" || jobData.status === "Closed") && (
                  <button
                    type="button"
                    disabled={savingJob}
                    onClick={() => handleSaveJob(jobData.status)}
                    className="px-5 py-2.5 rounded-xl font-semibold bg-slate-800 hover:bg-slate-900 text-white transition-colors text-sm inline-flex items-center gap-2 disabled:opacity-60"
                  >
                    Save as {jobData.status}
                  </button>
                )}

                <button
                  type="button"
                  disabled={savingJob}
                  onClick={() => handleSaveJob("Published")}
                  className="px-6 py-2.5 rounded-xl font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors text-sm inline-flex items-center gap-2 shadow-sm disabled:opacity-60"
                >
                  <CheckCircle2 size={16} />
                  {savingJob
                    ? "Publishing..."
                    : editingJobId
                    ? "Update & Publish"
                    : "Publish Job"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Applicant Detail Modal */}
      {selectedApplicant && (() => {
        const resumeFiles = Array.isArray(selectedApplicant.resume)
          ? selectedApplicant.resume
          : selectedApplicant.resume
          ? [selectedApplicant.resume]
          : [];
        const currentStatus = selectedApplicant.status || "Pending Review";
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-[620px] max-w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
              <div className="bg-slate-900 text-white p-6 relative shrink-0">
                <button
                  onClick={() => setSelectedApplicant(null)}
                  className="absolute top-5 right-5 text-slate-400 hover:text-white hover:bg-white/10 p-1.5 rounded-lg transition-colors"
                >
                  <X size={20} />
                </button>

                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-white font-bold text-2xl shrink-0">
                    {selectedApplicant.name?.charAt(0).toUpperCase() || "C"}
                  </div>
                  <div className="min-w-0 pr-8">
                    <span
                      className={`inline-block mb-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                        selectedApplicant.status === "Selected"
                          ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                          : selectedApplicant.status === "Rejected"
                          ? "bg-rose-500/20 text-rose-300 border border-rose-400/30"
                          : "bg-amber-500/20 text-amber-300 border border-amber-400/30"
                      }`}
                    >
                      {currentStatus}
                    </span>
                    <h2 className="text-xl font-bold text-white truncate">
                      {selectedApplicant.name}
                    </h2>
                    <p className="text-slate-300 text-sm truncate flex items-center gap-1.5 mt-0.5">
                      <Mail size={13} /> {selectedApplicant.usermail}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-6 overflow-y-auto space-y-5 text-sm">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      Applied Position
                    </p>
                    <p className="font-bold text-slate-900">
                      {selectedApplicant.jobId?.title || "N/A"}
                    </p>
                    {(selectedApplicant.jobId?.department || selectedApplicant.jobId?.workMode) && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        {[selectedApplicant.jobId?.department, selectedApplicant.jobId?.workMode]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                  </div>

                  <div className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      Location & Applied Date
                    </p>
                    <p className="font-semibold text-slate-800">
                      {selectedApplicant.location || "Not Provided"}
                    </p>
                    {selectedApplicant.createdAt && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        Applied on{" "}
                        {new Date(selectedApplicant.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    )}
                  </div>
                </div>

                {selectedApplicant.coverletter && (
                  <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                      Cover Letter / Note
                    </p>
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap text-sm">
                      {selectedApplicant.coverletter}
                    </p>
                  </div>
                )}

                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Attachments & Links
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {resumeFiles.map((file, idx) => (
                      <a
                        key={`${file}-${idx}`}
                        href={`${serverURL}/uploads/resumes/${file}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 text-blue-700 font-semibold px-4 py-2.5 rounded-xl hover:bg-blue-100 transition-colors"
                      >
                        <FileText size={16} />
                        {resumeFiles.length > 1 ? `Download Resume ${idx + 1}` : "Download Resume"}
                      </a>
                    ))}

                    {selectedApplicant.portfolio && (
                      <a
                        href={selectedApplicant.portfolio}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-white border border-slate-300 text-slate-700 font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-50 transition-colors"
                      >
                        <ExternalLink size={16} />
                        View Portfolio
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setSelectedApplicant(null)}
                  className="px-4 py-2 text-slate-600 hover:text-slate-900 font-semibold text-sm"
                >
                  Close
                </button>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => updateStatus(selectedApplicant._id, "Rejected")}
                    className="px-5 py-2.5 bg-white border border-rose-200 text-rose-600 font-semibold rounded-xl hover:bg-rose-50 transition-colors inline-flex items-center gap-1.5"
                  >
                    <XCircle size={16} /> Reject
                  </button>
                  <button
                    onClick={() => updateStatus(selectedApplicant._id, "Selected")}
                    className="px-5 py-2.5 bg-emerald-600 text-white font-semibold rounded-xl hover:bg-emerald-700 transition-colors inline-flex items-center gap-1.5 shadow-sm"
                  >
                    <CheckCircle2 size={16} /> Select Candidate
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Delete Confirmation Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full border border-slate-200 shadow-xl">
            <div className="flex flex-col items-center text-center mb-6">
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4">
                <Trash2 size={20} className="text-red-600" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Delete Job Posting?</h3>
              <p className="text-slate-500 text-sm mt-1">This will permanently remove the job and all associated applicant data.</p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setDeleteModal({ show: false, jobId: null })}
                className="flex-1 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteJob}
                className="flex-1 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(editConfirmJob)}
        variant="light"
        tone="primary"
        icon="edit"
        title="Edit job posting?"
        message={`Do you want to open the editor for "${editConfirmJob?.title || "this job"}"?`}
        confirmText="Yes, Edit"
        onCancel={() => setEditConfirmJob(null)}
        onConfirm={() => {
          const target = editConfirmJob;
          setEditConfirmJob(null);
          if (target) openEditJobModal(target);
        }}
      />

      <ConfirmDialog
        open={Boolean(closeConfirmJob)}
        variant="light"
        tone="warning"
        icon="alert"
        title="Close this job posting?"
        message={`Candidates will no longer be able to apply to "${closeConfirmJob?.title || "this job"}".`}
        confirmText="Yes, Close Job"
        onCancel={() => setCloseConfirmJob(null)}
        onConfirm={() => {
          const target = closeConfirmJob;
          setCloseConfirmJob(null);
          if (target) handleQuickStatusChange(target, "Closed");
        }}
      />

      <ConfirmDialog
        open={logoutConfirm}
        variant="light"
        tone="danger"
        icon="logout"
        title="Log out of Company Portal?"
        message="Are you sure you want to sign out of your employer account?"
        confirmText="Yes, Logout"
        onCancel={() => setLogoutConfirm(false)}
        onConfirm={confirmCompanyLogout}
      />
    </div>
  );
}