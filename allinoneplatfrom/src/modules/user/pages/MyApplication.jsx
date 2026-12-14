import { useEffect, useState } from "react";
import {
    FileText,
    Mail,
    MapPin,
    Link2,
    ArrowLeft,
    Briefcase,
    Clock,
    XCircle,
    CheckCircle2
} from "lucide-react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getMyApplicationsAPI } from "../../../services/AllAPI";
import { serverURL } from "../../../services/serverURL";
import { Link, useNavigate } from "react-router-dom";
import BrandLogo from "../../../components/BrandLogo";
import { navigateBack } from "../../../utils/navigationHistory";

function sortApplicationsNewestFirst(list) {
    return [...list].sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (timeA !== timeB) return timeB - timeA;
        return String(b._id || "").localeCompare(String(a._id || ""));
    });
}

export default function MyApplication() {
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchApplications = async () => {
            try {
                const token = localStorage.getItem("userToken");
                if (!token) {
                    setError("Session expired. Please login again.");
                    setLoading(false);
                    return;
                }
                const reqHeader = { Authorization: `Bearer ${token}` };
                const res = await getMyApplicationsAPI(reqHeader);
                if (res.status === 200 && res.data.success) {
                    const list = Array.isArray(res.data.data) ? res.data.data : [];
                    setApplications(sortApplicationsNewestFirst(list));
                } else {
                    setError("Failed to load applications.");
                }
            } catch (err) {
                console.error(err);
                if (err.response?.status === 401) {
                    localStorage.removeItem("userToken");
                    localStorage.removeItem("user");
                    navigate("/auth");
                } else {
                    setError("Something went wrong while loading applications.");
                }
            } finally {
                setLoading(false);
            }
        };
        fetchApplications();
    }, [navigate]);

    const getStatusStyle = (status) => {
        switch (status?.toLowerCase()) {
            case "selected":
                return "bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200";
            case "rejected":
                return "bg-rose-50 text-rose-700 font-semibold border border-rose-200";
            default:
                return "bg-teal-50 text-teal-700 font-semibold border border-teal-200";
        }
    };

    const getStatusLabel = (status) => {
        switch (status?.toLowerCase()) {
            case "selected":
                return "Selected";
            case "rejected":
                return "Rejected";
            default:
                return "Application Sent";
        }
    };

    const steps = ["Applied", "In Process", "Result"];

    const getStepReached = (status) => {
        switch (status?.toLowerCase()) {
            case "selected":
            case "rejected":
                return 3;
            default:
                return 1;
        }
    };

    const TopNavbar = () => (
        <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-xs">
            <div className="max-w-7xl mx-auto px-5 py-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigateBack(navigate, "/jobs")}
                        aria-label="Go back"
                        className="p-2 rounded-xl border border-gray-200 text-gray-700 hover:border-teal-300 hover:text-teal-700 hover:bg-teal-50/60 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <Link to="/jobs" className="focus:outline-none">
                        <BrandLogo
                            size={34}
                            textClassName="text-xl sm:text-2xl font-bold tracking-tight text-gray-900"
                            accentClassName="text-teal-600"
                        />
                    </Link>
                </div>

                <Link
                    to="/jobs"
                    className="text-sm font-semibold text-teal-700 hover:text-teal-800 px-3.5 py-2 rounded-xl hover:bg-teal-50 transition-colors"
                >
                    Browse Jobs
                </Link>
            </div>
        </header>
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50 flex flex-col">
                <TopNavbar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="flex items-center gap-3 text-gray-600">
                        <AiOutlineLoading3Quarters className="animate-spin text-xl text-teal-600" />
                        <span className="font-medium">Loading your applications...</span>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50 flex flex-col">
                <TopNavbar />
                <div className="flex-1 flex items-center justify-center px-4">
                    <div className="bg-white border border-red-200 rounded-2xl px-8 py-10 text-center max-w-md shadow-sm">
                        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="text-red-600 text-xl font-bold">!</span>
                        </div>
                        <p className="text-red-600 font-medium">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    if (applications.length === 0) {
        return (
            <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50 flex flex-col">
                <TopNavbar />
                <div className="flex-1 flex items-center justify-center px-4">
                    <div className="bg-white border border-gray-200 rounded-2xl px-8 py-14 text-center max-w-md shadow-sm">
                        <Briefcase size={42} className="mx-auto mb-4 text-teal-600/60" strokeWidth={1.5} />
                        <p className="text-gray-900 font-bold text-xl">No applications yet</p>
                        <p className="text-gray-600 text-sm mt-2 mb-6">
                            Start applying to jobs to track your application progress here.
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate("/jobs")}
                            className="px-6 py-3 rounded-xl bg-linear-to-r from-teal-600 to-cyan-600 hover:from-teal-700 hover:to-cyan-700 text-white font-semibold text-sm shadow-md transition-all"
                        >
                            Explore Jobs →
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50 text-gray-900 pb-20">
            <TopNavbar />

            <div className="max-w-5xl mx-auto px-5 sm:px-6 lg:px-8 pt-10">
                {/* Page Header */}
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 pb-6 border-b border-gray-200">
                    <div>
                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-gray-900">
                            My <span className="bg-linear-to-r from-teal-600 to-cyan-600 bg-clip-text text-transparent">Applications</span>
                        </h1>
                        <p className="text-sm sm:text-base text-gray-600 mt-1.5">
                            Showing {applications.length} application{applications.length !== 1 ? "s" : ""} · Latest applied first
                        </p>
                    </div>
                </div>

                {/* Application Cards */}
                <div className="space-y-5">
                    {applications.map((app) => {
                        const stepReached = getStepReached(app.status);
                        const resumeFile = Array.isArray(app.resume) ? app.resume[0] : app.resume;

                        return (
                            <div
                                key={app._id}
                                className="bg-white rounded-2xl border border-gray-200 hover:border-teal-200 shadow-sm hover:shadow-md transition-all overflow-hidden"
                            >
                                {/* Card Header */}
                                <div className="p-5 sm:p-6 border-b border-gray-100">
                                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                        <div className="flex gap-4 items-start">
                                            <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center shrink-0">
                                                <Briefcase size={22} className="text-teal-600" strokeWidth={1.7} />
                                            </div>
                                            <div>
                                                <h2 className="font-bold text-gray-900 text-lg sm:text-xl leading-snug">
                                                    {app.jobId?.title || "Job Title"}
                                                </h2>
                                                <p className="text-sm font-medium text-teal-700 mt-0.5">
                                                    {app.jobId?.companyName || app.companyName || "Company"}
                                                </p>
                                                <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3">
                                                    <span className="inline-flex items-center gap-1.5 text-xs text-gray-600">
                                                        <MapPin size={13} className="text-teal-600" />
                                                        {app.location || app.jobId?.location || "Location not specified"}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1.5 text-xs text-gray-600">
                                                        <Clock size={13} className="text-teal-600" />
                                                        {app.createdAt
                                                            ? `Applied ${new Date(app.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`
                                                            : "Recently applied"}
                                                    </span>
                                                    <span className="inline-flex items-center gap-1.5 text-xs text-gray-600">
                                                        <Mail size={13} className="text-teal-600" />
                                                        {app.usermail}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="shrink-0">
                                            <span className={`inline-flex items-center gap-1.5 text-xs px-3.5 py-1.5 rounded-full ${getStatusStyle(app.status)}`}>
                                                <CheckCircle2 size={13} />
                                                {getStatusLabel(app.status)}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Progress Tracker */}
                                <div className="bg-gray-50/70 px-6 py-5 flex items-center justify-between border-b border-gray-100 relative">
                                    <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-200 -translate-y-1/2 -mt-2" />
                                    {steps.map((step, i) => {
                                        const isReached = i < stepReached;
                                        const isLast = i === steps.length - 1;
                                        const isRejected = app.status?.toLowerCase() === "rejected" && isLast;
                                        const isSelected = app.status?.toLowerCase() === "selected" && isLast;

                                        return (
                                            <div key={step} className="relative z-10 flex flex-col items-center flex-1">
                                                <div
                                                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 border-4 ${
                                                        isSelected
                                                            ? "bg-emerald-600 border-emerald-100"
                                                            : isRejected
                                                            ? "bg-rose-600 border-rose-100"
                                                            : isReached
                                                            ? "bg-teal-600 border-teal-100"
                                                            : "bg-white border-gray-200"
                                                    }`}
                                                >
                                                    {isRejected ? (
                                                        <XCircle size={14} className="text-white" />
                                                    ) : isReached ? (
                                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4">
                                                            <polyline points="20 6 9 17 4 12" />
                                                        </svg>
                                                    ) : (
                                                        <div className="w-2 h-2 rounded-full bg-gray-300" />
                                                    )}
                                                </div>
                                                <p
                                                    className={`text-[11px] font-semibold uppercase tracking-wide mt-2 ${
                                                        isSelected
                                                            ? "text-emerald-700"
                                                            : isRejected
                                                            ? "text-rose-700"
                                                            : isReached
                                                            ? "text-teal-700"
                                                            : "text-gray-400"
                                                    }`}
                                                >
                                                    {step === "Result" ? (isRejected ? "Rejected" : isSelected ? "Selected" : "Result") : step}
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Card Footer */}
                                <div className="px-5 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex gap-2 flex-wrap">
                                        {app.jobId?.department && (
                                            <span className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full border border-gray-200 font-medium">
                                                {app.jobId.department}
                                            </span>
                                        )}
                                        {app.jobId?.type && (
                                            <span className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full border border-gray-200 font-medium">
                                                {app.jobId.type}
                                            </span>
                                        )}
                                        {app.jobId?.workMode && (
                                            <span className="text-xs bg-indigo-50 text-indigo-700 px-3 py-1 rounded-full border border-indigo-100 font-medium">
                                                {app.jobId.workMode}
                                            </span>
                                        )}
                                        {app.jobId?.experience && (
                                            <span className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full border border-gray-200 font-medium">
                                                {app.jobId.experience}
                                            </span>
                                        )}
                                        {app.jobId?.qualification && (
                                            <span className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full border border-gray-200 font-medium">
                                                {app.jobId.qualification}
                                            </span>
                                        )}
                                        {app.jobId?.salary && (
                                            <span className="text-xs bg-teal-50 text-teal-700 px-3 py-1 rounded-full border border-teal-100 font-medium">
                                                {app.jobId.salary}{app.jobId.salaryType ? ` · ${app.jobId.salaryType}` : ""}
                                            </span>
                                        )}
                                        {app.jobId?.vacancies > 1 && (
                                            <span className="text-xs bg-gray-100 text-gray-700 px-3 py-1 rounded-full border border-gray-200 font-medium">
                                                {app.jobId.vacancies} Vacancies
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex items-center gap-4">
                                        {resumeFile && (
                                            <a
                                                href={`${serverURL}/uploads/resumes/${resumeFile}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs text-teal-700 font-semibold inline-flex items-center gap-1 hover:underline"
                                            >
                                                <FileText size={13} /> View Resume
                                            </a>
                                        )}
                                        {app.portfolio && (
                                            <a
                                                href={app.portfolio}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="text-xs text-teal-700 font-semibold inline-flex items-center gap-1 hover:underline"
                                            >
                                                <Link2 size={13} /> Portfolio
                                            </a>
                                        )}
                                        {app.jobId?._id && (
                                            <Link
                                                to={`/jobdetails/${app.jobId._id}`}
                                                className="text-xs font-semibold text-gray-700 hover:text-teal-700 transition-colors"
                                            >
                                                Job Details →
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
