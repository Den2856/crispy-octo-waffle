import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import "./index.css";
import { I18nProvider } from "./i18n";
import { AuthProvider } from "./context/Auth";
import { CurrencyProvider } from "./context/Currency";
import { VehicleSelectionProvider } from "./context/VehicleSelection";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}


ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <I18nProvider>
      <AuthProvider>
        <CurrencyProvider>
          <VehicleSelectionProvider>
            <BrowserRouter>
              <App />
            </BrowserRouter>
          </VehicleSelectionProvider>
        </CurrencyProvider>
      </AuthProvider>
    </I18nProvider>
  </React.StrictMode>
);
