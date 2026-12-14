import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Reusable pagination control bar.
 * Displays range summary, Previous/Next buttons, and page numbers with ellipsis.
 */
export default function Pagination({
  currentPage = 1,
  totalItems = 0,
  itemsPerPage = 10,
  onPageChange,
  className = "",
}) {
  if (!totalItems || totalItems <= 0) return null;

  const totalPages = Math.max(1, Math.ceil(totalItems / itemsPerPage));
  const safePage = Math.min(Math.max(1, currentPage), totalPages);
  const start = (safePage - 1) * itemsPerPage + 1;
  const end = Math.min(safePage * itemsPerPage, totalItems);

  const buildPages = () => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    if (safePage > 3) pages.push("left-ellipsis");
    const winStart = Math.max(2, safePage - 1);
    const winEnd = Math.min(totalPages - 1, safePage + 1);
    for (let p = winStart; p <= winEnd; p++) pages.push(p);
    if (safePage < totalPages - 2) pages.push("right-ellipsis");
    pages.push(totalPages);
    return pages;
  };

  return (
    <div
      className={`mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 rounded-xl border border-white/10 bg-[#131316] px-5 py-3.5 text-xs text-zinc-400 ${className}`}
    >
      <p>
        Showing <span className="font-semibold text-white">{start}</span>–
        <span className="font-semibold text-white">{end}</span> of{" "}
        <span className="font-semibold text-white">{totalItems}</span>{" "}
        <span className="text-zinc-500">({itemsPerPage} per page)</span>
      </p>

      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange?.(safePage - 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={14} /> Prev
        </button>

        {buildPages().map((item) =>
          typeof item === "string" ? (
            <span key={item} className="px-2 text-zinc-600 select-none">
              …
            </span>
          ) : (
            <button
              key={item}
              type="button"
              onClick={() => onPageChange?.(item)}
              className={`min-w-[30px] rounded-lg border px-2.5 py-1.5 font-semibold transition ${
                item === safePage
                  ? "border-violet-500/60 bg-violet-600 text-white"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-white"
              }`}
            >
              {item}
            </button>
          )
        )}

        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange?.(safePage + 1)}
          className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 font-medium text-zinc-300 hover:bg-zinc-800 hover:text-white transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          Next <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
