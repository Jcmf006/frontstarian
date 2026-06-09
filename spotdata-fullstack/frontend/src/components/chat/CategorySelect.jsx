import { useEffect, useRef, useState } from "react";

const ALL_OPTION = { id: null, name: "Todas as categorias" };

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

export function CategorySelect({ categories = [], value = null, onChange, disabled = false }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  const options = [ALL_OPTION, ...categories];
  const selected = categories.find((c) => c.id === value) || null;
  const label = selected ? selected.name : ALL_OPTION.name;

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

  const pick = (id) => {
    onChange?.(id);
    setOpen(false);
  };

  return (
    <div className="cat-select" ref={wrapRef}>
      <button
        type="button"
        className={`cat-select-btn ${open ? "cat-select-btn--open" : ""}`}
        onClick={() => !disabled && setOpen((p) => !p)}
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className="cat-select-icon" aria-hidden="true">🏷️</span>
        <span className="cat-select-value">{label}</span>
        <Caret open={open} />
      </button>
      {open && (
        <div className="cat-select-menu" role="listbox">
          {options.map((c) => {
            const active = (c.id ?? null) === (value ?? null);
            return (
              <button
                key={c.id ?? "__all__"}
                type="button"
                role="option"
                aria-selected={active}
                className={`cat-select-option ${active ? "cat-select-option--active" : ""}`}
                onClick={() => pick(c.id)}
              >
                <span className="cat-select-option-label">{c.name}</span>
                {active && <span className="cat-select-check" aria-hidden="true">✓</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
