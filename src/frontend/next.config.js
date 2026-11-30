import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/** @type {import('next').NextConfig} */
const nextConfig = {
  // This app is an npm workspace: dependencies (including `next`) are
  // installed in the repository root's node_modules, so Turbopack must
  // treat the repo root (two levels up) as its project root.
  turbopack: {
    root: path.join(__dirname, "../.."),
  },
};

export default nextConfig;
