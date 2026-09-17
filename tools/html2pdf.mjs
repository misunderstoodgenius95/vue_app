/**
 * Stampa un documento HTML in PDF con Chromium (Playwright).
 * Uso: node tools/html2pdf.mjs <input.html> <output.pdf>
 */
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

// Playwright puo' essere installato nel progetto o a livello globale.
const loadChromium = async () => {
  for (const specifier of ['playwright', '/opt/node22/lib/node_modules/playwright/index.js']) {
    try {
      const module = await import(specifier);
      // Il pacchetto e' CommonJS: caricato per percorso arriva sotto `default`.
      return module.chromium ?? module.default?.chromium;
    } catch {
      /* prova il prossimo percorso */
    }
  }
  throw new Error('Playwright non trovato: installalo con "npm i -D playwright".');
};

const chromium = await loadChromium();

const [input, output] = process.argv.slice(2);

const header = `
  <div style="font-family: Georgia, serif; font-size: 8px; color: #5a6472;
              width: 100%; padding: 0 2.4cm; display: flex; justify-content: space-between;
              border-bottom: .5px solid #d7dbe2; padding-bottom: 4px;">
    <span style="font-style: italic;">Ironwood Gym &mdash; Relazione tecnica</span>
    <span style="font-style: italic;">Vue 3 + Node.js</span>
  </div>`;

const footer = `
  <div style="font-family: Georgia, serif; font-size: 8px; color: #5a6472;
              width: 100%; text-align: center; padding-top: 6px;">
    <span class="pageNumber"></span>
  </div>`;

const browser = await chromium.launch();
const page = await browser.newPage();

await page.goto(pathToFileURL(resolve(input)).href, { waitUntil: 'load' });
await page.emulateMedia({ media: 'print' });

await page.pdf({
  path: output,
  format: 'A4',
  printBackground: true,
  displayHeaderFooter: true,
  headerTemplate: header,
  footerTemplate: footer,
  margin: { top: '2.1cm', bottom: '1.8cm', left: '2.4cm', right: '2.4cm' },
});

await browser.close();
console.log(`scritto ${output}`);
