/**
 * Prekreslí náhľadový obrázok pre sociálne siete.
 *
 *     npm run ogimage
 *
 * Predloha je tools/og-image.html — bežná stránka, takže sa dá upraviť
 * v ktoromkoľvek editore. Výsledok ide do public/og-image.jpg (1200 × 630),
 * odkiaľ ho build skopíruje do dist/.
 *
 * Vyžaduje Playwright a niektorý nainštalovaný prehliadač; ak Playwright
 * nemá vlastný Chromium, skúsi sa Brave alebo Chrome zo systému.
 */
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import { existsSync, unlinkSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const predloha = resolve(here, "og-image.html");
const png = resolve(here, "..", "public", "og-image.png");
const jpg = resolve(here, "..", "public", "og-image.jpg");

// Playwright si prehliadač zvyčajne nesie sám; ak nie, siahneme po systémovom.
const nahradniky = [
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
];
const executablePath = nahradniky.find((p) => existsSync(p));

const prehliadac = await chromium.launch(executablePath ? { executablePath } : {});
const stranka = await prehliadac.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});

await stranka.goto("file://" + predloha);
await stranka.evaluate(() => document.fonts.ready);
await stranka.waitForTimeout(500); // dokreslenie tieňov a prechodov
await stranka.screenshot({ path: png });
await prehliadac.close();

/*
 * PNG má pri tejto grafike okolo 440 kB, JPEG pri kvalite 88 asi 130 kB
 * a rozdiel nie je vidieť — siete si obrázok aj tak prekódujú. Prevod robí
 * `sips`, ktorý je súčasťou macOS; inde ostane PNG a stačí upraviť odkaz
 * v index.html.
 */
try {
  execFileSync("sips", ["-s", "format", "jpeg", "-s", "formatOptions", "88", png, "--out", jpg], {
    stdio: "ignore",
  });
  unlinkSync(png);
  console.log("✓ hotovo — public/og-image.jpg");
} catch {
  console.log("✓ hotovo — public/og-image.png (sips nie je k dispozícii, JPEG som nevyrobil)");
}
