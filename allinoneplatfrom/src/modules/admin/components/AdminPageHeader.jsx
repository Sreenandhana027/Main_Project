import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { navigateBack } from "../../../utils/navigationHistory";

/**
 * Unified header bar for all Admin Panel pages so typography, alignment,
 * back button sizing, and spacing match consistently across the dashboard.
 */
export default function AdminPageHeader({
  eyebrow = "ADMIN MANAGEMENT",
  title,
  subtitle,
  backTo = "/adminDash",
  backOptions = {},
  actions = null,
}) {
  const navigate = useNavigate();

  return (
    <div className="mb-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-white/10">
      <div className="flex items-start gap-3.5 min-w-0">
        <button
          type="button"
          onClick={() => navigateBack(navigate, backTo, backOptions)}
          aria-label="Go Back"
          className="mt-0.5 w-9 h-9 rounded-lg bg-[#1a1a1f] border border-white/10 flex items-center justify-center text-zinc-300 hover:text-white hover:bg-white/10 transition shrink-0"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="min-w-0">
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-zinc-500 mb-1">
              {eyebrow}
            </p>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-white leading-tight">
            {title}
          </h1>
          {subtitle && (
            <p className="text-sm text-zinc-400 mt-1">{subtitle}</p>
          )}
        </div>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}
