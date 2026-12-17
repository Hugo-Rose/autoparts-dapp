import "./polyfills";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { WalletContext } from "./solana/WalletContext";
import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <WalletContext>
      <App />
    </WalletContext>
  </StrictMode>
);
