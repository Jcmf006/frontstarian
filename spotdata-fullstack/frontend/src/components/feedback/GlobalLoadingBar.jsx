import { useEffect, useState } from "react";

export function GlobalLoadingBar() {
  const [active, setActive] = useState(false);

  useEffect(() => {
    const handler = (e) => setActive((e.detail?.count ?? 0) > 0);
    window.addEventListener("spotdata:loading", handler);
    return () => window.removeEventListener("spotdata:loading", handler);
  }, []);

  return <div className={`global-loading-bar ${active ? "global-loading-bar--active" : ""}`} />;
}
