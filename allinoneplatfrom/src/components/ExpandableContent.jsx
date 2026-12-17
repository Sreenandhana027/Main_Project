import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";

/**
 * Tracks whether the viewport is currently below the Tailwind `md` breakpoint (768px).
 */
export function useIsMobile(breakpoint = 768) {
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== "undefined" ? window.innerWidth < breakpoint : false
    );

    useEffect(() => {
        if (typeof window === "undefined") return;
        const mql = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
        const update = () => setIsMobile(mql.matches);
        update();
        if (mql.addEventListener) {
            mql.addEventListener("change", update);
            return () => mql.removeEventListener("change", update);
        }
        mql.addListener(update);
        return () => mql.removeListener(update);
    }, [breakpoint]);

    return isMobile;
}

/**
 * Displays a truncated preview of long text on mobile (or always when mobileOnly=false)
 * with an interactive "Read more" / "Show less" toggle.
 */
export function ExpandableText({
    text = "",
    previewChars = 160,
    mobileOnly = true,
    className = "",
    buttonClassName = "text-[#7A1C24] hover:text-[#5E1319]",
    readMoreLabel = "Read more",
    showLessLabel = "Show less",
}) {
    const isMobile = useIsMobile();
    const [expanded, setExpanded] = useState(false);

    const content = String(text || "");
    const shouldTruncate =
        content.length > previewChars && (!mobileOnly || isMobile);

    if (!shouldTruncate) {
        return <p className={className}>{content}</p>;
    }

    const displayed = expanded
        ? content
        : `${content.slice(0, previewChars).trimEnd()}...`;

    return (
        <div>
            <p className={className}>{displayed}</p>
            <button
                type="button"
                onClick={(e) => {
                    e.stopPropagation();
                    setExpanded((prev) => !prev);
                }}
                className={`mt-1.5 inline-flex items-center gap-1 bg-transparent border-none p-0 text-xs font-semibold cursor-pointer transition-colors ${buttonClassName}`}
            >
                <span>{expanded ? showLessLabel : readMoreLabel}</span>
                {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
        </div>
    );
}

/**
 * Controls progressive "Show more / Show less" pagination for lists on mobile view
 * while rendering the complete list on desktop.
 */
export function useMobileVisibleItems(items = [], mobileInitialCount = 4, step = 4) {
    const isMobile = useIsMobile();
    const [limit, setLimit] = useState(mobileInitialCount);

    useEffect(() => {
        setLimit(mobileInitialCount);
    }, [items.length, mobileInitialCount]);

    if (!isMobile || items.length <= mobileInitialCount) {
        return {
            visibleItems: items,
            isMobile,
            hasMore: false,
            isExpandedAll: false,
            remainingCount: 0,
            showMore: () => {},
            showLess: () => {},
        };
    }

    const visibleItems = items.slice(0, limit);
    const remainingCount = Math.max(0, items.length - visibleItems.length);
    const hasMore = remainingCount > 0;
    const isExpandedAll = !hasMore && items.length > mobileInitialCount;

    return {
        visibleItems,
        isMobile,
        hasMore,
        isExpandedAll,
        remainingCount,
        showMore: () => setLimit((prev) => Math.min(items.length, prev + step)),
        showLess: () => setLimit(mobileInitialCount),
    };
}

export function MobileListToggle({
    hasMore,
    isExpandedAll,
    remainingCount,
    onShowMore,
    onShowLess,
    moreLabel = "Show more",
    lessLabel = "Show less",
    className = "mt-5 flex justify-center md:hidden",
}) {
    if (!hasMore && !isExpandedAll) return null;

    return (
        <div className={className}>
            {hasMore ? (
                <button
                    type="button"
                    onClick={onShowMore}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-[#D4B16A] text-slate-700 hover:text-[#7A1C24] text-xs font-semibold shadow-2xs transition-colors"
                >
                    <span>
                        {moreLabel} ({remainingCount} more)
                    </span>
                    <ChevronDown className="w-4 h-4" />
                </button>
            ) : (
                <button
                    type="button"
                    onClick={onShowLess}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#FFFDF9] border border-[#E4DEC9] hover:border-slate-300 text-slate-600 text-xs font-semibold shadow-2xs transition-colors"
                >
                    <span>{lessLabel}</span>
                    <ChevronUp className="w-4 h-4" />
                </button>
            )}
        </div>
    );
}
