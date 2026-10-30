import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";

// Standalone Vite project for the redesigned site.
// Resolves dependencies from the parent project's node_modules (symlinked),
// so it runs without a separate install.
export default defineConfig({
  server: {
    host: "::",
    port: 5188,
    hmr: { overlay: false },
    /*
     * Vo vývoji presmerujeme /api na lokálny PHP server (`npm run dev:api`),
     * inak by Vite servíroval .php súbory ako obyčajný text a administrácia
     * by nemala s čím komunikovať. Na hostingu PHP beží priamo, proxy netreba.
     */
    proxy: {
      "/api": {
        target: "http://127.0.0.1:8123",
        changeOrigin: false,
      },
      // Publikovaný obsah pri vývoji tiež servíruje PHP server.
      "/content.json": {
        target: "http://127.0.0.1:8123",
        changeOrigin: false,
      },
      // Stránka režimu údržby. Vo vývoji ju treba otvoriť priamo — `.htaccess`
      // vstavaný PHP server nečíta, takže sem samo nič nepresmeruje.
      "/udrzba.php": {
        target: "http://127.0.0.1:8123",
        changeOrigin: false,
      },
    },
  },
  plugins: [
    react(),
    /*
     * content.json NIKDY nesmie byť súčasťou buildu.
     *
     * Pri vývoji ho PHP zapisuje do public/, takže by ho Vite skopírovalo
     * do dist/ — a nahratie novej verzie webu by potom prepísalo obsah,
     * ktorý pani doktorka medzitým publikovala. Radšej ho z buildu vyhodíme;
     * na serveri vzniká výhradne publikovaním.
     */
    {
      name: "vynechaj-prevadzkove-subory",
      closeBundle() {
        // `rezim-udrzby.php` je z rovnakého súdka: značku režimu údržby
        // zapisuje server do koreňa webu, takže pri vývoji pristane
        // v public/ a build by ju roznášal ďalej.
        for (const nazov of ["content.json", "rezim-udrzby.php"]) {
          const f = path.resolve(__dirname, "dist", nazov);
          if (fs.existsSync(f)) {
            fs.unlinkSync(f);
            console.log(`  ⓘ  ${nazov} vynechaný z buildu (vzniká za prevádzky)`);
          }
        }
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
});
