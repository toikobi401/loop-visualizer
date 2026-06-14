import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Build ra file tĩnh trong thư mục dist/ — có thể deploy lên bất kỳ static host nào.
export default defineConfig({
  plugins: [react()],
  base: "./",
});
