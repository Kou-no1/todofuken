import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react(), {
    name: "app-entry",
    // The raw Pages redirect must never request the development module.
    transformIndexHtml: {
      order: "pre",
      handler: html => html
        .replaceAll('href="./icons/', 'href="/icons/')
        .replace('href="./manifest.webmanifest"', 'href="/manifest.webmanifest"')
        .replace("<!-- vite-entry -->", '<script type="module" src="/src/main.tsx"></script>')
    }
  }],
  test: {
    globals: true
  }
});
