const envBaseURL = import.meta.env.VITE_API_BASE_URL;
const isBrowser = typeof window !== "undefined";

// In local dev: VITE_API_BASE_URL = http://localhost:8000/api
// In production: VITE_API_BASE_URL = https://your-backend.vercel.app/api
export const baseURL = envBaseURL || "/api";
export const appURL =
  import.meta.env.VITE_APP_URL || (isBrowser ? window.location.origin : "");
export const workspaceInvitePath =
  import.meta.env.VITE_WORKSPACE_INVITE_PATH ||
  "/invite/workspace/:inviteCode/join";
