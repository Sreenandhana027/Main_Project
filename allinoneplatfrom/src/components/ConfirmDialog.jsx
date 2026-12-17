import { useEffect } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, CheckCircle2, Info, LogOut, Trash2, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";

/**
 * Reusable confirmation alert dialog for Logout, Delete, Edit, and Save actions.
 * Supports `variant="dark"` (Admin) and `variant="light"` (User / Company).
 */
export default function ConfirmDialog({
  open = false,
  title = "Are you sure?",
  message = "Please confirm that you want to proceed with this action.",
  confirmText = "Confirm",
  cancelText = "Cancel",
  tone = "danger", // "danger" | "primary" | "warning"
  variant = "light", // "light" | "dark"
  icon = "alert", // "alert" | "trash" | "logout" | "edit"
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKey = (e) => {
      if (e.key === "Escape") onCancel?.();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, onCancel]);

  const isDark = variant === "dark";

  const topBarClass =
    tone === "danger"
      ? isDark
        ? "bg-gradient-to-r from-rose-500 to-rose-600"
        : "bg-gradient-to-r from-[#7A1C24] to-[#5E1319]"
      : tone === "warning"
      ? "bg-gradient-to-r from-[#C89B3C] to-[#B45309]"
      : isDark
      ? "bg-gradient-to-r from-violet-500 to-indigo-500"
      : "bg-gradient-to-r from-[#7A1C24] via-[#C89B3C] to-[#5E1319]";

  const iconBgClass =
    tone === "danger"
      ? isDark
        ? "bg-rose-500/15 border-rose-500/30 text-rose-400"
        : "bg-[#F8ECEE] border-[#E8C9CE] text-[#7A1C24]"
      : tone === "warning"
      ? isDark
        ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
        : "bg-[#FBF4E2] border-[#E9D7AA] text-[#8A6518]"
      : isDark
      ? "bg-violet-500/15 border-violet-500/30 text-violet-300"
      : "bg-[#F8ECEE] border-[#E8C9CE] text-[#7A1C24]";

  const eyebrowLabel =
    icon === "logout"
      ? "Session Confirmation"
      : icon === "trash"
      ? "Permanent Action"
      : icon === "edit"
      ? "Update Confirmation"
      : tone === "warning"
      ? "Please Review"
      : "Confirm Action";

  const eyebrowColorClass =
    tone === "warning"
      ? isDark
        ? "text-amber-300"
        : "text-[#8A6518]"
      : isDark
      ? tone === "danger"
        ? "text-rose-400"
        : "text-violet-300"
      : "text-[#7A1C24]";

  const confirmBtnClass =
    tone === "danger"
      ? isDark
        ? "bg-rose-600 hover:bg-rose-500 text-white border border-rose-500"
        : "bg-[#7A1C24] hover:bg-[#5E1319] text-[#FFFDF9] border border-[#4A1116] shadow-[0_2px_0_#4A1116]"
      : tone === "warning"
      ? "bg-[#B45309] hover:bg-[#92400E] text-[#FFFDF9] border border-[#78350F] shadow-[0_2px_0_#78350F]"
      : isDark
      ? "bg-violet-600 hover:bg-violet-500 text-white border border-violet-500"
      : "bg-[#7A1C24] hover:bg-[#5E1319] text-[#FFFDF9] border border-[#4A1116] shadow-[0_2px_0_#4A1116]";

  const renderIcon = () => {
    if (icon === "trash") return <Trash2 size={19} />;
    if (icon === "logout") return <LogOut size={19} />;
    if (icon === "edit") return <CheckCircle2 size={19} />;
    if (tone === "primary") return <Info size={19} />;
    return <AlertTriangle size={19} />;
  };

  const dialogContent = (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onCancel}
          className={`fixed inset-0 z-[9999] flex items-center justify-center p-4 backdrop-blur-sm ${
            isDark ? "bg-black/75" : "bg-[#1F1618]/55"
          }`}
        >
          <motion.div
            role="alertdialog"
            aria-modal="true"
            initial={{ opacity: 0, scale: 0.93, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", stiffness: 420, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-sm rounded-2xl border overflow-hidden shadow-2xl ${
              isDark
                ? "bg-[#131316] border-white/10 text-white"
                : "bg-[#FFFDF9] border-[#E4DEC9] text-[#1F1618] shadow-[0_22px_50px_rgba(31,22,24,0.28)]"
            }`}
          >
            {/* Top Signature Accent Bar */}
            <div className={`h-1.5 w-full ${topBarClass}`} />

            <div className="p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${iconBgClass}`}
                  >
                    {renderIcon()}
                  </div>
                  <div className="min-w-0">
                    <span
                      className={`block text-[10px] font-bold uppercase tracking-[0.16em] ${eyebrowColorClass}`}
                    >
                      {eyebrowLabel}
                    </span>
                    <h3
                      className={`text-base sm:text-lg font-extrabold leading-tight mt-0.5 ${
                        isDark ? "text-white" : "text-[#1F1618]"
                      }`}
                    >
                      {title}
                    </h3>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onCancel}
                  aria-label="Close alert"
                  className={`p-1.5 rounded-lg transition-colors shrink-0 ${
                    isDark
                      ? "text-zinc-400 hover:text-white hover:bg-white/10"
                      : "text-[#6E6063] hover:text-[#1F1618] hover:bg-[#EFE9DC]"
                  }`}
                >
                  <X size={16} />
                </button>
              </div>

              <p
                className={`mt-4 text-xs sm:text-sm leading-relaxed ${
                  isDark ? "text-zinc-400" : "text-[#5C4F51]"
                }`}
              >
                {message}
              </p>

              <div
                className={`mt-6 pt-4 border-t border-dashed flex items-center justify-end gap-2.5 ${
                  isDark ? "border-white/10" : "border-[#E4DEC9]"
                }`}
              >
                <motion.button
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={onCancel}
                  className={`px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors ${
                    isDark
                      ? "border-white/10 bg-[#1a1a1f] text-zinc-300 hover:bg-white/10"
                      : "border-[#E4DEC9] bg-[#F5F2EB] text-[#1F1618] hover:bg-[#EFE9DC]"
                  }`}
                >
                  {cancelText}
                </motion.button>
                <motion.button
                  type="button"
                  whileHover={{ y: -1 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={onConfirm}
                  className={`px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-colors ${confirmBtnClass}`}
                >
                  {confirmText}
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (typeof document !== "undefined") {
    return createPortal(dialogContent, document.body);
  }
  return dialogContent;
}
