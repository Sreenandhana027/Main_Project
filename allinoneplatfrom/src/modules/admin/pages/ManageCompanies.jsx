import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GetCompaniesAdminAPI } from "../../../services/AllAPI";
import Pagination from "../../../components/Pagination";
import AdminPageHeader from "../components/AdminPageHeader";
import {
  Search,
  RefreshCw,
  Building2,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Mail,
} from "lucide-react";

const COMPANIES_PER_PAGE = 10;

const AVATAR_PALETTE = [
  "#2dd4bf", "#60a5fa", "#a78bfa", "#34d399",
  "#fb923c", "#f472b6", "#facc15", "#22d3ee",
];

function colorFor(seed = "") {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = seed.charCodeAt(i) + ((hash << 5) - hash);
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}

function initials(name = "", email = "") {
  const source = name?.trim() || email?.trim() || "?";
  const parts = source.split(" ").filter(Boolean);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return source.slice(0, 2).toUpperCase();
}

function timeAgo(dateStr) {
  if (!dateStr) return "—";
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

const SKELETON_ROWS = Array.from({ length: 5 });

export default function ManageCompanies() {
  const [token, setToken] = useState("");
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState("");
  const [sortKey, setSortKey] = useState("createdAt");
  const [sortDir, setSortDir] = useState("desc");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const storedToken = localStorage.getItem("adminToken");
    if (storedToken) {
      setToken(storedToken);
    } else {
      setError("No admin session found. Please sign in again.");
      setLoading(false);
    }
  }, []);

  const fetchCompanies = async (currentToken) => {
    setLoading(true);
    setError(null);
    try {
      const reqHeader = { Authorization: `Bearer ${currentToken}` };
      const res = await GetCompaniesAdminAPI(reqHeader);
      setCompanies(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Error fetching companies:", err);
      setError("Couldn't load companies. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchCompanies(token);
  }, [token]);

  const newestCompany = useMemo(
    () =>
      companies.reduce((latest, c) => {
        if (!c.createdAt) return latest;
        if (!latest || new Date(c.createdAt) > new Date(latest.createdAt)) return c;
        return latest;
      }, null),
    [companies]
  );

  const filteredCompanies = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = !q
      ? companies
      : companies.filter(
          (c) =>
            c.companyName?.toLowerCase().includes(q) ||
            c.email?.toLowerCase().includes(q)
        );

    list = [...list].sort((a, b) => {
      if (sortKey === "createdAt") {
        const av = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bv = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return sortDir === "asc" ? av - bv : bv - av;
      }
      const av = (a[sortKey] || "").toString().toLowerCase();
      const bv = (b[sortKey] || "").toString().toLowerCase();
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return list;
  }, [companies, query, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filteredCompanies.length / COMPANIES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedCompanies = useMemo(() => {
    const start = (safePage - 1) * COMPANIES_PER_PAGE;
    return filteredCompanies.slice(start, start + COMPANIES_PER_PAGE);
  }, [filteredCompanies, safePage]);

  const toggleSort = (key) => {
    setCurrentPage(1);
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir(key === "createdAt" ? "desc" : "asc");
    }
  };

  const SortIcon = ({ column }) => {
    if (sortKey !== column) return <ArrowUpDown size={12} className="opacity-40" />;
    return sortDir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />;
  };

  const stats = [
    {
      label: "Total companies",
      value: loading ? "…" : companies.length,
      icon: <Building2 size={16} />,
    },
    {
      label: "Latest company",
      value: loading ? "…" : newestCompany ? newestCompany.companyName || newestCompany.email : "—",
      sub: newestCompany ? timeAgo(newestCompany.createdAt) : null,
      icon: <Building2 size={16} />,
    },
    {
      label: "Showing results",
      value: loading ? "…" : filteredCompanies.length,
      icon: <Mail size={16} />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0f0f11] text-[#e8e8e8] px-6 md:px-10 py-8 font-sans">
      <AdminPageHeader
        eyebrow="COMPANY MANAGEMENT"
        title="Company Accounts"
        subtitle="View all registered and logged-in company names and emails"
        actions={
          <button
            type="button"
            onClick={() => token && fetchCompanies(token)}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/10 bg-[#1a1a1f] text-sm font-medium text-zinc-200 hover:bg-white/10 transition disabled:opacity-50"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Refresh
          </button>
        }
      />

      {/* STAT STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-6">
        {stats.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="rounded-xl border border-white/10 bg-[#131316] p-5"
          >
            <div className="flex items-center gap-2 text-zinc-400 text-xs font-medium mb-1.5">
              {s.icon}
              {s.label}
            </div>
            <p className="text-2xl font-bold text-white truncate">{s.value}</p>
            {s.sub && <p className="text-xs text-zinc-500 mt-1">{s.sub}</p>}
          </motion.div>
        ))}
      </div>

      {/* SEARCH */}
      <div className="relative mb-5 max-w-sm">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search by company name or email"
          className="w-full bg-[#131316] border border-white/10 rounded-lg pl-10 pr-3.5 py-2.5 text-sm text-white placeholder-zinc-500 outline-none focus:border-white/30 transition"
        />
      </div>

      {/* ERROR STATE */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-900/40 bg-red-950/20 text-red-400 text-sm px-4 py-3">
          {error}
        </div>
      )}

      {/* TABLE */}
      <div className="rounded-xl border border-white/10 bg-[#131316] overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead className="bg-[#1a1a1f] border-b border-white/10 text-zinc-400 uppercase text-[11px] font-semibold tracking-widest">
            <tr>
              <th className="px-5 py-3.5 text-left w-14">#</th>
              <th className="px-5 py-3.5 text-left">Badge</th>
              <th className="px-5 py-3.5 text-left">
                <button
                  onClick={() => toggleSort("companyName")}
                  className="flex items-center gap-1.5 hover:text-white transition uppercase tracking-widest"
                >
                  Company Name <SortIcon column="companyName" />
                </button>
              </th>
              <th className="px-5 py-3.5 text-left">
                <button
                  onClick={() => toggleSort("email")}
                  className="flex items-center gap-1.5 hover:text-white transition uppercase tracking-widest"
                >
                  Email Address <SortIcon column="email" />
                </button>
              </th>
              <th className="px-5 py-3.5 text-left">
                <button
                  onClick={() => toggleSort("createdAt")}
                  className="flex items-center gap-1.5 hover:text-white transition uppercase tracking-widest"
                >
                  Joined <SortIcon column="createdAt" />
                </button>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-white/5">
            {loading ? (
              SKELETON_ROWS.map((_, i) => (
                <tr key={i}>
                  <td className="px-5 py-4"><div className="h-3 w-4 bg-zinc-800 rounded animate-pulse" /></td>
                  <td className="px-5 py-4"><div className="h-9 w-9 rounded-full bg-zinc-800 animate-pulse" /></td>
                  <td className="px-5 py-4"><div className="h-3 w-36 bg-zinc-800 rounded animate-pulse" /></td>
                  <td className="px-5 py-4"><div className="h-3 w-44 bg-zinc-800 rounded animate-pulse" /></td>
                  <td className="px-5 py-4"><div className="h-3 w-16 bg-zinc-800 rounded animate-pulse" /></td>
                </tr>
              ))
            ) : paginatedCompanies.length > 0 ? (
              <AnimatePresence>
                {paginatedCompanies.map((company, index) => (
                  <motion.tr
                    key={company._id}
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(index * 0.03, 0.3) }}
                    className="hover:bg-white/[0.03] transition-colors"
                  >
                    <td className="px-5 py-4 text-zinc-500 font-mono text-xs">
                      {(safePage - 1) * COMPANIES_PER_PAGE + index + 1}
                    </td>

                    <td className="px-5 py-4">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold text-black"
                        style={{ background: colorFor(company.email || company.companyName) }}
                      >
                        {initials(company.companyName, company.email)}
                      </div>
                    </td>

                    <td className="px-5 py-4 font-medium text-white">
                      {company.companyName || "—"}
                    </td>

                    <td className="px-5 py-4 text-zinc-400">
                      {company.email || "—"}
                    </td>

                    <td className="px-5 py-4 text-zinc-500 whitespace-nowrap text-xs">
                      {timeAgo(company.createdAt)}
                    </td>
                  </motion.tr>
                ))}
              </AnimatePresence>
            ) : (
              <tr>
                <td colSpan={5} className="px-5 py-16 text-center text-zinc-500">
                  <Building2 size={28} className="mx-auto mb-3 opacity-40" />
                  {query ? "No companies match your search." : "No companies found."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      {!loading && filteredCompanies.length > 0 && (
        <Pagination
          currentPage={safePage}
          totalItems={filteredCompanies.length}
          itemsPerPage={COMPANIES_PER_PAGE}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
}
