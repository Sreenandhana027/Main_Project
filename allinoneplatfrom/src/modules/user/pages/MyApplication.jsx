import { useEffect, useMemo, useState } from "react";
import {
    FileText,
    Mail,
    MapPin,
    Link2,
    ArrowLeft,
    Briefcase,
    X,
    ExternalLink,
    Calendar,
} from "lucide-react";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { getMyApplicationsAPI } from "../../../services/AllAPI";
import { serverURL } from "../../../services/serverURL";
import { Link, useNavigate } from "react-router-dom";
import BrandLogo from "../../../components/BrandLogo";
import Footer from "../../../components/Footer";
import { navigateBack } from "../../../utils/navigationHistory";
import { MobileListToggle, useMobileVisibleItems } from "../../../components/ExpandableContent";

function sortApplicationsNewestFirst(list) {
    return [...list].sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        if (timeA !== timeB) return timeB - timeA;
        return String(b._id || "").localeCompare(String(a._id || ""));
    });
}

function formatAppliedDate(dateStr) {
    if (!dateStr) return "Recently";
    return new Date(dateStr).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export default function MyApplication() {
    const navigate = useNavigate();
    const [applications, setApplications] = useState([]);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState("all"); // "all" | "review" | "selected" | "rejected"
    const [letterModalApp, setLetterModalApp] = useState(null);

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

    const { reviewList, selectedList, rejectedList } = useMemo(() => {
        const review = [];
        const selected = [];
        const rejected = [];
        for (const app of applications) {
            const st = (app.status || "").toLowerCase();
            if (st === "selected") selected.push(app);
            else if (st === "rejected") rejected.push(app);
            else review.push(app);
        }
        return { reviewList: review, selectedList: selected, rejectedList: rejected };
    }, [applications]);

    const visibleApplications = useMemo(() => {
        if (activeTab === "review") return reviewList;
        if (activeTab === "selected") return selectedList;
        if (activeTab === "rejected") return rejectedList;
        return applications;
    }, [activeTab, applications, reviewList, selectedList, rejectedList]);

    const {
        visibleItems: displayedApplications,
        hasMore: hasMoreApps,
        isExpandedAll: isAllAppsVisible,
        remainingCount: remainingAppsCount,
        showMore: showMoreApps,
        showLess: showLessApps,
    } = useMobileVisibleItems(visibleApplications, 4, 4);

    const getStatusMeta = (app) => {
        const st = (app.status || "").toLowerCase();
        const company = app.jobId?.companyName || app.companyName || "Recruiting";
        if (st === "selected") {
            return {
                label: "Selected",
                pillClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
                dotClass: "bg-emerald-500",
                note: `Congratulations — ${company} selected your application for the next step`,
                bars: ["bg-[#7A1C24]", "bg-[#7A1C24]", "bg-emerald-600", "bg-emerald-600"],
            };
        }
        if (st === "rejected") {
            return {
                label: "Not selected",
                pillClass: "bg-rose-50 text-rose-700 border-rose-200",
                dotClass: "bg-rose-500",
                note: `Decision finalized by ${company} recruiting team`,
                bars: ["bg-[#7A1C24]", "bg-[#7A1C24]", "bg-gray-200", "bg-rose-500"],
            };
        }
        return {
            label: "Under review",
            pillClass: "bg-amber-50 text-amber-800 border-amber-200",
            dotClass: "bg-amber-500",
            note: "Hiring team is reviewing your application letter and resume",
            bars: ["bg-[#7A1C24]", "bg-amber-600", "bg-gray-200", "bg-gray-200"],
        };
    };

    const TopNavbar = () => (
        <header className="bg-[#FFFDF9] border-b border-[#E4DEC9] sticky top-0 z-40 w-full">
            <div className="w-full px-4 sm:px-8 lg:px-12 h-16 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigateBack(navigate, "/jobs")}
                        aria-label="Go back"
                        className="p-2 rounded-lg border border-[#E4DEC9] text-gray-600 hover:border-[#D4B16A] hover:text-[#7A1C24] hover:bg-gray-50 transition-colors"
                    >
                        <ArrowLeft className="w-4 h-4" />
                    </button>
                    <Link to="/jobs" className="focus:outline-none">
                        <BrandLogo
                            size={30}
                            textClassName="text-lg sm:text-xl font-bold tracking-tight text-gray-900"
                            accentClassName="text-[#7A1C24]"
                        />
                    </Link>
                </div>
            </div>
        </header>
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F5F2EB] flex flex-col">
                <TopNavbar />
                <div className="flex-1 flex items-center justify-center">
                    <div className="flex items-center gap-3 text-gray-600">
                        <AiOutlineLoading3Quarters className="animate-spin text-xl text-[#7A1C24]" />
                        <span className="text-sm font-medium">Loading your applications...</span>
                    </div>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-[#F5F2EB] flex flex-col">
                <TopNavbar />
                <div className="flex-1 flex items-center justify-center px-4">
                    <div className="bg-[#FFFDF9] border border-red-200 rounded-xl px-8 py-10 text-center max-w-md shadow-xs">
                        <div className="w-11 h-11 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600 font-bold">
                            !
                        </div>
                        <p className="text-red-600 text-sm font-medium">{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    if (applications.length === 0) {
        return (
            <div className="min-h-screen bg-[#F5F2EB] flex flex-col">
                <TopNavbar />
                <div className="flex-1 flex items-center justify-center px-4">
                    <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl px-8 py-14 text-center max-w-md shadow-2xs">
                        <Briefcase size={38} className="mx-auto mb-4 text-[#7A1C24]/70" strokeWidth={1.5} />
                        <h2 className="text-gray-900 font-semibold text-xl">No applied jobs yet</h2>
                        <p className="text-gray-500 text-sm mt-2 mb-6">
                            Explore open roles and submit an application to track your stages here.
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate("/jobs")}
                            className="px-5 py-2.5 rounded-lg bg-[#7A1C24] hover:bg-[#5E1319] text-white font-semibold text-sm transition-colors"
                        >
                            Browse vacancies
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const stages = ["Applied", "In review", "Interview", "Decision"];

    return (
        <div className="min-h-screen bg-[#F5F2EB] text-gray-900 flex flex-col">
            <TopNavbar />

            <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-8 sm:py-10">
                {/* Page Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-6">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-gray-900">
                            Applied jobs
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Track your application stages, review submitted letters, and prepare for upcoming interviews.
                        </p>
                    </div>

                    <Link
                        to="/jobs"
                        className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-[#FFFDF9] border border-[#E4DEC9] text-xs sm:text-sm font-semibold text-gray-800 hover:bg-gray-50 hover:border-gray-300 shadow-2xs transition-colors shrink-0 w-fit"
                    >
                        Browse vacancies
                    </Link>
                </div>

                {/* 3-Column Metric Stat Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-7">
                    <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl px-5 py-4 shadow-2xs">
                        <p className="text-2xl font-bold text-gray-900">{applications.length}</p>
                        <p className="text-xs text-gray-500 mt-1">Active applications</p>
                    </div>
                    <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl px-5 py-4 shadow-2xs">
                        <p className="text-2xl font-bold text-gray-900">{selectedList.length}</p>
                        <p className="text-xs text-gray-500 mt-1">Selected</p>
                    </div>
                    <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl px-5 py-4 shadow-2xs">
                        <p className="text-2xl font-bold text-gray-900">{reviewList.length}</p>
                        <p className="text-xs text-gray-500 mt-1">Under review</p>
                    </div>
                </div>

                {/* Filter Underline Tabs */}
                <div className="flex flex-wrap items-center gap-6 border-b border-[#E4DEC9] mb-6 text-xs sm:text-sm">
                    {[
                        { key: "all", label: `All applications (${applications.length})` },
                        { key: "selected", label: `Selected (${selectedList.length})` },
                        { key: "review", label: `Under review (${reviewList.length})` },
                        ...(rejectedList.length > 0
                            ? [{ key: "rejected", label: `Not selected (${rejectedList.length})` }]
                            : []),
                    ].map((tab) => {
                        const isActive = activeTab === tab.key;
                        return (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => setActiveTab(tab.key)}
                                className={`pb-3 -mb-px font-medium transition-colors border-b-2 ${
                                    isActive
                                        ? "border-[#7A1C24] text-gray-900 font-semibold"
                                        : "border-transparent text-gray-500 hover:text-gray-800"
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Application Cards List */}
                <div className="space-y-4">
                    {displayedApplications.map((app) => {
                        const meta = getStatusMeta(app);
                        const shortCode = `APP-${String(app._id || "").slice(-4).toUpperCase()}`;
                        const company = app.jobId?.companyName || app.companyName || "Company";
                        const loc = app.location || app.jobId?.location || "Remote";
                        const modeOrType = [app.jobId?.workMode, app.jobId?.type].filter(Boolean).join(" · ");

                        return (
                            <div
                                key={app._id}
                                className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-5 sm:p-6 shadow-2xs hover:border-gray-300 transition-colors"
                            >
                                {/* Top Meta Row */}
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <h2 className="text-base sm:text-lg font-semibold text-gray-900">
                                                {app.jobId?.title || "Job Role"}
                                            </h2>
                                            <span
                                                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${meta.pillClass}`}
                                            >
                                                <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
                                                {meta.label}
                                            </span>
                                        </div>

                                        <p className="text-xs text-gray-500 mt-1">
                                            {company} · {loc}
                                            {modeOrType ? ` · ${modeOrType}` : ""}
                                        </p>
                                    </div>

                                    <div className="sm:text-right shrink-0">
                                        <p className="text-[11px] font-mono text-gray-400">{shortCode}</p>
                                        <p className="text-xs text-gray-500 mt-0.5">
                                            Applied {formatAppliedDate(app.createdAt)}
                                        </p>
                                    </div>
                                </div>

                                {/* 4-Segment Progress Bar */}
                                <div className="grid grid-cols-4 gap-2.5 mt-5">
                                    {stages.map((stage, idx) => (
                                        <div key={stage}>
                                            <div className={`h-1.5 w-full rounded-full ${meta.bars[idx]}`} />
                                            <p
                                                className={`mt-1.5 text-[11px] font-medium ${
                                                    meta.bars[idx] !== "bg-gray-200"
                                                        ? "text-gray-800 font-semibold"
                                                        : "text-gray-400"
                                                }`}
                                            >
                                                {stage}
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {/* Bottom Actions Row */}
                                <div className="mt-5 pt-4 border-t border-[#EFE9DC] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <p className="text-xs text-gray-500">{meta.note}</p>

                                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => setLetterModalApp(app)}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#E4DEC9] text-xs font-semibold text-gray-700 hover:bg-gray-50 hover:border-gray-300 transition-colors"
                                        >
                                            <FileText size={13} className="text-gray-500" />
                                            View application letter
                                        </button>

                                        {app.jobId?._id && (
                                            <Link
                                                to={`/jobdetails/${app.jobId._id}`}
                                                className="inline-flex items-center justify-center px-3 py-1.5 rounded-lg bg-[#FFFDF9] border border-[#E4DEC9] text-xs font-semibold text-gray-800 hover:bg-gray-50 hover:border-gray-300 transition-colors"
                                            >
                                                View role
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                    {visibleApplications.length === 0 && (
                        <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-xl p-10 text-center text-sm text-gray-500">
                            No applications in this status tab.
                        </div>
                    )}
                </div>
                <MobileListToggle
                    hasMore={hasMoreApps}
                    isExpandedAll={isAllAppsVisible}
                    remainingCount={remainingAppsCount}
                    onShowMore={showMoreApps}
                    onShowLess={showLessApps}
                    moreLabel="Show more applications"
                    lessLabel="Show fewer applications"
                />
            </main>

            {/* Unified Footer */}
            <div className="mt-12">
                <Footer />
            </div>

            {/* Application Letter & Attachments Modal */}
            {letterModalApp && (() => {
                const resumeList = Array.isArray(letterModalApp.resume)
                    ? letterModalApp.resume
                    : letterModalApp.resume
                    ? [letterModalApp.resume]
                    : [];
                return (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs flex items-center justify-center z-50 p-4">
                        <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl shadow-xl w-full max-w-lg max-h-[88vh] flex flex-col overflow-hidden">
                            <div className="px-6 py-4 border-b border-[#E4DEC9] flex items-start justify-between gap-4">
                                <div>
                                    <p className="text-[11px] font-mono text-gray-400">
                                        APP-{String(letterModalApp._id || "").slice(-4).toUpperCase()}
                                    </p>
                                    <h3 className="text-lg font-semibold text-gray-900">
                                        {letterModalApp.jobId?.title || "Submitted Application"}
                                    </h3>
                                    <p className="text-xs text-gray-500">
                                        {letterModalApp.jobId?.companyName || letterModalApp.companyName || "Company"}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setLetterModalApp(null)}
                                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100"
                                >
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="p-6 overflow-y-auto space-y-5 text-sm">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                                    <div className="bg-gray-50 border border-[#E4DEC9] rounded-lg p-3">
                                        <p className="text-gray-400 uppercase font-semibold tracking-wider text-[10px]">
                                            Applicant Email
                                        </p>
                                        <p className="text-gray-800 font-medium mt-1 flex items-center gap-1.5">
                                            <Mail size={12} className="text-[#7A1C24]" />
                                            {letterModalApp.usermail}
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 border border-[#E4DEC9] rounded-lg p-3">
                                        <p className="text-gray-400 uppercase font-semibold tracking-wider text-[10px]">
                                            Location &amp; Date
                                        </p>
                                        <p className="text-gray-800 font-medium mt-1 flex items-center gap-1.5">
                                            <MapPin size={12} className="text-[#7A1C24]" />
                                            {letterModalApp.location || letterModalApp.jobId?.location || "Remote"}
                                        </p>
                                        <p className="text-gray-500 mt-0.5 flex items-center gap-1.5">
                                            <Calendar size={12} />
                                            {formatAppliedDate(letterModalApp.createdAt)}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                                        Application / Cover Letter
                                    </p>
                                    <div className="bg-gray-50 border border-[#E4DEC9] rounded-xl p-4 text-gray-700 text-sm leading-relaxed whitespace-pre-wrap">
                                        {letterModalApp.coverletter?.trim()
                                            ? letterModalApp.coverletter
                                            : "No cover letter message was included with this application."}
                                    </div>
                                </div>

                                {(resumeList.length > 0 || letterModalApp.portfolio) && (
                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">
                                            Submitted Files &amp; Links
                                        </p>
                                        <div className="flex flex-wrap gap-2">
                                            {resumeList.map((file, idx) => (
                                                <a
                                                    key={`${file}-${idx}`}
                                                    href={`${serverURL}/uploads/resumes/${file}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] text-xs font-semibold hover:bg-[#F8ECEE] transition-colors"
                                                >
                                                    <FileText size={14} />
                                                    {resumeList.length > 1 ? `Resume ${idx + 1}` : "View Submitted Resume"}
                                                </a>
                                            ))}
                                            {letterModalApp.portfolio && (
                                                <a
                                                    href={letterModalApp.portfolio}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FFFDF9] border border-[#E4DEC9] text-gray-700 text-xs font-semibold hover:bg-gray-50 transition-colors"
                                                >
                                                    <Link2 size={14} /> Portfolio <ExternalLink size={12} />
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="px-6 py-3.5 bg-gray-50 border-t border-[#E4DEC9] flex items-center justify-end gap-2">
                                {letterModalApp.jobId?._id && (
                                    <Link
                                        to={`/jobdetails/${letterModalApp.jobId._id}`}
                                        className="px-4 py-2 rounded-lg bg-[#7A1C24] hover:bg-[#5E1319] text-white text-xs font-semibold transition-colors"
                                    >
                                        View Role Details
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    onClick={() => setLetterModalApp(null)}
                                    className="px-4 py-2 rounded-lg bg-[#FFFDF9] border border-[#E4DEC9] text-xs font-semibold text-gray-700 hover:bg-gray-100 transition-colors"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })()}
        </div>
    );
}
