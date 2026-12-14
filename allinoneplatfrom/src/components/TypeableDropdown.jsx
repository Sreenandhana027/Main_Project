import { useState, useRef, useEffect, useMemo } from "react";
import { ChevronDown, Check, X, Plus } from "lucide-react";

/**
 * TypeableDropdown — searchable & typeable combobox dropdown.
 * Users can select an option from the dropdown list or type to filter / enter a custom value.
 */
export default function TypeableDropdown({
  label,
  options = [],
  value = "",
  onChange,
  placeholder = "Select or type...",
  required = false,
  error = "",
  allowCustom = true,
  disabled = false,
  className = "",
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState(value || "");
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const listRef = useRef(null);

  useEffect(() => {
    setQuery(value || "");
  }, [value]);

  const normalizedOptions = useMemo(
    () =>
      options.map((opt) =>
        typeof opt === "string" ? { value: opt, label: opt } : opt
      ),
    [options]
  );

  const filteredOptions = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    // When input exactly matches current value and dropdown was just opened via chevron,
    // show all options so the user can easily switch to any item.
    if (!trimmed || (value && trimmed === String(value).toLowerCase() && isOpen)) {
      return normalizedOptions;
    }
    return normalizedOptions.filter((opt) =>
      opt.label.toLowerCase().includes(trimmed)
    );
  }, [normalizedOptions, query, value, isOpen]);

  const exactMatch = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return normalizedOptions.some(
      (opt) => opt.label.toLowerCase() === trimmed || opt.value.toLowerCase() === trimmed
    );
  }, [normalizedOptions, query]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
        if (!allowCustom && query.trim()) {
          const match = normalizedOptions.find(
            (o) => o.label.toLowerCase() === query.trim().toLowerCase()
          );
          if (match) {
            onChange?.(match.value);
            setQuery(match.label);
          } else {
            setQuery(value || "");
          }
        }
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [allowCustom, normalizedOptions, onChange, query, value]);

  useEffect(() => {
    if (isOpen && activeIndex >= 0 && listRef.current) {
      const child = listRef.current.children[activeIndex];
      child?.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, isOpen]);

  const handleSelect = (val) => {
    setQuery(val);
    onChange?.(val);
    setIsOpen(false);
    setActiveIndex(-1);
  };

  const handleInputChange = (e) => {
    const next = e.target.value;
    setQuery(next);
    setIsOpen(true);
    setActiveIndex(-1);
    if (allowCustom) {
      onChange?.(next);
    } else if (next === "") {
      onChange?.("");
    }
  };

  const handleKeyDown = (e) => {
    if (disabled) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      setActiveIndex((prev) =>
        prev < filteredOptions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      setActiveIndex((prev) =>
        prev > 0 ? prev - 1 : Math.max(filteredOptions.length - 1, 0)
      );
    } else if (e.key === "Enter") {
      if (isOpen && activeIndex >= 0 && filteredOptions[activeIndex]) {
        e.preventDefault();
        handleSelect(filteredOptions[activeIndex].value);
      } else if (isOpen && allowCustom && query.trim()) {
        e.preventDefault();
        handleSelect(query.trim());
      }
    } else if (e.key === "Escape") {
      setIsOpen(false);
      setActiveIndex(-1);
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
        className={`flex items-center w-full rounded-xl border bg-slate-50 transition-all ${
          error
            ? "border-rose-400 ring-2 ring-rose-500/15"
            : isOpen
            ? "border-indigo-500 bg-white ring-2 ring-indigo-500/15"
            : "border-slate-200 hover:border-slate-300"
        } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
      >
        <input
          type="text"
          value={query}
          disabled={disabled}
          onFocus={() => setIsOpen(true)}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full bg-transparent px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
        />

        {query && !disabled && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => {
              setQuery("");
              onChange?.("");
              setIsOpen(true);
            }}
            className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
            title="Clear"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          disabled={disabled}
          onClick={() => setIsOpen((prev) => !prev)}
          className="px-2.5 py-2.5 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="Toggle options"
        >
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              isOpen ? "rotate-180 text-indigo-600" : ""
            }`}
          />
        </button>
      </div>

      {isOpen && !disabled && (
        <div
          ref={listRef}
          className="absolute z-50 mt-1.5 w-full max-h-56 overflow-y-auto rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt, idx) => {
              const isSelected = String(value) === String(opt.value);
              const isFocused = idx === activeIndex;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelect(opt.value);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                    isSelected
                      ? "bg-indigo-50 text-indigo-700 font-semibold"
                      : isFocused
                      ? "bg-slate-100 text-slate-900"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && <Check className="w-4 h-4 text-indigo-600 shrink-0" />}
                </button>
              );
            })
          ) : (
            <div className="px-3 py-2 text-xs text-slate-400">
              No matching preset option
            </div>
          )}

          {allowCustom && query.trim() && !exactMatch && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                handleSelect(query.trim());
              }}
              className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-slate-100 px-3 py-2 text-left text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition-colors"
            >
              <Plus className="w-3.5 h-3.5 shrink-0" />
              Use &ldquo;{query.trim()}&rdquo;
            </button>
          )}
        </div>
      )}

      {error && <p className="mt-1 text-xs font-medium text-rose-500">{error}</p>}
    </div>
  );
}
