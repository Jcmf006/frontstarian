import { useEffect, useRef, useState } from "react";

function Caret({ open }) {
  return (
    <span
      className={`cat-select-caret ${open ? "cat-select-caret--open" : ""}`}
      aria-hidden="true"
    >
      <svg
        width="12"
        height="12"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="6 9 12 15 18 9" />
      </svg>
    </span>
  );
}

// Generic custom dropdown sharing the chat CategorySelect look (.cat-select*).
// options: [{ value, label }]
export function Select({
  options = [],
  value = null,
  onChange,
  disabled = false,
  placeholder = "Selecionar…",
  direction = "down", // "down" | "up"
  size = "md",        // "md" | "sm"
  title,
  ariaLabel,
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const selected = options.find((o) => o.value === value) || null;

  useEffect(() => {
    if (!open) return;
    const onDoc = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const pick = (v) => {
    onChange?.(v);
    setOpen(false);
  };

  return (
    <div className="cat-select" ref={wrapRef}>
      <button
        type="button"
        className={[
          "cat-select-btn",
          size === "sm" ? "cat-select-btn--sm" : "",
          open ? "cat-select-btn--open" : "",
        ].join(" ")}
        onClick={() => !disabled && setOpen((p) => !p)}
        disabled={disabled}
        title={title}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="cat-select-value">
          {selected ? selected.label : placeholder}
        </span>
        <Caret open={open} />
      </button>
      {open && (
        <div
          className={`cat-select-menu ${direction === "down" ? "cat-select-menu--down" : ""}`}
          role="listbox"
        >
          {options.map((o) => {
            const active = o.value === value;
            return (
              <button
                key={String(o.value)}
                type="button"
                role="option"
                aria-selected={active}
                className={`cat-select-option ${active ? "cat-select-option--active" : ""}`}
                onClick={() => pick(o.value)}
              >
                <span className="cat-select-option-label">{o.label}</span>
                {active && <span className="cat-select-check" aria-hidden="true">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
