import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import { Building2, RefreshCw } from "lucide-react";
import { FaRegCalendarCheck } from "react-icons/fa";
import { HiOutlineShoppingCart } from "react-icons/hi";
import { HiOutlineUsers } from "react-icons/hi2";
import { LiaVideoSolid } from "react-icons/lia";
import { GetAdminOverviewAPI } from "../../../services/AllAPI";
import AdminPageHeader from "./AdminPageHeader";

const modules = [
  { icon: <FaRegCalendarCheck size={19} />, label: "Aptitude", desc: "Question bank & evaluation", to: "/manage-aptitude", dot: "#a78bfa" },
  { icon: <Building2 size={19} />, label: "Companies", desc: "Registered & logged-in companies", to: "/manage-companies", dot: "#2dd4bf" },
  { icon: <HiOutlineShoppingCart size={20} />, label: "Shopping", desc: "Product inventory & pricing", to: "/manageprdct", dot: "#34d399" },
  { icon: <HiOutlineUsers size={20} />, label: "Users", desc: "User accounts & profiles", to: "/userslist", dot: "#60a5fa" },
  { icon: <LiaVideoSolid size={21} />, label: "Videos", desc: "Learning content management", to: "/managevdo", dot: "#fb923c" },
];

function timeAgo(dateStr) {
  if (!dateStr) return "just now";
  const diffMs = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

export default function AdminDashboard() {
  const [overview, setOverview] = useState({
    stats: { users: null, companies: null, questions: null, products: null, videos: null, jobs: null },
    activities: [],
  });
  const [loading, setLoading] = useState(true);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const storedToken = localStorage.getItem("adminToken");
      if (!storedToken) {
        setLoading(false);
        return;
      }
      const reqHeader = { Authorization: `Bearer ${storedToken}` };
      const result = await GetAdminOverviewAPI(reqHeader);
      if (result.status === 200 && result.data) {
        setOverview({
          stats: result.data.stats || {},
          activities: Array.isArray(result.data.activities) ? result.data.activities : [],
        });
      }
    } catch (error) {
      console.log("Error fetching admin overview:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  const formatMetric = (val) => (loading ? "..." : typeof val === "number" ? val.toLocaleString() : "—");

  const stats = [
    { label: "Users", value: formatMetric(overview.stats.users) },
    { label: "Companies", value: formatMetric(overview.stats.companies) },
    { label: "Aptitude Questions", value: formatMetric(overview.stats.questions) },
    { label: "Products", value: formatMetric(overview.stats.products) },
    { label: "Videos", value: formatMetric(overview.stats.videos) },
    { label: "Jobs Posted", value: formatMetric(overview.stats.jobs) },
  ];

  return (
    <div className="min-h-screen bg-[#0f0f11] text-[#e8e8e8] px-6 md:px-10 py-8 font-sans">
      <AdminPageHeader
        eyebrow="PLATFORM OVERVIEW"
        title="Admin Dashboard"
        subtitle="Monitor and manage all platform activity"
        backTo="/role"
        backOptions={{ allowAnyPrevious: true }}
        actions={
          <button
            type="button"
            onClick={fetchOverview}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 bg-[#1a1a1f] text-sm font-medium text-zinc-200 hover:bg-white/10 transition disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        }
      />

      {/* Stat Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-7">
        {stats.map((s) => (
          <div
            key={s.label}
            className="rounded-xl border border-white/10 bg-[#131316] p-5"
          >
            <p className="text-xs font-medium text-zinc-400 truncate">{s.label}</p>
            <p className={`text-2xl font-bold mt-1.5 ${loading ? "text-zinc-500" : "text-white"}`}>
              {s.value}
            </p>
          </div>
        ))}
      </div>

      {/* Management Modules */}
      <div className="rounded-xl border border-white/10 bg-[#131316] p-6 mb-7">
        <h2 className="text-sm font-semibold text-zinc-200 mb-4">Management modules</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {modules.map((m) => (
            <Link
              key={m.label}
              to={m.to}
              className="rounded-xl border border-white/10 bg-[#0f0f11] p-5 hover:border-white/25 hover:bg-[#1a1a1f] transition-all group"
            >
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center mb-3.5"
                style={{ background: `${m.dot}18`, color: m.dot }}
              >
                {m.icon}
              </div>
              <p className="text-sm font-semibold text-white mb-1">{m.label}</p>
              <p className="text-xs text-zinc-400 leading-relaxed">{m.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Activity (Top 6 Logged-in / Registered Users & Companies) */}
      <div className="rounded-xl border border-white/10 bg-[#131316] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-zinc-200">Recent activity</h2>
          <span className="text-xs text-zinc-500">Latest user &amp; company logins</span>
        </div>

        <div className="divide-y divide-white/5">
          {loading ? (
            <p className="text-sm text-zinc-500 py-4">Loading recent activity...</p>
          ) : overview.activities.length === 0 ? (
            <p className="text-sm text-zinc-500 py-4">No recent user or company logins found.</p>
          ) : (
            overview.activities.slice(0, 6).map((a, i) => (
              <div
                key={a.id || i}
                className="flex items-center justify-between gap-4 py-3.5"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ background: a.dot }}
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-zinc-100 truncate">{a.title}</p>
                    <p className="text-xs text-zinc-400 truncate mt-0.5">{a.sub}</p>
                  </div>
                </div>
                <span className="text-xs text-zinc-500 shrink-0 whitespace-nowrap">
                  {timeAgo(a.createdAt)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
