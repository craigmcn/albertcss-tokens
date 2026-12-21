import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  build: {
    // Below these, Lightning CSS lowers light-dark() to a fallback that
    // resolves on :root, so data-theme on body did nothing in the build.
    // target, not cssTarget: Storybook passes only target through.
    target: ["chrome123", "edge123", "firefox120", "safari17.5"],
  },
});
