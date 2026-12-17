import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import {
    MapPin,
    DollarSign,
    Clock,
    ArrowLeft,
    Building2,
    Briefcase,
    Calendar,
    ChevronRight,
    ShieldCheck,
    Send,
    CheckCircle2,
    GraduationCap,
    Laptop,
    Users,
    Sparkles,
    Lock
} from "lucide-react";
import { getMyApplicationsAPI, getSingleJobAPI } from "../../../services/AllAPI";
import CompanyHeader from "./CompanyHeader";
import Footer from "../../../components/Footer";
import { navigateBack } from "../../../utils/navigationHistory";
import { ExpandableText, useIsMobile } from "../../../components/ExpandableContent";

const JobDetails = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);
    const [alreadyApplied, setAlreadyApplied] = useState(false);
    const [showAllSkills, setShowAllSkills] = useState(false);
    const [showAllBenefits, setShowAllBenefits] = useState(false);
    const isMobile = useIsMobile();

    useEffect(() => {
        let active = true;
        setLoading(true);
        setNotFound(false);

        const fetchJob = async () => {
            try {
                const res = await getSingleJobAPI(id);
                if (!active) return;
                if (res.status === 200 && res.data && typeof res.data === "object") {
                    setJob(res.data);
                } else {
                    setNotFound(true);
                }
            } catch (err) {
                console.log(err);
                if (active) setNotFound(true);
            } finally {
                if (active) setLoading(false);
            }
        };

        const checkAlreadyApplied = async () => {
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
                if (res.status === 200 && res.data?.success && Array.isArray(res.data.data) && active) {
                    const applied = res.data.data.some(
                        (app) => String(app.jobId?._id || app.jobId) === String(id)
                    );
                    setAlreadyApplied(applied);
                }
            } catch (err) {
                console.log(err);
            }
        };

        fetchJob();
        checkAlreadyApplied();

        return () => {
            active = false;
        };
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50 flex flex-col">
                <CompanyHeader />
                <div className="flex-1 flex items-center justify-center px-4">
                    <div className="text-center">
                        <div className="w-12 h-12 border-4 border-[#7A1C24] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <p className="text-base font-medium text-gray-600">Loading career opportunity...</p>
                    </div>
                </div>
            </div>
        );
    }

    if (notFound || !job) {
        return (
            <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50 flex flex-col">
                <CompanyHeader />
                <div className="flex-1 flex items-center justify-center px-4">
                    <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
                        <Briefcase size={36} className="mx-auto text-gray-400 mb-3" />
                        <h2 className="text-xl font-bold text-gray-900">Job Not Found</h2>
                        <p className="text-sm text-gray-600 mt-2">
                            This job posting could not be loaded or may have been removed.
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate("/jobs")}
                            className="mt-6 px-5 py-2.5 bg-[#7A1C24] hover:bg-[#7A1C24] text-white rounded-xl text-sm font-semibold transition-colors"
                        >
                            Browse Open Jobs
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    if (job.status === "Draft") {
        return (
            <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50 flex flex-col">
                <CompanyHeader />
                <div className="flex-1 flex items-center justify-center px-4">
                    <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-8 max-w-md w-full text-center shadow-sm">
                        <Lock size={36} className="mx-auto text-amber-500 mb-3" />
                        <h2 className="text-xl font-bold text-gray-900">Job Not Published</h2>
                        <p className="text-sm text-gray-600 mt-2">
                            This job listing is currently in draft mode and not open for public view.
                        </p>
                        <button
                            type="button"
                            onClick={() => navigate("/jobs")}
                            className="mt-6 px-5 py-2.5 bg-[#7A1C24] hover:bg-[#7A1C24] text-white rounded-xl text-sm font-semibold transition-colors"
                        >
                            Browse Open Jobs
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-linear-to-br from-gray-50 via-white to-gray-50 text-gray-900">
            <CompanyHeader />

            {/* Breadcrumb / Back */}
            <div className="w-full px-4 sm:px-8 lg:px-12 pt-8 pb-6">
                <button
                    type="button"
                    onClick={() => navigateBack(navigate, "/jobs")}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] text-gray-700 hover:border-[#D4B16A] hover:text-[#7A1C24] font-semibold text-sm shadow-xs transition-all group"
                >
                    <ArrowLeft size={16} className="transition-transform group-hover:-translate-x-0.5" />
                    Back to Vacancies
                </button>
            </div>

            <main className="w-full px-4 sm:px-8 lg:px-12 pb-20 grid lg:grid-cols-3 gap-8">
                {/* LEFT COLUMN: Main Job Info */}
                <div className="lg:col-span-2">
                    <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-6 sm:p-8 md:p-10 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                            <div className="flex flex-wrap items-center gap-2.5">
                                <span className="px-3.5 py-1 bg-[#F8ECEE] text-[#7A1C24] text-xs font-semibold rounded-full border border-[#EFE1E3]">
                                    {job.type}
                                </span>
                                {job.workMode && (
                                    <span className="px-3.5 py-1 bg-indigo-50 text-indigo-700 text-xs font-semibold rounded-full border border-indigo-100 inline-flex items-center gap-1.5">
                                        <Laptop size={12} />
                                        {job.workMode}
                                    </span>
                                )}
                                <span className="inline-flex items-center gap-1.5 text-gray-500 text-xs font-medium">
                                    <Calendar size={13} className="text-[#7A1C24]" />
                                    {job.applicationDeadline
                                        ? `Apply before ${String(job.applicationDeadline).slice(0, 10)}`
                                        : "Posted recently"}
                                </span>
                            </div>

                            {alreadyApplied && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-semibold">
                                    <CheckCircle2 size={14} />
                                    Applied
                                </span>
                            )}
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 tracking-tight leading-tight">
                            {job.title}
                        </h1>

                        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-gray-600 pb-8 border-b border-[#E4DEC9]">
                            {job.companyName && (
                                <span className="inline-flex items-center gap-2 font-semibold text-gray-800">
                                    <Briefcase size={16} className="text-[#7A1C24]" />
                                    {job.companyName}
                                </span>
                            )}
                            <span className="inline-flex items-center gap-2 font-medium text-gray-700">
                                <Building2 size={16} className="text-[#7A1C24]" />
                                {job.department}
                            </span>
                            <span className="inline-flex items-center gap-1.5 text-gray-600">
                                <MapPin size={15} className="text-gray-400" />
                                {job.location}
                            </span>
                        </div>

                        {/* Role Description */}
                        <section className="mt-8">
                            <div className="flex items-center gap-2.5 mb-4">
                                <div className="w-8 h-8 bg-[#F8ECEE] border border-[#EFE1E3] rounded-lg flex items-center justify-center text-[#7A1C24]">
                                    <ShieldCheck size={18} />
                                </div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    Role Description
                                </h2>
                            </div>
                            <div className="bg-gray-50 rounded-xl p-5 sm:p-6 border border-[#E4DEC9]">
                                <ExpandableText
                                    text={job.description}
                                    previewChars={210}
                                    className="text-gray-700 leading-relaxed whitespace-pre-wrap text-sm sm:text-[15px]"
                                />
                            </div>
                        </section>

                        {Array.isArray(job.skills) && job.skills.length > 0 && (() => {
                            const visibleSkills = isMobile && !showAllSkills ? job.skills.slice(0, 5) : job.skills;
                            return (
                                <section className="mt-7">
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 mb-3">
                                        Required Skills
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {visibleSkills.map((skill) => (
                                            <span
                                                key={skill}
                                                className="px-3.5 py-1.5 bg-[#F8ECEE] text-[#5E1319] border border-[#E8C9CE] rounded-xl text-xs font-semibold"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                    {isMobile && job.skills.length > 5 && (
                                        <button
                                            type="button"
                                            onClick={() => setShowAllSkills((p) => !p)}
                                            className="mt-2.5 text-xs font-semibold text-[#7A1C24] hover:text-[#5E1319]"
                                        >
                                            {showAllSkills ? "Show fewer skills" : `+ ${job.skills.length - 5} more skills`}
                                        </button>
                                    )}
                                </section>
                            );
                        })()}

                        {Array.isArray(job.benefits) && job.benefits.length > 0 && (() => {
                            const visibleBenefits = isMobile && !showAllBenefits ? job.benefits.slice(0, 4) : job.benefits;
                            return (
                                <section className="mt-7">
                                    <h3 className="text-sm font-bold uppercase tracking-wider text-gray-700 mb-3 flex items-center gap-1.5">
                                        <Sparkles size={14} className="text-[#7A1C24]" />
                                        Benefits & Perks
                                    </h3>
                                    <div className="flex flex-wrap gap-2">
                                        {visibleBenefits.map((benefit) => (
                                            <span
                                                key={benefit}
                                                className="px-3.5 py-1.5 bg-indigo-50 text-indigo-800 border border-indigo-200 rounded-xl text-xs font-semibold"
                                            >
                                                {benefit}
                                            </span>
                                        ))}
                                    </div>
                                    {isMobile && job.benefits.length > 4 && (
                                        <button
                                            type="button"
                                            onClick={() => setShowAllBenefits((p) => !p)}
                                            className="mt-2.5 text-xs font-semibold text-indigo-700 hover:text-indigo-800"
                                        >
                                            {showAllBenefits ? "Show fewer benefits" : `+ ${job.benefits.length - 4} more benefits`}
                                        </button>
                                    )}
                                </section>
                            );
                        })()}
                    </div>
                </div>

                {/* RIGHT COLUMN: Job Insights */}
                <div className="lg:col-span-1">
                    <div className="bg-[#FFFDF9] border border-[#E4DEC9] rounded-2xl p-6 sm:p-8 shadow-sm lg:sticky lg:top-24">
                        <h3 className="text-xl font-bold text-gray-900 mb-6">Job Insights</h3>

                        <div className="space-y-3.5">
                            <div className="flex items-center gap-3.5 p-4 rounded-xl bg-gray-50 border border-[#E4DEC9]">
                                <div className="w-10 h-10 bg-[#F8ECEE] border border-[#EFE1E3] rounded-xl flex items-center justify-center text-[#7A1C24] shrink-0">
                                    <MapPin size={18} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Location & Mode</p>
                                    <p className="font-semibold text-sm text-gray-900 truncate">
                                        {job.location}{job.workMode ? ` · ${job.workMode}` : ""}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3.5 p-4 rounded-xl bg-gray-50 border border-[#E4DEC9]">
                                <div className="w-10 h-10 bg-[#F8ECEE] border border-[#EFE1E3] rounded-xl flex items-center justify-center text-[#7A1C24] shrink-0">
                                    <DollarSign size={18} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">
                                        Compensation {job.salaryType ? `(${job.salaryType})` : ""}
                                    </p>
                                    <p className="font-semibold text-sm text-gray-900 truncate">{job.salary}</p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3.5 p-4 rounded-xl bg-gray-50 border border-[#E4DEC9]">
                                <div className="w-10 h-10 bg-[#F8ECEE] border border-[#EFE1E3] rounded-xl flex items-center justify-center text-[#7A1C24] shrink-0">
                                    <Clock size={18} />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Experience</p>
                                    <p className="font-semibold text-sm text-gray-900 truncate">{job.experience || "Entry Level"}</p>
                                </div>
                            </div>

                            {job.qualification && (
                                <div className="flex items-center gap-3.5 p-4 rounded-xl bg-gray-50 border border-[#E4DEC9]">
                                    <div className="w-10 h-10 bg-[#F8ECEE] border border-[#EFE1E3] rounded-xl flex items-center justify-center text-[#7A1C24] shrink-0">
                                        <GraduationCap size={18} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Education</p>
                                        <p className="font-semibold text-sm text-gray-900 truncate">{job.qualification}</p>
                                    </div>
                                </div>
                            )}

                            {job.vacancies > 0 && (
                                <div className="flex items-center gap-3.5 p-4 rounded-xl bg-gray-50 border border-[#E4DEC9]">
                                    <div className="w-10 h-10 bg-[#F8ECEE] border border-[#EFE1E3] rounded-xl flex items-center justify-center text-[#7A1C24] shrink-0">
                                        <Users size={18} />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider">Vacancies</p>
                                        <p className="font-semibold text-sm text-gray-900 truncate">
                                            {job.vacancies} {job.vacancies === 1 ? "Opening" : "Openings"}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>

                        {job.status === "Closed" || job.status === "Paused" || job.status === "Draft" ? (
                            <button
                                type="button"
                                disabled
                                className="mt-8 w-full py-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 cursor-not-allowed"
                            >
                                <Lock size={18} />
                                {job.status === "Paused" ? "Hiring Paused" : "Applications Closed"}
                            </button>
                        ) : alreadyApplied ? (
                            <div className="mt-8 space-y-3">
                                <button
                                    type="button"
                                    disabled
                                    className="w-full py-3.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 cursor-not-allowed"
                                >
                                    <CheckCircle2 size={18} />
                                    Already Applied
                                </button>
                                <button
                                    type="button"
                                    onClick={() => navigate("/my-application")}
                                    className="w-full py-2.5 text-sm font-semibold text-[#7A1C24] hover:text-[#5E1319] hover:bg-[#F8ECEE] rounded-xl transition-colors"
                                >
                                    View My Applications →
                                </button>
                            </div>
                        ) : (
                            <button
                                type="button"
                                onClick={() => navigate(`/apply/${job._id}`)}
                                className="mt-8 w-full py-3.5 bg-linear-to-r from-[#7A1C24] to-[#5E1319] hover:from-[#7A1C24] hover:to-[#4A1116] text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-2 shadow-md hover:shadow-lg transition-all"
                            >
                                Apply Now
                                <ChevronRight size={18} />
                            </button>
                        )}

                        <p className="text-center mt-5 text-gray-500 text-xs font-medium flex items-center justify-center gap-1.5">
                            <Send size={12} className="text-[#7A1C24]" />
                            Responds within 48 hours
                        </p>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default JobDetails;
