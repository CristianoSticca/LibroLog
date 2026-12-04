/**
 * OCR delle foto delle pagine, eseguito interamente nel browser con Tesseract.js.
 * L'immagine non lascia il dispositivo. Motore e modello della lingua italiana
 * sono serviti dall'app stessa (public/tesseract, copiati da
 * scripts/copy-tesseract-assets.mjs) e restano in cache dopo il primo uso.
 */

export interface OcrResult {
  /** Righe di testo riconosciute, già ripulite. */
  lines: string[];
  /** Fiducia media del riconoscimento, 0–100. */
  confidence: number;
}

export type OcrProgress = (status: string, progress: number) => void;

const STATUS_IT: Record<string, string> = {
  'loading tesseract core': 'Preparo il motore OCR',
  'initializing tesseract': 'Preparo il motore OCR',
  'loading language traineddata': 'Scarico il modello di lingua',
  'initializing api': 'Avvio il riconoscimento',
  'recognizing text': 'Leggo la pagina',
};

/** Unisce le parole spezzate a fine riga ("parti-\ncolare" → "particolare"). */
export function joinLines(lines: string[]): string {
  return lines
    .map(l => l.trim())
    .filter(Boolean)
    .reduce((acc, line) => {
      if (!acc) return line;
      if (/[A-Za-zÀ-ÿ]-$/.test(acc)) return acc.slice(0, -1) + line;
      return acc + ' ' + line;
    }, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Area da leggere, in frazioni dell'immagine (0–1). */
export interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const MAX_SIDE = 2000;

/**
 * Prepara la foto per l'OCR: ritaglia l'area scelta, porta il lato lungo a ~2000 px
 * e la converte in scala di grigi con contrasto stirato. Su foto da 12 MP del
 * telefono questo da solo migliora molto il risultato e lo rende più veloce.
 */
export function prepareImage(img: HTMLImageElement, crop?: CropRect): HTMLCanvasElement {
  const nw = img.naturalWidth, nh = img.naturalHeight;
  const r = crop ?? { x: 0, y: 0, w: 1, h: 1 };
  const sx = Math.round(r.x * nw), sy = Math.round(r.y * nh);
  const sw = Math.max(1, Math.round(r.w * nw)), sh = Math.max(1, Math.round(r.h * nh));
  const scale = Math.min(2, MAX_SIDE / Math.max(sw, sh));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const px = data.data;
  const hist = new Uint32Array(256);
  for (let i = 0; i < px.length; i += 4) {
    const g = (px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000;
    px[i] = g;
    hist[g | 0]++;
  }
  // Contrasto: porta il 2° percentile a nero e il 98° a bianco
  const total = px.length / 4;
  let lo = 0, hi = 255, acc = 0;
  for (let v = 0; v < 256; v++) { acc += hist[v]; if (acc > total * 0.02) { lo = v; break; } }
  acc = 0;
  for (let v = 255; v >= 0; v--) { acc += hist[v]; if (acc > total * 0.02) { hi = v; break; } }
  const span = Math.max(1, hi - lo);
  for (let i = 0; i < px.length; i += 4) {
    const g = Math.max(0, Math.min(255, ((px[i] - lo) * 255) / span));
    px[i] = px[i + 1] = px[i + 2] = g;
  }
  ctx.putImageData(data, 0, 0);
  return canvas;
}

/**
 * Legge il testo. `singleBlock` va usato quando l'utente ha ritagliato un solo
 * paragrafo: evita che Tesseract cerchi colonne o mescoli la pagina accanto.
 */
export async function recognizePage(image: HTMLCanvasElement | Blob, onProgress?: OcrProgress, singleBlock = false): Promise<OcrResult> {
  const { createWorker, PSM } = await import('tesseract.js');
  const origin = window.location.origin;
  const worker = await createWorker('ita', 1, {
    workerPath: `${origin}/tesseract/worker.min.js`,
    corePath: `${origin}/tesseract/core`,
    langPath: `${origin}/tesseract/lang`,
    logger: m => onProgress?.(STATUS_IT[m.status] ?? 'Elaboro', m.progress ?? 0),
  });
  try {
    await worker.setParameters({ tessedit_pageseg_mode: singleBlock ? PSM.SINGLE_BLOCK : PSM.AUTO });
    const { data } = await worker.recognize(image);
    const lines = (data.text ?? '')
      .split('\n')
      .map(l => l
        .replace(/[|¦]/g, ' ')                 // barre verticali: bordi pagina / ombre
        .replace(/\s+['‘’`]+\s*$/, '')          // apici isolati a fine riga
        .replace(/\s+/g, ' ')
        .trim())
      // scarta righe di rumore (numeri di pagina, simboli isolati)
      .filter(l => l.length > 1 && /[A-Za-zÀ-ÿ]{2,}/.test(l));
    return { lines, confidence: Math.round(data.confidence ?? 0) };
  } finally {
    await worker.terminate();
  }
}
