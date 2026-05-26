import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "spotdata:highlight-color";

export const HIGHLIGHT_PALETTE = [
  { id: "amber",   label: "Âmbar",   bg: "rgba(242, 181, 89, 0.25)", fg: "#F5C77A" },
  { id: "violet",  label: "Lilás",   bg: "rgba(157, 110, 255, 0.28)", fg: "#C9B4FF" },
  { id: "emerald", label: "Esmeralda", bg: "rgba(93, 202, 165, 0.25)", fg: "#86E3C2" },
  { id: "rose",    label: "Rosa",    bg: "rgba(240, 149, 149, 0.25)", fg: "#F4B4B4" },
  { id: "sky",     label: "Céu",     bg: "rgba(120, 180, 255, 0.25)", fg: "#A8C8FF" },
  { id: "lime",    label: "Lima",    bg: "rgba(190, 230, 110, 0.25)", fg: "#D1EE93" },
];

const DEFAULT_ID = "amber";

function applyToRoot({ bg, fg }) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.style.setProperty("--highlight-bg", bg);
  root.style.setProperty("--highlight-fg", fg);
}

export function useHighlightColor() {
  const [colorId, setColorId] = useState(() => {
    if (typeof window === "undefined") return DEFAULT_ID;
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return HIGHLIGHT_PALETTE.some((c) => c.id === stored) ? stored : DEFAULT_ID;
  });

  useEffect(() => {
    const swatch = HIGHLIGHT_PALETTE.find((c) => c.id === colorId) || HIGHLIGHT_PALETTE[0];
    applyToRoot(swatch);
    try { window.localStorage.setItem(STORAGE_KEY, colorId); } catch { }
  }, [colorId]);

  const setColor = useCallback((id) => {
    if (!HIGHLIGHT_PALETTE.some((c) => c.id === id)) return;
    setColorId(id);
  }, []);

  return { colorId, setColor, palette: HIGHLIGHT_PALETTE };
}
