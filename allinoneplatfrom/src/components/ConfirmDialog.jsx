import { AlertTriangle, CheckCircle2, Info, LogOut, Trash2, X } from "lucide-react";

/**
 * Reusable confirmation modal dialog for Logout, Delete, Edit, and Save actions.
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
  if (!open) return null;

  const isDark = variant === "dark";

  const iconBgClass =
    tone === "danger"
      ? isDark
        ? "bg-rose-500/15 border-rose-500/30 text-rose-400"
        : "bg-rose-50 border-rose-200 text-rose-600"
      : tone === "warning"
      ? isDark
        ? "bg-amber-500/15 border-amber-500/30 text-amber-400"
        : "bg-amber-50 border-amber-200 text-amber-600"
      : isDark
      ? "bg-violet-500/15 border-violet-500/30 text-violet-300"
      : "bg-teal-50 border-teal-200 text-teal-700";

  const confirmBtnClass =
    tone === "danger"
      ? "bg-rose-600 hover:bg-rose-700 text-white"
      : tone === "warning"
      ? "bg-amber-600 hover:bg-amber-700 text-white"
      : isDark
      ? "bg-violet-600 hover:bg-violet-500 text-white"
      : "bg-teal-700 hover:bg-teal-800 text-white";

  const renderIcon = () => {
    if (icon === "trash") return <Trash2 size={20} />;
    if (icon === "logout") return <LogOut size={20} />;
    if (icon === "edit") return <CheckCircle2 size={20} />;
    if (tone === "primary") return <Info size={20} />;
    return <AlertTriangle size={20} />;
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-xs p-4">
      <div
        role="alertdialog"
        aria-modal="true"
        className={`w-full max-w-sm rounded-2xl border p-6 shadow-2xl transition-all ${
          isDark
            ? "bg-[#131316] border-white/10 text-white"
            : "bg-white border-gray-200 text-gray-900"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div
            className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${iconBgClass}`}
          >
            {renderIcon()}
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close alert"
            className={`p-1.5 rounded-lg transition-colors ${
              isDark
                ? "text-zinc-400 hover:text-white hover:bg-white/10"
                : "text-gray-400 hover:text-gray-700 hover:bg-gray-100"
            }`}
          >
            <X size={17} />
          </button>
        </div>

        <h3
          className={`mt-4 text-lg font-bold ${
            isDark ? "text-white" : "text-gray-900"
          }`}
        >
          {title}
        </h3>
        <p
          className={`mt-1.5 text-sm leading-relaxed ${
            isDark ? "text-zinc-400" : "text-gray-600"
          }`}
        >
          {message}
        </p>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-colors ${
              isDark
                ? "border-white/10 bg-[#1a1a1f] text-zinc-300 hover:bg-white/10"
                : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors shadow-xs ${confirmBtnClass}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
