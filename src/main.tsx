import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";

window.addEventListener("vite:preloadError", () => {
  const key = "ps_preload_retry_ts";
  const last = Number(sessionStorage.getItem(key) || 0);
  if (Date.now() - last > 8000) {
    sessionStorage.setItem(key, String(Date.now()));
    window.location.reload();
  }
});

createRoot(document.getElementById("root")!).render(<App />);
