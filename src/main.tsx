import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./index.css";
import { TRPCProvider } from "@/providers/trpc";
import { AudioPlayerProvider } from "@/hooks/useAudioPlayer";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <TRPCProvider>
        <AudioPlayerProvider>
          <App />
        </AudioPlayerProvider>
      </TRPCProvider>
    </BrowserRouter>
  </StrictMode>
);
