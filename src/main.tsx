import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import { CmsProvider } from "@/cms/store";
import { EditProvider } from "@/cms/edit";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorBoundary>
      <CmsProvider>
        <BrowserRouter>
          <EditProvider>
            <App />
          </EditProvider>
        </BrowserRouter>
      </CmsProvider>
    </ErrorBoundary>
  </StrictMode>,
);
