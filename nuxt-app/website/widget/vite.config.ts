import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";

const isCssOnly = process.env.BUILD_CSS === "true";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  define: {
    'process.env': {},
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    }
  },
  build: {
    sourcemap: true,
    minify: "terser",
    outDir: "dist",
    emptyOutDir: !isCssOnly,
    cssCodeSplit: true,
    ...(isCssOnly
        ? {
          lib: false,
          rollupOptions: {
            input: {
              style: path.resolve(__dirname, "src", "generate-css.ts"),
            },
            output: {
              // Write CSS correctly
              assetFileNames: (assetInfo) => {
                const name = assetInfo.name ?? '';
                if (name.endsWith('.css')) return 'snowoffice-widget.css';
                return name;
              },
              // Dump JS to a trash path so it doesn't interfere
              entryFileNames: 'trash/[name].js',
              chunkFileNames: 'trash/[name].js',
            }
          }
        }
        : {
          lib: {
            entry: path.resolve(__dirname, "src/widget/Injector.tsx"),
            name: "SnowofficeWidget",
            fileName: () => "widget.min.js",
            formats: ["umd"]
          },
          rollupOptions: {
            output: {
              assetFileNames: (assetInfo) => {
                const name = assetInfo.name ?? '';
                if (name.endsWith('.css')) return 'snowoffice-widget.css';
                return name;
              }
            }
          }
        }),
  }
});
