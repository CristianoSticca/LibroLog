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

export async function recognizePage(image: string | Blob, onProgress?: OcrProgress): Promise<OcrResult> {
  const { createWorker } = await import('tesseract.js');
  const origin = window.location.origin;
  const worker = await createWorker('ita', 1, {
    workerPath: `${origin}/tesseract/worker.min.js`,
    corePath: `${origin}/tesseract/core`,
    langPath: `${origin}/tesseract/lang`,
    logger: m => onProgress?.(STATUS_IT[m.status] ?? 'Elaboro', m.progress ?? 0),
  });
  try {
    const { data } = await worker.recognize(image);
    const lines = (data.text ?? '')
      .split('\n')
      .map(l => l.replace(/\s+/g, ' ').trim())
      // scarta righe di rumore (numeri di pagina, simboli isolati)
      .filter(l => l.length > 1 && /[A-Za-zÀ-ÿ]{2,}/.test(l));
    return { lines, confidence: Math.round(data.confidence ?? 0) };
  } finally {
    await worker.terminate();
  }
}
