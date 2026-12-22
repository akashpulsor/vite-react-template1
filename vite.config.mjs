import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Local end-to-end testing (dallai-llama-backend/e2e): E2E_API=http://localhost:8182 sends the
// studio's API calls through this dev server to the local pre-production-service, which has no
// CORS of its own (the gateway adds it in production). Run with VITE_INVITES_API=http://localhost:5173.
const e2eApi = process.env.E2E_API;

export default defineConfig({
  plugins: [react()],
  server: e2eApi ? { proxy: { "/v1/public/invites": { target: e2eApi, changeOrigin: true } } } : undefined,
});
