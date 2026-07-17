import "leaflet/dist/leaflet.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { SafetyProvider } from "./contexts/SafetyContext"; // ⚠️ contexts (plural)
import "./index.css";
import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <SafetyProvider>
      <App />
    </SafetyProvider>
  </StrictMode>
);