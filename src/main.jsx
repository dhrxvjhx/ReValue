import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { MotionConfig } from "framer-motion";

import "./config/theme";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";

import "./index.css";
import { Toaster } from "react-hot-toast";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthProvider>
      <MotionConfig reducedMotion="user">
        <App />
      </MotionConfig>
      <Toaster
        position="top-center"
        toastOptions={{
          style: {
            background: "rgb(var(--inverse-surface))",
            color: "rgb(var(--inverse-on-surface))",
            borderRadius: "9999px",
          },
        }}
      />
    </AuthProvider>
  </BrowserRouter>
);