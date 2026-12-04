// Copia in public/tesseract i file che servono all'OCR nel browser, così non
// dipendiamo da CDN esterni (privacy e funzionamento offline della PWA).
// Viene eseguito automaticamente prima di `dev` e `build`.
import { copyFileSync, mkdirSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

const require = createRequire(import.meta.url);
const out = join(process.cwd(), 'public', 'tesseract');
const tjs = dirname(require.resolve('tesseract.js/package.json'));
const core = dirname(require.resolve('tesseract.js-core/package.json'));
const ita = dirname(require.resolve('@tesseract.js-data/ita/package.json'));

const files = [
  [join(tjs, 'dist', 'worker.min.js'), 'worker.min.js'],
  [join(core, 'tesseract-core-lstm.wasm.js'), 'core/tesseract-core-lstm.wasm.js'],
  [join(core, 'tesseract-core-simd-lstm.wasm.js'), 'core/tesseract-core-simd-lstm.wasm.js'],
  [join(core, 'tesseract-core-relaxedsimd-lstm.wasm.js'), 'core/tesseract-core-relaxedsimd-lstm.wasm.js'],
  [join(ita, '4.0.0_best_int', 'ita.traineddata.gz'), 'lang/ita.traineddata.gz'],
];

for (const [src, rel] of files) {
  if (!existsSync(src)) {
    console.error(`[tesseract] file mancante: ${src}`);
    process.exit(1);
  }
  const dest = join(out, rel);
  mkdirSync(dirname(dest), { recursive: true });
  copyFileSync(src, dest);
}
console.log(`[tesseract] ${files.length} file copiati in public/tesseract`);
