// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import * as path from "node:path";
import { VitePWA } from "vite-plugin-pwa"

export default defineConfig({
    plugins: [
        react(),
        VitePWA({ registerType: "autoUpdate"
            , workbox: {
                maximumFileSizeToCacheInBytes: 10000000, // 10 MB, adjust as needed
              },
         })
    ],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    
    },
});
