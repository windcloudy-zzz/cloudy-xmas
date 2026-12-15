import { createRoot } from "react-dom/client";
import Home from "./page";
import { LanguageProvider } from "./i18n";
import "./globals.css";
import "./winter.css";

createRoot(document.getElementById("root")!).render(
  <LanguageProvider><Home /></LanguageProvider>,
);
