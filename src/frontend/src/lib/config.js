// Backend base URLs, configured per environment.
// NEXT_PUBLIC_* values are inlined into the client bundle at build time,
// so changing them on the host requires a rebuild.
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Socket.IO lives on the API server's origin (API_URL without "/api").
export const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || API_URL.replace(/\/api\/?$/, "");
