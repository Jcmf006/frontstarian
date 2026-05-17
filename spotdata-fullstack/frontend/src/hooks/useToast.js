import { useState } from "react";

export function useToast() {
  const [toasts, setToasts] = useState([]);

  const add = (message, type = "info") => {
    const id = Date.now();
    setToasts((p) => [...p, { id, message, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 4000);
  };

  const remove = (id) => setToasts((p) => p.filter((t) => t.id !== id));

  return { toasts, toast: add, remove };
}
