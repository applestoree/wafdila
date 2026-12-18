import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Wafdila WhatsApp Inbox",
        short_name: "Wafdila",
        description: "WhatsApp Cloud API inbox",
        theme_color: "#f7f8fa",
        background_color: "#f7f8fa",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "/icons/pwa-192.svg", sizes: "192x192", type: "image/svg+xml" },
          { src: "/icons/pwa-512.svg", sizes: "512x512", type: "image/svg+xml" }
        ]
      },
      workbox: { navigateFallback: "/index.html" }
    })
  ]
});
