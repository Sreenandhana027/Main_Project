import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Briefcase, Plus, Trash2, MapPin, Clock, DollarSign, Building2, X } from "lucide-react";
import { adminAddJobAPI, adminDeleteJobAPI, getAllJobsAPI } from "../../../services/AllAPI";
import { errorToast, successToast } from "../../../toastHelper";
import Pagination from "../../../components/Pagination";
import ConfirmDialog from "../../../components/ConfirmDialog";
import { navigateBack } from "../../../utils/navigationHistory";

const JOBS_PER_PAGE = 5;

const EMPTY_JOB = {
  companyName: "",
  title: "",
  department: "",
  location: "",
  salary: "",
  experience: "",
  type: "Full Time",
  description: "",
};

export default function ManageVacancies() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState(null);
  const [jobData, setJobData] = useState(EMPTY_JOB);

  const token = localStorage.getItem("adminToken");
  const reqHeader = useMemo(
    () => ({ Authorization: `Bearer ${token}` }),
    [token]
  );

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await getAllJobsAPI();
      if (res.status === 200) {
        setJobs(Array.isArray(res.data) ? res.data : []);
      }
    } catch (err) {
      console.error("Failed to fetch jobs", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const totalPages = Math.max(1, Math.ceil(jobs.length / JOBS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedJobs = useMemo(() => {
    const start = (safePage - 1) * JOBS_PER_PAGE;
    return jobs.slice(start, start + JOBS_PER_PAGE);
  }, [jobs, safePage]);

  const handleAddJob = async (e) => {
    e.preventDefault();
    if (!token) {
      errorToast("Admin session required. Please sign in as Admin.");
      return;
    }

    for (const key of ["companyName", "title", "department", "location", "salary", "experience", "type", "description"]) {
      if (!String(jobData[key] || "").trim()) {
        errorToast(`Please fill ${key}`);
        return;
      }
    }

    try {
      setSubmitting(true);
      const res = await adminAddJobAPI(jobData, reqHeader);
      if (res.status === 200) {
        if (!res.data?.message) {
          successToast("Job added and users notified!");
        }
        setJobData(EMPTY_JOB);
        setShowForm(false);
        fetchJobs();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDeleteJob = async () => {
    const id = deleteTargetId;
    setDeleteTargetId(null);
    if (!id) return;
    if (!token) {
      errorToast("Admin session required.");
      return;
    }
    try {
      const res = await adminDeleteJobAPI(id, reqHeader);
      if (res.status === 200) {
        if (!res.data?.message) successToast("Job deleted successfully");
        fetchJobs();
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0f0f11", color: "#e8e8e8", padding: "32px 24px", fontFamily: "'Inter', sans-serif" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Header */}
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <button
              type="button"
              onClick={() => navigateBack(navigate, "/adminDash")}
              aria-label="Back to Admin Dashboard"
              style={{
                width: 38, height: 38, borderRadius: 10,
                background: "#1a1a1f", border: "1px solid rgba(255,255,255,0.08)",
                display: "flex", alignItems: "center", justifyContent: "center", color: "#e8e8e8",
                cursor: "pointer",
              }}
            >
              <ArrowLeft size={17} />
            </button>
            <div>
              <h1 style={{ fontSize: 24, fontWeight: 700, color: "#fff" }}>Manage Jobs</h1>
              <p style={{ fontSize: 13, color: "rgba(255,255,255,0.45)" }}>
                Posting a job here automatically notifies users on their Notifications page
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowForm(!showForm)}
            style={{
              display: "inline-flex", alignItems: "center", gap: 8,
              background: "#7c3aed", color: "#fff", border: "none",
              padding: "10px 18px", borderRadius: 10, fontSize: 13, fontWeight: 600, cursor: "pointer",
            }}
          >
            {showForm ? <X size={16} /> : <Plus size={16} />}
            {showForm ? "Close Form" : "Add New Job"}
          </button>
        </div>

        {/* Add Job Form */}
        {showForm && (
          <form
            onSubmit={handleAddJob}
            style={{
              background: "#16161b", border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 16, padding: 24, marginBottom: 28,
            }}
          >
            <h2 style={{ fontSize: 17, fontWeight: 600, color: "#fff", marginBottom: 18 }}>
              Post Job & Notify Users
            </h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 14 }}>
              {[
                { key: "companyName", label: "Company Name", placeholder: "e.g. PrepVault Tech" },
                { key: "title", label: "Job Title", placeholder: "e.g. Frontend Developer" },
                { key: "department", label: "Department", placeholder: "e.g. Engineering" },
                { key: "location", label: "Location", placeholder: "e.g. Bangalore / Remote" },
                { key: "salary", label: "Salary", placeholder: "e.g. 6 LPA - 10 LPA" },
                { key: "experience", label: "Experience", placeholder: "e.g. 0-2 years" },
                { key: "type", label: "Job Type", placeholder: "Full Time / Internship" },
              ].map((f) => (
                <div key={f.key}>
                  <label style={{ display: "block", fontSize: 11, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", marginBottom: 6 }}>
                    {f.label}
                  </label>
                  <input
                    value={jobData[f.key]}
                    onChange={(e) => setJobData({ ...jobData, [f.key]: e.target.value })}
                    placeholder={f.placeholder}
                    style={{
                      width: "100%", padding: "10px 12px", borderRadius: 8,
                      background: "#0f0f11", border: "1px solid rgba(255,255,255,0.1)",
                      color: "#fff", fontSize: 13, outline: "none",
                    }}
                  />
                </div>
              ))}
            </div>

            <div style={{ marginTop: 14 }}>
              <label style={{ display: "block", fontSize: 11, color: "rgba(255,255,255,0.5)", textTransform: "uppercase", marginBottom: 6 }}>
                Description
              </label>
              <textarea
                rows={4}
                value={jobData.description}
                onChange={(e) => setJobData({ ...jobData, description: e.target.value })}
                placeholder="Role responsibilities and requirements..."
                style={{
                  width: "100%", padding: "10px 12px", borderRadius: 8,
                  background: "#0f0f11", border: "1px solid rgba(255,255,255,0.1)",
                  color: "#fff", fontSize: 13, outline: "none", resize: "vertical",
                }}
              />
            </div>

            <div style={{ marginTop: 18, display: "flex", justifyContent: "flex-end", gap: 10 }}>
              <button
                type="submit"
                disabled={submitting}
                style={{
                  background: "#7c3aed", color: "#fff", border: "none",
                  padding: "10px 20px", borderRadius: 8, fontSize: 13, fontWeight: 600,
                  cursor: submitting ? "not-allowed" : "pointer", opacity: submitting ? 0.6 : 1,
                }}
              >
                {submitting ? "Publishing..." : "Publish & Notify Users"}
              </button>
            </div>
          </form>
        )}

        {/* Jobs List */}
        {loading ? (
          <p style={{ color: "rgba(255,255,255,0.5)", padding: 24 }}>Loading jobs...</p>
        ) : jobs.length === 0 ? (
          <div style={{ background: "#16161b", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 16, padding: 48, textAlign: "center" }}>
            <Briefcase size={36} style={{ margin: "0 auto 12px", color: "rgba(255,255,255,0.3)" }} />
            <p style={{ fontSize: 16, fontWeight: 600 }}>No jobs posted yet</p>
          </div>
        ) : (
          <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
            {paginatedJobs.map((job) => (
              <div
                key={job._id}
                style={{
                  background: "#16161b", border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 14, padding: 18, display: "flex", flexDirection: "column", gap: 10,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 10 }}>
                  <div>
                    <h3 style={{ fontSize: 16, fontWeight: 700, color: "#fff" }}>{job.title}</h3>
                    <p style={{ fontSize: 12, color: "#a78bfa", display: "flex", alignItems: "center", gap: 5, marginTop: 4 }}>
                      <Building2 size={13} /> {job.companyName}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteTargetId(job._id)}
                    title="Delete job"
                    style={{
                      background: "rgba(239,68,68,0.12)", color: "#f87171",
                      border: "1px solid rgba(239,68,68,0.2)", borderRadius: 8, padding: 6, cursor: "pointer",
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, fontSize: 12, color: "rgba(255,255,255,0.55)" }}>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><MapPin size={12} /> {job.location}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><Clock size={12} /> {job.type}</span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}><DollarSign size={12} /> {job.salary}</span>
                </div>
              </div>
            ))}
          </div>
          <Pagination
            currentPage={safePage}
            totalItems={jobs.length}
            itemsPerPage={JOBS_PER_PAGE}
            onPageChange={setCurrentPage}
          />
          </>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTargetId)}
        variant="dark"
        tone="danger"
        icon="trash"
        title="Delete job posting?"
        message="This will permanently delete the job listing."
        confirmText="Yes, Delete"
        onCancel={() => setDeleteTargetId(null)}
        onConfirm={confirmDeleteJob}
      />
    </div>
  );
}
