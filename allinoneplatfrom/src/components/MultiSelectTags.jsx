import { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Check, X, Plus } from "lucide-react";

/**
 * MultiSelectTags — multi-select dropdown with typing/search and custom tag support.
 */
export default function MultiSelectTags({
  label,
  options = [],
  value = [],
  onChange,
  placeholder = "Type or select...",
  required = false,
  error = "",
  disabled = false,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const selectedItems = useMemo(
    () => (Array.isArray(value) ? value : []),
    [value]
  );

  const filteredOptions = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    return options.filter((opt) =>
      q ? opt.toLowerCase().includes(q) : true
    );
  }, [options, inputValue]);

  const exactOptionOrSelected = useMemo(() => {
    const q = inputValue.trim().toLowerCase();
    if (!q) return true;
    return (
      options.some((opt) => opt.toLowerCase() === q) ||
      selectedItems.some((item) => item.toLowerCase() === q)
    );
  }, [options, selectedItems, inputValue]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const addItem = (item) => {
    const cleaned = String(item || "").trim();
    if (!cleaned) return;
    if (!selectedItems.some((existing) => existing.toLowerCase() === cleaned.toLowerCase())) {
      onChange?.([...selectedItems, cleaned]);
    }
    setInputValue("");
  };

  const toggleItem = (item) => {
    const exists = selectedItems.some(
      (existing) => existing.toLowerCase() === item.toLowerCase()
    );
    if (exists) {
      onChange?.(
        selectedItems.filter(
          (existing) => existing.toLowerCase() !== item.toLowerCase()
        )
      );
    } else {
      onChange?.([...selectedItems, item]);
    }
  };

  const removeItem = (item) => {
    onChange?.(selectedItems.filter((existing) => existing !== item));
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if ((e.key === "Enter" || e.key === ",") && inputValue.trim()) {
      e.preventDefault();
      addItem(inputValue.replace(/,+$/, ""));
    } else if (e.key === "Backspace" && !inputValue && selectedItems.length > 0) {
      removeItem(selectedItems[selectedItems.length - 1]);
    } else if (e.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {label && (
        <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
      )}

      <div
        onClick={() => {
          if (!disabled) {
            setIsOpen(true);
            inputRef.current?.focus();
          }
        }}
        className={`flex flex-wrap items-center gap-1.5 min-h-[44px] w-full rounded-xl border bg-slate-50 px-3 py-2 cursor-text transition-all ${
          error
            ? "border-rose-400 ring-2 ring-rose-500/15"
            : isOpen
            ? "border-indigo-500 bg-white ring-2 ring-indigo-500/15"
            : "border-slate-200 hover:border-slate-300"
        } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        {selectedItems.map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 border border-indigo-200 px-2.5 py-1 text-xs font-semibold text-indigo-700"
          >
            {item}
            {!disabled && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  removeItem(item);
                }}
                className="text-indigo-400 hover:text-indigo-700 transition-colors"
                aria-label={`Remove ${item}`}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </span>
        ))}

        <input
          ref={inputRef}
          type="text"
          disabled={disabled}
          value={inputValue}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setInputValue(e.target.value);
            setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={selectedItems.length === 0 ? placeholder : "Add more..."}
          className="flex-1 min-w-[120px] bg-transparent py-0.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
        />

        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            setIsOpen((prev) => !prev);
          }}
          className="ml-auto p-1 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="Toggle multi-select options"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-indigo-600" : ""
            }`}
          />
        </button>
      </div>

      {isOpen && !disabled && (
        <div className="absolute z-50 mt-1.5 w-full max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
          {filteredOptions.map((opt) => {
            const isSelected = selectedItems.some(
              (item) => item.toLowerCase() === opt.toLowerCase()
            );
            return (
              <button
                key={opt}
                type="button"
                onMouseDown={(e) => {
                  e.preventDefault();
                  toggleItem(opt);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  isSelected
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <span className="truncate">{opt}</span>
                {isSelected && <Check className="w-4 h-4 text-indigo-600 shrink-0" />}
              </button>
            );
          })}

          {inputValue.trim() && !exactOptionOrSelected && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                addItem(inputValue);
              }}
              className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-slate-100 px-3 py-2 text-left text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              Add custom &ldquo;{inputValue.trim()}&rdquo;
            </button>
          )}
        </div>
      )}

      {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  );
}
