import { ArrowLeft, Upload, CheckCircle2, Briefcase, MapPin, DollarSign, Clock, GraduationCap, Calendar, Laptop, Lock } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import { jwtDecode } from "jwt-decode";
import { AddUserAPI, getMyApplicationsAPI, getSingleJobAPI } from "../../../services/AllAPI";
import { successToast, errorToast } from "../../../toastHelper";
import { navigateBack } from "../../../utils/navigationHistory";

export default function ApplyForm() {
  const navigate = useNavigate();
  const { jobId } = useParams();

  // Form states
  const [formData, setFormData] = useState({
    name: "",
    usermail: "",
    phone: "",
    location: "",
    portfolio: "",
    coverletter: ""
  });

  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [alreadyApplied, setAlreadyApplied] = useState(false);
  const [job, setJob] = useState(null);

  // Pre-fill name/email from stored user if available & verify valid user session
  useEffect(() => {
    getSingleJobAPI(jobId)
      .then((res) => {
        if (res.status === 200 && res.data) {
          setJob(res.data);
        }
      })
      .catch(() => {});

    const token = localStorage.getItem("userToken");
    if (!token) return;
    try {
      const decoded = jwtDecode(token);
      const role = (decoded?.role || "").toLowerCase().trim();
      const isAllowedUserRole = !role || role === "user" || role === "app users";
      if (!isAllowedUserRole) {
        localStorage.removeItem("userToken");
        localStorage.removeItem("user");
        errorToast(`Signed in as "${decoded?.role}" (${decoded?.userMail || "account"}). Only Job Seeker ("user") accounts can apply.`);
        return;
      }

      getMyApplicationsAPI({ Authorization: `Bearer ${token}` })
        .then((res) => {
          if (res.status === 200 && res.data?.success && Array.isArray(res.data.data)) {
            const applied = res.data.data.some(
              (app) => String(app.jobId?._id || app.jobId) === String(jobId)
            );
            setAlreadyApplied(applied);
          }
        })
        .catch(() => {});
    } catch {
      localStorage.removeItem("userToken");
      localStorage.removeItem("user");
    }

    try {
      const storedUser = JSON.parse(localStorage.getItem("user") || "null");
      if (storedUser) {
        setFormData((prev) => ({
          ...prev,
          name: prev.name || storedUser.username || "",
          usermail: prev.usermail || storedUser.email || "",
        }));
      }
    } catch {
      // ignore malformed user JSON
    }
  }, [jobId]);

  // Handle input change
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // Handle file change
  const handleFileChange = (e) => {
    setResumes([...e.target.files]);
  };

  // Submit form
  const handleSubmit = async () => {
    console.log("FILES:", resumes);

    if (!formData.name || !formData.usermail) {
      errorToast("Name and Email are required");
      return;
    }

    if (resumes.length === 0) {
      errorToast("Please upload your resume");
      return;
    }

    // Frontend validation for file size (10MB limit)
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
    const oversizedFile = resumes.find(file => file.size > MAX_FILE_SIZE);
    if (oversizedFile) {
      errorToast(`File "${oversizedFile.name}" exceeds the 10MB limit.`);
      return;
    }

    try {
      setLoading(true);

      const data = new FormData();

      // append text fields
      Object.keys(formData).forEach((key) => {
        data.append(key, formData[key]);
      });

      data.append("jobId", jobId);

      // append resume files
      resumes.forEach((file) => {
        data.append("resumes", file);
      });

      const token = localStorage.getItem("userToken");
      if (!token) {
        errorToast("Please sign in as a job seeker to apply.");
        navigate("/auth");
        return;
      }

      try {
        const decoded = jwtDecode(token);
        const role = (decoded?.role || "").toLowerCase().trim();
        const isAllowedUserRole = !role || role === "user" || role === "app users";
        if (!isAllowedUserRole) {
          localStorage.removeItem("userToken");
          localStorage.removeItem("user");
          errorToast(`Signed in as "${decoded?.role}" (${decoded?.userMail || "account"}). Only Job Seeker ("user") accounts can apply.`);
          navigate("/auth");
          return;
        }
      } catch {
        localStorage.removeItem("userToken");
        localStorage.removeItem("user");
        errorToast("Invalid session. Please sign in again.");
        navigate("/auth");
        return;
      }

      const reqHeader = {
        Authorization: `Bearer ${token}`
      };
      const response = await AddUserAPI(data, reqHeader);

      if (!response?.data?.message) {
        successToast("Application submitted successfully");
      }
      navigate("/apply/success", { replace: true });
    } catch (error) {
      console.error(error);
      // commanAPI already displays the error toast for both API errors and network errors
      if (!error.response && error.message && !error.isAxiosError) {
        errorToast(error.message);
      }

      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("userToken");
        localStorage.removeItem("user");
        navigate("/auth");
      }
    } finally {
      setLoading(false);
    }
  };

  if (alreadyApplied) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-[#FFFDF9] rounded-2xl shadow-xl border border-emerald-200 p-8 text-center">
          <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4 text-emerald-600">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Already Applied</h2>
          <p className="text-gray-600 text-sm mb-6">
            You have already submitted an application for this position.
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={() => navigate("/my-application")}
              className="flex-1 bg-[#7A1C24] hover:bg-[#7A1C24] text-white py-3 rounded-xl font-semibold transition"
            >
              My Applications
            </button>
            <button
              type="button"
              onClick={() => navigate("/jobs")}
              className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 py-3 rounded-xl font-semibold transition"
            >
              Back to Jobs
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (job && (job.status === "Closed" || job.status === "Paused" || job.status === "Draft")) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-[#FFFDF9] rounded-3xl shadow-xl border border-rose-200 p-8 text-center">
          <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-200 flex items-center justify-center mx-auto mb-5 text-rose-600">
            <Lock size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">
            {job.status === "Paused" ? "Hiring Temporarily Paused" : "Applications Closed"}
          </h2>
          <p className="text-gray-600 mt-2 text-sm">
            {job.title ? `"${job.title}"` : "This role"} is currently not accepting new applications.
          </p>
          <div className="mt-7 flex gap-3">
            <button
              type="button"
              onClick={() => navigateBack(navigate, `/jobdetails/${jobId}`)}
              className="flex-1 border border-gray-300 hover:bg-gray-50 text-gray-700 py-3 rounded-xl font-semibold transition"
            >
              View Job
            </button>
            <button
              type="button"
              onClick={() => navigate("/jobs")}
              className="flex-1 bg-[#7A1C24] hover:bg-[#7A1C24] text-white py-3 rounded-xl font-semibold transition"
            >
              Browse Jobs
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 flex items-start justify-center px-4 sm:px-6 lg:px-8 py-8 md:py-12">

      <div className="w-full max-w-3xl bg-[#FFFDF9] rounded-2xl md:rounded-3xl shadow-xl border border-[#E4DEC9] overflow-hidden">

        {/* HEADER */}
        <div className="flex items-center gap-4 px-6 py-5 md:py-6 border-b border-[#E4DEC9] bg-[#FFFDF9]">
          <button
            type="button"
            onClick={() => navigateBack(navigate, `/jobdetails/${jobId}`)}
            className="p-2 rounded-full hover:bg-gray-100 transition"
          >
            <ArrowLeft className="w-6 h-6 text-gray-700" />
          </button>
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">
              Apply for {job?.title || "This Role"}
            </h1>
            {job?.companyName && (
              <p className="text-sm text-[#7A1C24] font-medium">{job.companyName}</p>
            )}
          </div>
        </div>

        {/* ROLE DETAILS SNAPSHOT */}
        {job && (
          <div className="bg-slate-50 border-b border-[#E4DEC9] px-6 md:px-10 py-5">
            <div className="flex flex-wrap gap-2.5 text-xs text-gray-700">
              {job.department && (
                <span className="inline-flex items-center gap-1.5 bg-[#FFFDF9] border border-[#E4DEC9] px-3 py-1 rounded-full font-medium">
                  <Briefcase size={13} className="text-[#7A1C24]" /> {job.department}
                </span>
              )}
              {job.location && (
                <span className="inline-flex items-center gap-1.5 bg-[#FFFDF9] border border-[#E4DEC9] px-3 py-1 rounded-full font-medium">
                  <MapPin size={13} className="text-[#7A1C24]" /> {job.location}
                </span>
              )}
              {job.workMode && (
                <span className="inline-flex items-center gap-1.5 bg-[#FFFDF9] border border-indigo-200 text-indigo-700 px-3 py-1 rounded-full font-medium">
                  <Laptop size={13} /> {job.workMode}
                </span>
              )}
              {job.type && (
                <span className="inline-flex items-center gap-1.5 bg-[#FFFDF9] border border-[#E4DEC9] px-3 py-1 rounded-full font-medium">
                  <Clock size={13} className="text-[#7A1C24]" /> {job.type}
                </span>
              )}
              {job.salary && (
                <span className="inline-flex items-center gap-1.5 bg-[#F8ECEE] border border-[#E8C9CE] text-[#5E1319] px-3 py-1 rounded-full font-semibold">
                  <DollarSign size={13} /> {job.salary}{job.salaryType ? ` (${job.salaryType})` : ""}
                </span>
              )}
              {job.experience && (
                <span className="inline-flex items-center gap-1.5 bg-[#FFFDF9] border border-[#E4DEC9] px-3 py-1 rounded-full font-medium">
                  Exp: {job.experience}
                </span>
              )}
              {job.qualification && (
                <span className="inline-flex items-center gap-1.5 bg-[#FFFDF9] border border-[#E4DEC9] px-3 py-1 rounded-full font-medium">
                  <GraduationCap size={13} className="text-[#7A1C24]" /> {job.qualification}
                </span>
              )}
              {job.vacancies >= 1 && (
                <span className="inline-flex items-center gap-1.5 bg-[#FFFDF9] border border-[#E4DEC9] px-3 py-1 rounded-full font-medium">
                  {job.vacancies} {job.vacancies === 1 ? "Vacancy" : "Vacancies"}
                </span>
              )}
              {job.applicationDeadline && (
                <span className="inline-flex items-center gap-1.5 bg-[#FFFDF9] border border-[#E4DEC9] px-3 py-1 rounded-full font-medium">
                  <Calendar size={13} className="text-[#7A1C24]" /> Deadline: {String(job.applicationDeadline).slice(0, 10)}
                </span>
              )}
            </div>
            {Array.isArray(job.skills) && job.skills.length > 0 && (
              <div className="mt-3 flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mr-1">
                  Skills:
                </span>
                {job.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-0.5 rounded-md bg-[#FFFDF9] border border-[#E4DEC9] text-xs font-medium text-gray-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}

        {/* FORM */}
        <form
          className="px-6 md:px-10 py-8 md:py-10 space-y-6 md:space-y-8"
          onSubmit={(e) => e.preventDefault()}
        >
          {/* FULL NAME */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Full Name <span className="text-red-500">*</span>
            </label>
            <input
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              className="w-full border border-gray-300 rounded-xl px-5 py-3.5 text-gray-900 placeholder-gray-500 focus:border-[#7A1C24] focus:ring-2 focus:ring-[#C89B3C]/35 outline-none transition-all duration-200 shadow-sm"
            />
          </div>

          {/* EMAIL */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Email Address <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              name="usermail"
              value={formData.usermail}
              onChange={handleChange}
              placeholder="your.email@example.com"
              className="w-full border border-gray-300 rounded-xl px-5 py-3.5 text-gray-900 placeholder-gray-500 focus:border-[#7A1C24] focus:ring-2 focus:ring-[#C89B3C]/35 outline-none transition-all duration-200 shadow-sm"
            />
          </div>

          {/* PHONE */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Phone Number
            </label>
            <input
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="+91 98765 43210"
              className="w-full border border-gray-300 rounded-xl px-5 py-3.5 text-gray-900 placeholder-gray-500 focus:border-[#7A1C24] focus:ring-2 focus:ring-[#C89B3C]/35 outline-none transition-all duration-200 shadow-sm"
            />
          </div>

          {/* LOCATION */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Current Location
            </label>
            <input
              name="location"
              value={formData.location}
              onChange={handleChange}
              placeholder="City, State"
              className="w-full border border-gray-300 rounded-xl px-5 py-3.5 text-gray-900 placeholder-gray-500 focus:border-[#7A1C24] focus:ring-2 focus:ring-[#C89B3C]/35 outline-none transition-all duration-200 shadow-sm"
            />
          </div>

          {/* PORTFOLIO */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Portfolio / GitHub / LinkedIn
            </label>
            <input
              name="portfolio"
              value={formData.portfolio}
              onChange={handleChange}
              placeholder="https://your-portfolio.com"
              className="w-full border border-gray-300 rounded-xl px-5 py-3.5 text-gray-900 placeholder-gray-500 focus:border-[#7A1C24] focus:ring-2 focus:ring-[#C89B3C]/35 outline-none transition-all duration-200 shadow-sm"
            />
          </div>

          {/* RESUME */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Resume / CV <span className="text-red-500">*</span>
            </label>

            <label className="border-2 border-dashed border-gray-300 rounded-2xl p-8 md:p-10 text-center hover:border-[#7A1C24] hover:bg-[#F8ECEE]/40 transition-all duration-200 cursor-pointer block shadow-sm">
              <Upload className="mx-auto text-[#7A1C24] mb-3 w-10 h-10" />
              <p className="font-medium text-gray-800 text-lg mb-1">
                Click to upload or drag and drop
              </p>
              <p className="text-sm text-gray-500">
                PDF, DOC, DOCX (Max 5MB recommended)
              </p>
              <input
                type="file"
                multiple
                accept=".pdf,.doc,.docx"
                className="hidden"
                onChange={handleFileChange}
              />
            </label>

            {resumes.length > 0 && (
              <div className="mt-3 text-sm text-[#7A1C24] font-medium">
                {resumes.length} file{resumes.length > 1 ? 's' : ''} selected
                <ul className="mt-2 text-gray-600 text-xs list-disc pl-5">
                  {resumes.map((file, idx) => (
                    <li key={idx}>{file.name}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* COVER LETTER */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Cover Letter / Why you're a great fit
            </label>
            <textarea
              rows="5"
              name="coverletter"
              value={formData.coverletter}
              onChange={handleChange}
              placeholder="Tell us about your experience, motivation, and why you'd be a perfect match for this role..."
              className="w-full border border-gray-300 rounded-xl px-5 py-4 text-gray-900 placeholder-gray-500 focus:border-[#7A1C24] focus:ring-2 focus:ring-[#C89B3C]/35 outline-none transition-all duration-200 shadow-sm resize-y min-h-[140px]"
            />
          </div>

          {/* SUBMIT */}
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full bg-gradient-to-r from-[#7A1C24] to-[#5E1319] hover:from-[#7A1C24] hover:to-[#4A1116] text-white py-4 rounded-xl text-lg font-semibold transition-all duration-300 shadow-lg hover:shadow-xl disabled:opacity-60 disabled:cursor-not-allowed transform hover:scale-[1.01] active:scale-100"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                Submitting...
              </span>
            ) : (
              "Submit Application"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}